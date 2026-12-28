import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase';
import {
  DEFAULT_GALLERY,
  DEFAULT_PLANS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_TRAINERS,
  type ActivityLogDoc,
  type AdminRoleDoc,
  type ContactMessageDoc,
  type FirestoreCollectionCounts,
  type GalleryImageDoc,
  type InquiryDoc,
  type MembershipPlanDoc,
  type PromotionDoc,
  type ServiceDoc,
  type TrainerDoc,
  type WebsiteSettingsDoc,
} from '../data/defaults';

function makeRefCode(prefix: 'FO' | 'FC'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const code = Array.from(bytes, (b) => chars[b % chars.length]).join('');
  return `${prefix}-${code}`;
}

function makeDocId(prefix: string): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}-${Date.now().toString(36)}-${hex}`;
}

function sanitizeId(raw: string): string {
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
  return clean || makeDocId('item');
}

function clamp(str: string, max: number): string {
  return str.trim().slice(0, max);
}

// ---- Activity Logging (append-only) ----
export async function logAdminAction(
  action: string,
  targetType: string,
  targetId: string,
  summary: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const logId = makeDocId('log');
  const path = 'activity_logs';
  try {
    await setDoc(doc(db, path, logId), {
      actorUid: user.uid,
      actorEmail: clamp(user.email || 'unknown', 200),
      action: clamp(action, 80),
      targetType: clamp(targetType, 80),
      targetId: clamp(targetId, 128),
      summary: clamp(summary, 300),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${logId}`);
  }
}

// ---- Admin Role Verification ----
export async function checkIsAdminInDb(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function normalizeSettingsDoc(d: WebsiteSettingsDoc): WebsiteSettingsDoc {
  const isLegacy =
    /FITNESS ONE|Mansoura|المنصورة|Majlis|مجلس|3120/i.test(
      `${d.addressAr || ''} ${d.addressEn || ''} ${d.seoTitleAr || ''} ${d.seoTitleEn || ''} ${d.phone || ''}`
    ) ||
    !d.googleMapsUrl ||
    d.googleMapsUrl.includes('9ngt1L9dpEjWwJzm9') ||
    d.googleMapsUrl.includes('zQouDYrsKZPDocfBA');

  if (isLegacy) {
    return { ...DEFAULT_SETTINGS };
  }

  return {
    phone: d.phone || DEFAULT_SETTINGS.phone,
    whatsappNumber: d.whatsappNumber ?? DEFAULT_SETTINGS.whatsappNumber,
    whatsappEnabled: Boolean(d.whatsappEnabled),
    instagramUrl: d.instagramUrl ?? '',
    googleMapsUrl: d.googleMapsUrl || DEFAULT_SETTINGS.googleMapsUrl,
    addressAr: d.addressAr || DEFAULT_SETTINGS.addressAr,
    addressEn: d.addressEn || DEFAULT_SETTINGS.addressEn,
    openingHoursAr: d.openingHoursAr || DEFAULT_SETTINGS.openingHoursAr,
    openingHoursEn: d.openingHoursEn || DEFAULT_SETTINGS.openingHoursEn,
    hoursNoteAr: d.hoursNoteAr ?? DEFAULT_SETTINGS.hoursNoteAr,
    hoursNoteEn: d.hoursNoteEn ?? DEFAULT_SETTINGS.hoursNoteEn,
    hoursConfirmed: Boolean(d.hoursConfirmed),
    heroHeadlineAr: d.heroHeadlineAr || DEFAULT_SETTINGS.heroHeadlineAr,
    heroHeadlineEn: d.heroHeadlineEn || DEFAULT_SETTINGS.heroHeadlineEn,
    heroSubtitleAr: d.heroSubtitleAr || DEFAULT_SETTINGS.heroSubtitleAr,
    heroSubtitleEn: d.heroSubtitleEn || DEFAULT_SETTINGS.heroSubtitleEn,
    seoTitleAr: d.seoTitleAr || DEFAULT_SETTINGS.seoTitleAr,
    seoTitleEn: d.seoTitleEn || DEFAULT_SETTINGS.seoTitleEn,
    seoDescAr: d.seoDescAr || DEFAULT_SETTINGS.seoDescAr,
    seoDescEn: d.seoDescEn || DEFAULT_SETTINGS.seoDescEn,
  };
}

// ---- Public Reads (with bounded limits) ----
export async function fetchWebsiteSettings(): Promise<WebsiteSettingsDoc | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'business'));
    if (!snap.exists()) return null;
    return normalizeSettingsDoc(snap.data() as WebsiteSettingsDoc);
  } catch (error) {
    console.warn('Settings fallback active:', error);
    return null;
  }
}

// ---- Real-Time Public Subscriptions ----
export function subscribeToPublicCms(callbacks: {
  onSettings: (settings: WebsiteSettingsDoc | null) => void;
  onPlans: (plans: MembershipPlanDoc[]) => void;
  onServices: (services: ServiceDoc[]) => void;
  onTrainers: (trainers: TrainerDoc[]) => void;
  onGallery: (gallery: GalleryImageDoc[]) => void;
  onPromotions: (promotions: PromotionDoc[]) => void;
}): () => void {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'settings', 'business'),
      (snap) => {
        if (!snap.exists()) {
          callbacks.onSettings(null);
          return;
        }
        callbacks.onSettings(normalizeSettingsDoc(snap.data() as WebsiteSettingsDoc));
      },
      (err) => console.warn('Live settings listener paused:', err.message)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'membership_plans'), where('isActive', '==', true), limit(30)),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<MembershipPlanDoc, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        callbacks.onPlans(items);
      },
      (err) => console.warn('Live plans listener paused:', err.message)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'services'), where('isActive', '==', true), limit(40)),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceDoc, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        callbacks.onServices(items);
      },
      (err) => console.warn('Live services listener paused:', err.message)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'trainers'), where('isVisible', '==', true), limit(30)),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<TrainerDoc, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        callbacks.onTrainers(items);
      },
      (err) => console.warn('Live trainers listener paused:', err.message)
    )
  );

  unsubs.push(
    onSnapshot(
      query(
        collection(db, 'gallery_images'),
        where('category', 'in', [
          'Gym Interior',
          'Cardio',
          'Strength',
          'Equipment',
          'Training',
          'Community',
        ]),
        limit(60)
      ),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryImageDoc, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        callbacks.onGallery(items);
      },
      (err) => console.warn('Live gallery listener paused:', err.message)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'promotions'), where('isActive', '==', true), limit(20)),
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PromotionDoc, 'id'>),
        }));
        callbacks.onPromotions(items);
      },
      (err) => console.warn('Live promotions listener paused:', err.message)
    )
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function fetchPublicPlans(includeInactive = false): Promise<MembershipPlanDoc[]> {
  try {
    const col = collection(db, 'membership_plans');
    const q = includeInactive
      ? query(col, limit(30))
      : query(col, where('isActive', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<MembershipPlanDoc, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    if (includeInactive) handleFirestoreError(error, OperationType.LIST, 'membership_plans');
    return [];
  }
}

export async function fetchPublicServices(includeInactive = false): Promise<ServiceDoc[]> {
  try {
    const col = collection(db, 'services');
    const q = includeInactive
      ? query(col, limit(40))
      : query(col, where('isActive', '==', true), limit(40));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceDoc, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    if (includeInactive) handleFirestoreError(error, OperationType.LIST, 'services');
    return [];
  }
}

export async function fetchPublicTrainers(includeHidden = false): Promise<TrainerDoc[]> {
  try {
    const col = collection(db, 'trainers');
    const q = includeHidden
      ? query(col, limit(30))
      : query(col, where('isVisible', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<TrainerDoc, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    if (includeHidden) handleFirestoreError(error, OperationType.LIST, 'trainers');
    return [];
  }
}

export async function fetchPublicGallery(): Promise<GalleryImageDoc[]> {
  try {
    const col = collection(db, 'gallery_images');
    const q = query(
      col,
      where('category', 'in', [
        'Gym Interior',
        'Cardio',
        'Strength',
        'Equipment',
        'Training',
        'Community',
      ]),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryImageDoc, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch {
    return [];
  }
}

export async function fetchPromotions(includeInactive = false): Promise<PromotionDoc[]> {
  try {
    const col = collection(db, 'promotions');
    const q = includeInactive
      ? query(col, limit(20))
      : query(col, where('isActive', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PromotionDoc, 'id'>) }));
  } catch (error) {
    if (includeInactive) handleFirestoreError(error, OperationType.LIST, 'promotions');
    return [];
  }
}

// ---- Public Inquiry & Contact Submissions (PII Write-Only) ----
export async function submitMembershipInquiry(payload: {
  fullName: string;
  phone: string;
  email: string;
  preferredLang: 'ar' | 'en';
  planId: string;
  planName: string;
  message: string;
}): Promise<{ id: string; refCode: string }> {
  const id = makeDocId('inq');
  const refCode = makeRefCode('FO');
  try {
    await setDoc(doc(db, 'membership_inquiries', id), {
      refCode,
      fullName: clamp(payload.fullName, 120),
      phone: clamp(payload.phone, 32),
      email: clamp(payload.email, 160),
      preferredLang: payload.preferredLang,
      planId: clamp(payload.planId, 128),
      planName: clamp(payload.planName, 160),
      message: clamp(payload.message, 1500),
      status: 'new',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, refCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `membership_inquiries/${id}`);
  }
}

export async function submitContactMessage(payload: {
  fullName: string;
  phone: string;
  email: string;
  topic: string;
  preferredLang: 'ar' | 'en';
  message: string;
}): Promise<{ id: string; refCode: string }> {
  const id = makeDocId('msg');
  const refCode = makeRefCode('FC');
  try {
    await setDoc(doc(db, 'contact_messages', id), {
      refCode,
      fullName: clamp(payload.fullName, 120),
      phone: clamp(payload.phone, 32),
      email: clamp(payload.email, 160),
      topic: clamp(payload.topic, 120),
      preferredLang: payload.preferredLang,
      message: clamp(payload.message, 2000),
      status: 'new',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, refCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contact_messages/${id}`);
  }
}

// ---- Admin Reads ----
export async function fetchAdminInquiries(): Promise<InquiryDoc[]> {
  try {
    const q = query(
      collection(db, 'membership_inquiries'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'membership_inquiries');
  }
}

export async function fetchAdminMessages(): Promise<ContactMessageDoc[]> {
  try {
    const q = query(
      collection(db, 'contact_messages'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ContactMessageDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contact_messages');
  }
}

export async function fetchAdminLogs(): Promise<ActivityLogDoc[]> {
  try {
    const q = query(
      collection(db, 'activity_logs'),
      orderBy('createdAt', 'desc'),
      limit(80)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLogDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'activity_logs');
  }
}

export async function fetchAdminRoles(): Promise<AdminRoleDoc[]> {
  try {
    const q = query(collection(db, 'admins'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminRoleDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function saveAdminRole(
  uid: string,
  email: string,
  role: AdminRoleDoc['role']
): Promise<void> {
  const cleanUid = uid.trim();
  const cleanEmail = clamp(email, 200);
  const ref = doc(db, 'admins', cleanUid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      // Matches firestore.rules update rule: only email & role may change
      await updateDoc(ref, { email: cleanEmail, role });
      await logAdminAction('update', 'admins', cleanUid, `Updated admin role (${role}): ${cleanEmail}`);
    } else {
      await setDoc(ref, {
        uid: cleanUid,
        email: cleanEmail,
        role,
        createdAt: serverTimestamp(),
      });
      await logAdminAction('create', 'admins', cleanUid, `Added admin (${role}): ${cleanEmail}`);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${cleanUid}`);
  }
}

export async function deleteAdminRole(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
    await logAdminAction('delete', 'admins', uid, `Revoked admin access: ${uid}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

export async function fetchFirestoreCounts(): Promise<FirestoreCollectionCounts> {
  const [settingsSnap, plansSnap, servicesSnap, trainersSnap, gallerySnap, promosSnap, inqSnap, msgSnap, adminsSnap, logsSnap] =
    await Promise.all([
      getDoc(doc(db, 'settings', 'business')),
      getDocs(query(collection(db, 'membership_plans'), limit(50))),
      getDocs(query(collection(db, 'services'), limit(60))),
      getDocs(query(collection(db, 'trainers'), limit(50))),
      getDocs(query(collection(db, 'gallery_images'), limit(100))),
      getDocs(query(collection(db, 'promotions'), limit(40))),
      getDocs(query(collection(db, 'membership_inquiries'), limit(200))),
      getDocs(query(collection(db, 'contact_messages'), limit(200))),
      getDocs(query(collection(db, 'admins'), limit(50))),
      getDocs(query(collection(db, 'activity_logs'), limit(100))),
    ]);

  return {
    settingsExists: settingsSnap.exists(),
    plans: plansSnap.size,
    services: servicesSnap.size,
    trainers: trainersSnap.size,
    gallery: gallerySnap.size,
    promotions: promosSnap.size,
    inquiries: inqSnap.size,
    messages: msgSnap.size,
    admins: adminsSnap.size,
    logs: logsSnap.size,
  };
}

// ---- Admin Writes ----
export async function saveWebsiteSettings(settings: WebsiteSettingsDoc): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'business'), {
      phone: clamp(settings.phone, 32),
      whatsappNumber: clamp(settings.whatsappNumber, 32),
      whatsappEnabled: Boolean(settings.whatsappEnabled),
      instagramUrl: clamp(settings.instagramUrl, 300),
      googleMapsUrl: clamp(settings.googleMapsUrl, 300),
      addressAr: clamp(settings.addressAr, 300),
      addressEn: clamp(settings.addressEn, 300),
      openingHoursAr: clamp(settings.openingHoursAr, 120),
      openingHoursEn: clamp(settings.openingHoursEn, 120),
      hoursNoteAr: clamp(settings.hoursNoteAr, 300),
      hoursNoteEn: clamp(settings.hoursNoteEn, 300),
      hoursConfirmed: Boolean(settings.hoursConfirmed),
      heroHeadlineAr: clamp(settings.heroHeadlineAr, 160),
      heroHeadlineEn: clamp(settings.heroHeadlineEn, 160),
      heroSubtitleAr: clamp(settings.heroSubtitleAr, 300),
      heroSubtitleEn: clamp(settings.heroSubtitleEn, 300),
      seoTitleAr: clamp(settings.seoTitleAr, 160),
      seoTitleEn: clamp(settings.seoTitleEn, 160),
      seoDescAr: clamp(settings.seoDescAr, 320),
      seoDescEn: clamp(settings.seoDescEn, 320),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('update', 'settings', 'business', 'Updated business settings & bilingual copy');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/business');
  }
}

export async function saveMembershipPlan(plan: MembershipPlanDoc): Promise<string> {
  const id = sanitizeId(plan.id || plan.nameEn);
  try {
    await setDoc(doc(db, 'membership_plans', id), {
      nameAr: clamp(plan.nameAr, 120),
      nameEn: clamp(plan.nameEn, 120),
      durationAr: clamp(plan.durationAr, 80),
      durationEn: clamp(plan.durationEn, 80),
      price: clamp(plan.price, 24),
      promoPrice: clamp(plan.promoPrice, 24),
      currency: clamp(plan.currency || 'QAR', 10),
      descriptionAr: clamp(plan.descriptionAr, 400),
      descriptionEn: clamp(plan.descriptionEn, 400),
      benefitsAr: plan.benefitsAr.filter((s) => s.trim()).slice(0, 12).map((s) => clamp(s, 200)),
      benefitsEn: plan.benefitsEn.filter((s) => s.trim()).slice(0, 12).map((s) => clamp(s, 200)),
      isFeatured: Boolean(plan.isFeatured),
      isActive: Boolean(plan.isActive),
      sortOrder: Math.max(0, Math.min(999, Number(plan.sortOrder) || 0)),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('upsert', 'membership_plans', id, `Saved plan: ${plan.nameEn}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `membership_plans/${id}`);
  }
}

export async function deleteMembershipPlan(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'membership_plans', id));
    await logAdminAction('delete', 'membership_plans', id, `Deleted plan: ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `membership_plans/${id}`);
  }
}

export async function updateInquiryAdmin(
  id: string,
  status: InquiryDoc['status'],
  internalNotes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'membership_inquiries', id), {
      status,
      internalNotes: clamp(internalNotes, 1500),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('update', 'membership_inquiries', id, `Set inquiry status to ${status}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `membership_inquiries/${id}`);
  }
}

export async function deleteInquiryAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'membership_inquiries', id));
    await logAdminAction('delete', 'membership_inquiries', id, `Deleted inquiry: ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `membership_inquiries/${id}`);
  }
}

export async function updateContactMessageAdmin(
  id: string,
  status: ContactMessageDoc['status'],
  internalNotes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contact_messages', id), {
      status,
      internalNotes: clamp(internalNotes, 1500),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('update', 'contact_messages', id, `Set message status to ${status}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contact_messages/${id}`);
  }
}

export async function deleteContactMessageAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'contact_messages', id));
    await logAdminAction('delete', 'contact_messages', id, `Deleted message: ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `contact_messages/${id}`);
  }
}

export async function saveService(service: ServiceDoc): Promise<string> {
  const id = sanitizeId(service.id || service.nameEn);
  try {
    await setDoc(doc(db, 'services', id), {
      index: clamp(service.index || '01', 8),
      nameAr: clamp(service.nameAr, 120),
      nameEn: clamp(service.nameEn, 120),
      shortAr: clamp(service.shortAr, 240),
      shortEn: clamp(service.shortEn, 240),
      descriptionAr: clamp(service.descriptionAr, 1000),
      descriptionEn: clamp(service.descriptionEn, 1000),
      imageUrl: clamp(service.imageUrl, 500),
      isActive: Boolean(service.isActive),
      sortOrder: Math.max(0, Math.min(999, Number(service.sortOrder) || 0)),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('upsert', 'services', id, `Saved service: ${service.nameEn}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${id}`);
  }
}

export async function deleteService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
    await logAdminAction('delete', 'services', id, `Deleted service: ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

export async function saveTrainer(trainer: TrainerDoc): Promise<string> {
  const id = sanitizeId(trainer.id || trainer.nameEn);
  try {
    await setDoc(doc(db, 'trainers', id), {
      nameAr: clamp(trainer.nameAr, 120),
      nameEn: clamp(trainer.nameEn, 120),
      roleAr: clamp(trainer.roleAr, 120),
      roleEn: clamp(trainer.roleEn, 120),
      bioAr: clamp(trainer.bioAr, 800),
      bioEn: clamp(trainer.bioEn, 800),
      imageUrl: clamp(trainer.imageUrl, 500),
      isVisible: Boolean(trainer.isVisible),
      sortOrder: Math.max(0, Math.min(999, Number(trainer.sortOrder) || 0)),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('upsert', 'trainers', id, `Saved trainer: ${trainer.nameEn}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `trainers/${id}`);
  }
}

export async function deleteTrainer(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'trainers', id));
    await logAdminAction('delete', 'trainers', id, `Deleted trainer: ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `trainers/${id}`);
  }
}

export async function saveGalleryImage(item: GalleryImageDoc): Promise<string> {
  const id = sanitizeId(item.id || item.titleEn);
  try {
    await setDoc(doc(db, 'gallery_images', id), {
      titleAr: clamp(item.titleAr, 140),
      titleEn: clamp(item.titleEn, 140),
      captionAr: clamp(item.captionAr, 400),
      captionEn: clamp(item.captionEn, 400),
      category: item.category,
      imageUrl: clamp(item.imageUrl, 500),
      isBranchPhoto: Boolean(item.isBranchPhoto),
      isHomeFeatured: Boolean(item.isHomeFeatured),
      sortOrder: Math.max(0, Math.min(999, Number(item.sortOrder) || 0)),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('upsert', 'gallery_images', id, `Saved gallery image: ${item.titleEn}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery_images/${id}`);
  }
}

export async function deleteGalleryImage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery_images', id));
    await logAdminAction('delete', 'gallery_images', id, `Deleted gallery image: ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery_images/${id}`);
  }
}

export async function savePromotion(promo: PromotionDoc): Promise<string> {
  const id = sanitizeId(promo.id || promo.titleEn);
  try {
    await setDoc(doc(db, 'promotions', id), {
      titleAr: clamp(promo.titleAr, 140),
      titleEn: clamp(promo.titleEn, 140),
      descriptionAr: clamp(promo.descriptionAr, 400),
      descriptionEn: clamp(promo.descriptionEn, 400),
      badgeAr: clamp(promo.badgeAr, 40),
      badgeEn: clamp(promo.badgeEn, 40),
      isActive: Boolean(promo.isActive),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('upsert', 'promotions', id, `Saved promotion: ${promo.titleEn}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `promotions/${id}`);
  }
}

export async function deletePromotion(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'promotions', id));
    await logAdminAction('delete', 'promotions', id, `Deleted promotion: ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `promotions/${id}`);
  }
}

// ---- Explicit Non-Destructive Admin Seeder (writes ONLY missing docs) ----
export async function seedDefaultCmsToFirestore(): Promise<{ createdCount: number }> {
  try {
    const batch = writeBatch(db);
    const ts = serverTimestamp();
    let createdCount = 0;

    const settingsRef = doc(db, 'settings', 'business');
    const settingsSnap = await getDoc(settingsRef);
    if (!settingsSnap.exists()) {
      batch.set(settingsRef, { ...DEFAULT_SETTINGS, updatedAt: ts });
      createdCount += 1;
    }

    const [plansSnap, servicesSnap, trainersSnap, gallerySnap] = await Promise.all([
      getDocs(query(collection(db, 'membership_plans'), limit(50))),
      getDocs(query(collection(db, 'services'), limit(60))),
      getDocs(query(collection(db, 'trainers'), limit(50))),
      getDocs(query(collection(db, 'gallery_images'), limit(100))),
    ]);

    const existingPlans = new Set(plansSnap.docs.map((d) => d.id));
    for (const plan of DEFAULT_PLANS) {
      if (!existingPlans.has(plan.id)) {
        const { id, ...rest } = plan;
        batch.set(doc(db, 'membership_plans', id), { ...rest, updatedAt: ts });
        createdCount += 1;
      }
    }

    const existingServices = new Set(servicesSnap.docs.map((d) => d.id));
    for (const svc of DEFAULT_SERVICES) {
      if (!existingServices.has(svc.id)) {
        const { id, ...rest } = svc;
        batch.set(doc(db, 'services', id), { ...rest, updatedAt: ts });
        createdCount += 1;
      }
    }

    const existingTrainers = new Set(trainersSnap.docs.map((d) => d.id));
    for (const tr of DEFAULT_TRAINERS) {
      if (!existingTrainers.has(tr.id)) {
        const { id, ...rest } = tr;
        batch.set(doc(db, 'trainers', id), { ...rest, updatedAt: ts });
        createdCount += 1;
      }
    }

    const existingGallery = new Set(gallerySnap.docs.map((d) => d.id));
    for (const img of DEFAULT_GALLERY) {
      if (!existingGallery.has(img.id)) {
        const { id, ...rest } = img;
        batch.set(doc(db, 'gallery_images', id), { ...rest, updatedAt: ts });
        createdCount += 1;
      }
    }

    if (createdCount > 0) {
      await batch.commit();
      await logAdminAction(
        'seed',
        'system',
        'cms',
        `Synced ${createdCount} missing default CMS document(s) into Firestore`
      );
    }

    return { createdCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}

export async function replaceCmsWithVipGymDefaults(): Promise<{ writtenCount: number }> {
  try {
    const batch = writeBatch(db);
    const ts = serverTimestamp();
    let writtenCount = 0;

    batch.set(doc(db, 'settings', 'business'), { ...DEFAULT_SETTINGS, updatedAt: ts });
    writtenCount += 1;

    const [plansSnap, servicesSnap, trainersSnap, gallerySnap] = await Promise.all([
      getDocs(query(collection(db, 'membership_plans'), limit(50))),
      getDocs(query(collection(db, 'services'), limit(60))),
      getDocs(query(collection(db, 'trainers'), limit(50))),
      getDocs(query(collection(db, 'gallery_images'), limit(100))),
    ]);

    const newPlanIds = new Set(DEFAULT_PLANS.map((p) => p.id));
    plansSnap.docs.forEach((d) => {
      if (!newPlanIds.has(d.id)) batch.delete(d.ref);
    });
    for (const plan of DEFAULT_PLANS) {
      const { id, ...rest } = plan;
      batch.set(doc(db, 'membership_plans', id), { ...rest, updatedAt: ts });
      writtenCount += 1;
    }

    const newSvcIds = new Set(DEFAULT_SERVICES.map((s) => s.id));
    servicesSnap.docs.forEach((d) => {
      if (!newSvcIds.has(d.id)) batch.delete(d.ref);
    });
    for (const svc of DEFAULT_SERVICES) {
      const { id, ...rest } = svc;
      batch.set(doc(db, 'services', id), { ...rest, updatedAt: ts });
      writtenCount += 1;
    }

    const newTrainerIds = new Set(DEFAULT_TRAINERS.map((t) => t.id));
    trainersSnap.docs.forEach((d) => {
      if (!newTrainerIds.has(d.id)) batch.delete(d.ref);
    });
    for (const tr of DEFAULT_TRAINERS) {
      const { id, ...rest } = tr;
      batch.set(doc(db, 'trainers', id), { ...rest, updatedAt: ts });
      writtenCount += 1;
    }

    const newGalIds = new Set(DEFAULT_GALLERY.map((g) => g.id));
    gallerySnap.docs.forEach((d) => {
      if (!newGalIds.has(d.id)) batch.delete(d.ref);
    });
    for (const img of DEFAULT_GALLERY) {
      const { id, ...rest } = img;
      batch.set(doc(db, 'gallery_images', id), { ...rest, updatedAt: ts });
      writtenCount += 1;
    }

    await batch.commit();
    await logAdminAction(
      'seed',
      'system',
      'vip-gym',
      `Applied VIP GYM UMM SALAL ALI catalog (${writtenCount} documents)`
    );
    return { writtenCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-vip-sync');
  }
}

// ---- Safe CSV Export (neutralizes formula injection) ----
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportInquiriesToCsv(inquiries: InquiryDoc[]): void {
  const headers = [
    'Ref Code',
    'Full Name',
    'Phone',
    'Email',
    'Language',
    'Plan',
    'Status',
    'Message',
    'Internal Notes',
  ];
  const rows = inquiries.map((inq) =>
    [
      inq.refCode,
      inq.fullName,
      inq.phone,
      inq.email,
      inq.preferredLang,
      inq.planName,
      inq.status,
      inq.message,
      inq.internalNotes,
    ]
      .map((v) => csvCell(String(v ?? '')))
      .join(',')
  );
  const csv = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `vip-gym-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportMessagesToCsv(messages: ContactMessageDoc[]): void {
  const headers = [
    'Ref Code',
    'Full Name',
    'Phone',
    'Email',
    'Topic',
    'Language',
    'Status',
    'Message',
    'Internal Notes',
  ];
  const rows = messages.map((m) =>
    [
      m.refCode,
      m.fullName,
      m.phone,
      m.email,
      m.topic,
      m.preferredLang,
      m.status,
      m.message,
      m.internalNotes,
    ]
      .map((v) => csvCell(String(v ?? '')))
      .join(',')
  );
  const csv = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `vip-gym-messages-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
