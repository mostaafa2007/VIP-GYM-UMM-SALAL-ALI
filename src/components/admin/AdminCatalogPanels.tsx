import { useState } from 'react';
import { Eye, EyeOff, Plus, Save, Star, Trash2 } from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  UPLOADED_MEDIA,
  type GalleryCategoryKey,
  type GalleryImageDoc,
  type MembershipPlanDoc,
  type PromotionDoc,
  type ServiceDoc,
  type TrainerDoc,
} from '../../data/defaults';
import {
  deleteGalleryImage,
  deleteMembershipPlan,
  deletePromotion,
  deleteService,
  deleteTrainer,
  saveGalleryImage,
  saveMembershipPlan,
  savePromotion,
  saveService,
  saveTrainer,
} from '../../lib/firestoreService';

const MEDIA_OPTIONS = Object.entries(UPLOADED_MEDIA).map(([key, url]) => ({
  label: key,
  url,
}));

const inputCls =
  'w-full px-3 py-2 text-sm bg-[#080808] border border-white/15 text-white focus:outline-none focus:border-[#E11D2E]';

function ConfirmDeleteButton({
  label = 'حذف',
  showIcon = false,
  onConfirm,
}: {
  label?: string;
  showIcon?: boolean;
  onConfirm: () => Promise<void> | void;
}) {
  const [armed, setArmed] = useState(false);
  if (armed) {
    return (
      <span className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={async () => {
            setArmed(false);
            await onConfirm();
          }}
          className="px-2.5 py-1 text-xs font-semibold bg-red-600 text-white"
        >
          تأكيد
        </button>
        <button
          type="button"
          onClick={() => setArmed(false)}
          className="px-2 py-1 text-xs border border-white/20 text-[#D8D8D8]"
        >
          إلغاء
        </button>
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setArmed(true)}
      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-red-400 border border-red-500/30 hover:bg-red-950/50"
    >
      {showIcon && <Trash2 className="w-3.5 h-3.5" />}
      <span>{label}</span>
    </button>
  );
}

export function PlansPanel({
  plans,
  onReload,
  notify,
}: {
  plans: MembershipPlanDoc[];
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<MembershipPlanDoc | null>(null);
  const [benefitsArText, setBenefitsArText] = useState('');
  const [benefitsEnText, setBenefitsEnText] = useState('');
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setEditing({
      id: `plan-${Date.now().toString(36)}`,
      nameAr: '',
      nameEn: '',
      durationAr: 'شهر واحد',
      durationEn: '1 Month',
      price: '',
      promoPrice: '',
      currency: 'QAR',
      descriptionAr: '',
      descriptionEn: '',
      benefitsAr: [],
      benefitsEn: [],
      isFeatured: false,
      isActive: true,
      sortOrder: plans.length + 1,
    });
    setBenefitsArText('');
    setBenefitsEnText('');
  };

  const startEdit = (p: MembershipPlanDoc) => {
    setEditing({ ...p });
    setBenefitsArText(p.benefitsAr.join('\n'));
    setBenefitsEnText(p.benefitsEn.join('\n'));
  };

  const handleSave = async () => {
    if (!editing || !editing.nameAr.trim() || !editing.nameEn.trim()) {
      notify('يرجى إدخال اسم الباقة بالعربية والإنجليزية.');
      return;
    }
    setSaving(true);
    try {
      await saveMembershipPlan({
        ...editing,
        benefitsAr: benefitsArText.split('\n').map((s) => s.trim()).filter(Boolean),
        benefitsEn: benefitsEnText.split('\n').map((s) => s.trim()).filter(Boolean),
      });
      setEditing(null);
      await onReload();
      notify('تم حفظ باقة الاشتراك.');
    } catch {
      notify('تعذر حفظ الباقة. تحقق من الصلاحيات والحقول.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMembershipPlan(id);
      await onReload();
      notify('تم حذف باقة الاشتراك.');
    } catch {
      notify('تعذر حذف الباقة.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-bold text-white">خطط الاشتراك</h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#E11D2E] text-white"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة باقة</span>
        </button>
      </div>

      {editing && (
        <div className="p-6 bg-[#141414] border border-[#E11D2E]/50 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">الاسم (عربي) *</label>
              <input
                dir="rtl"
                className={inputCls}
                value={editing.nameAr}
                onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">الاسم (إنجليزي) *</label>
              <input
                dir="ltr"
                className={inputCls}
                value={editing.nameEn}
                onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">المدة (عربي)</label>
              <input
                dir="rtl"
                className={inputCls}
                value={editing.durationAr}
                onChange={(e) => setEditing({ ...editing, durationAr: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">المدة (إنجليزي)</label>
              <input
                dir="ltr"
                className={inputCls}
                value={editing.durationEn}
                onChange={(e) => setEditing({ ...editing, durationEn: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs text-[#9A9A9A] mb-1">السعر</label>
                <input
                  dir="ltr"
                  placeholder="فارغ = عند الطلب"
                  className={inputCls}
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#9A9A9A] mb-1">سعر العرض</label>
                <input
                  dir="ltr"
                  className={inputCls}
                  value={editing.promoPrice}
                  onChange={(e) => setEditing({ ...editing, promoPrice: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#9A9A9A] mb-1">العملة</label>
                <input
                  dir="ltr"
                  className={inputCls}
                  value={editing.currency}
                  onChange={(e) => setEditing({ ...editing, currency: e.target.value })}
                />
              </div>
            </div>
            <div className="flex items-center gap-6 pt-5 text-xs text-[#D8D8D8]">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="accent-[#E11D2E]"
                />
                <span>مفعّلة</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  className="accent-[#E11D2E]"
                />
                <span>مميزة</span>
              </label>
            </div>
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">الوصف (عربي)</label>
              <textarea
                dir="rtl"
                rows={2}
                className={inputCls}
                value={editing.descriptionAr}
                onChange={(e) => setEditing({ ...editing, descriptionAr: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">الوصف (إنجليزي)</label>
              <textarea
                dir="ltr"
                rows={2}
                className={inputCls}
                value={editing.descriptionEn}
                onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">
                المزايا بالعربية (ميزة في كل سطر)
              </label>
              <textarea
                dir="rtl"
                rows={4}
                className={inputCls}
                value={benefitsArText}
                onChange={(e) => setBenefitsArText(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">
                المزايا بالإنجليزية (ميزة في كل سطر)
              </label>
              <textarea
                dir="ltr"
                rows={4}
                className={inputCls}
                value={benefitsEnText}
                onChange={(e) => setBenefitsEnText(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold bg-[#E11D2E] text-white"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'جاري الحفظ…' : 'حفظ الباقة'}</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs border border-white/20 text-white"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((p) => (
          <div key={p.id} className="p-5 bg-[#111111] border border-white/10 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">{p.nameAr}</h3>
                <p className="text-xs text-[#D8D8D8]" dir="ltr">
                  {p.nameEn}
                </p>
              </div>
              {p.isFeatured && <Star className="w-4 h-4 text-[#F5B700] shrink-0" />}
            </div>
            <p className="text-xs text-[#F5B700]">
              {p.price ? `${p.price} ${p.currency}` : 'السعر عند الاستفسار'} · {p.durationAr} ·{' '}
              {p.isActive ? 'مفعّلة' : 'مخفية'}
            </p>
            <div className="flex gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => startEdit(p)}
                className="px-3 py-1.5 text-xs font-semibold border border-white/20 text-white hover:border-[#E11D2E]"
              >
                تعديل
              </button>
              <ConfirmDeleteButton showIcon onConfirm={() => handleDelete(p.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PromotionsPanel({
  promotions,
  onReload,
  notify,
}: {
  promotions: PromotionDoc[];
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<PromotionDoc | null>(null);

  const handleSave = async () => {
    if (!editing || !editing.titleAr.trim() || !editing.titleEn.trim()) {
      notify('يرجى إدخال عنوان العرض بالعربية والإنجليزية.');
      return;
    }
    try {
      await savePromotion(editing);
      setEditing(null);
      await onReload();
      notify('تم حفظ العرض.');
    } catch {
      notify('تعذر حفظ العرض.');
    }
  };

  return (
    <div className="space-y-6 pt-8 border-t border-white/10">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-2xl font-bold text-white">العروض الحالية</h3>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `promo-${Date.now().toString(36)}`,
              titleAr: '',
              titleEn: '',
              descriptionAr: '',
              descriptionEn: '',
              badgeAr: 'عرض خاص',
              badgeEn: 'Special Offer',
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#E11D2E] text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>إضافة عرض</span>
        </button>
      </div>

      {editing && (
        <div className="p-5 bg-[#141414] border border-[#E11D2E]/50 grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            dir="rtl"
            placeholder="العنوان (عربي)"
            className={inputCls}
            value={editing.titleAr}
            onChange={(e) => setEditing({ ...editing, titleAr: e.target.value })}
          />
          <input
            dir="ltr"
            placeholder="العنوان (إنجليزي)"
            className={inputCls}
            value={editing.titleEn}
            onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
          />
          <input
            dir="rtl"
            placeholder="الوسم (عربي)"
            className={inputCls}
            value={editing.badgeAr}
            onChange={(e) => setEditing({ ...editing, badgeAr: e.target.value })}
          />
          <input
            dir="ltr"
            placeholder="الوسم (إنجليزي)"
            className={inputCls}
            value={editing.badgeEn}
            onChange={(e) => setEditing({ ...editing, badgeEn: e.target.value })}
          />
          <label className="inline-flex items-center gap-2 text-xs text-[#D8D8D8]">
            <input
              type="checkbox"
              checked={editing.isActive}
              onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
              className="accent-[#E11D2E]"
            />
            <span>عرض نشط في الرئيسية</span>
          </label>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-xs font-bold bg-[#E11D2E] text-white"
            >
              حفظ
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs border border-white/20 text-white"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {promotions.map((p) => (
          <div key={p.id} className="p-4 bg-[#111111] border border-white/10 flex justify-between gap-3">
            <div>
              <p className="text-xs text-[#F5B700]">
                {p.isActive ? 'نشط' : 'موقوف'} · {p.badgeAr}
              </p>
              <p className="font-bold text-white">{p.titleAr}</p>
              <p className="text-xs text-[#9A9A9A]" dir="ltr">
                {p.titleEn}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <button
                type="button"
                onClick={() => setEditing(p)}
                className="px-2.5 py-1 text-xs border border-white/20 text-white"
              >
                تعديل
              </button>
              <ConfirmDeleteButton
                label="حذف"
                onConfirm={async () => {
                  await deletePromotion(p.id);
                  await onReload();
                  notify('تم حذف العرض.');
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServicesPanel({
  services,
  onReload,
  notify,
}: {
  services: ServiceDoc[];
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<ServiceDoc | null>(null);

  const handleSave = async () => {
    if (!editing || !editing.nameAr.trim() || !editing.nameEn.trim()) {
      notify('يرجى إدخال اسم الخدمة بالعربية والإنجليزية.');
      return;
    }
    try {
      await saveService(editing);
      setEditing(null);
      await onReload();
      notify('تم حفظ الخدمة.');
    } catch {
      notify('تعذر حفظ الخدمة.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-bold text-white">خدمات التدريب</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `svc-${Date.now().toString(36)}`,
              index: String(services.length + 1).padStart(2, '0'),
              nameAr: '',
              nameEn: '',
              shortAr: '',
              shortEn: '',
              descriptionAr: '',
              descriptionEn: '',
              imageUrl: UPLOADED_MEDIA.functionalTurfHero,
              isActive: true,
              sortOrder: services.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#E11D2E] text-white"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة خدمة</span>
        </button>
      </div>

      {editing && (
        <div className="p-6 bg-[#141414] border border-[#E11D2E]/50 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              dir="rtl"
              placeholder="الاسم (عربي) *"
              className={inputCls}
              value={editing.nameAr}
              onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })}
            />
            <input
              dir="ltr"
              placeholder="الاسم (إنجليزي) *"
              className={inputCls}
              value={editing.nameEn}
              onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })}
            />
            <input
              dir="rtl"
              placeholder="ملخص قصير (عربي)"
              className={inputCls}
              value={editing.shortAr}
              onChange={(e) => setEditing({ ...editing, shortAr: e.target.value })}
            />
            <input
              dir="ltr"
              placeholder="ملخص قصير (إنجليزي)"
              className={inputCls}
              value={editing.shortEn}
              onChange={(e) => setEditing({ ...editing, shortEn: e.target.value })}
            />
            <textarea
              dir="rtl"
              rows={3}
              placeholder="الوصف الكامل (عربي)"
              className={inputCls}
              value={editing.descriptionAr}
              onChange={(e) => setEditing({ ...editing, descriptionAr: e.target.value })}
            />
            <textarea
              dir="ltr"
              rows={3}
              placeholder="الوصف الكامل (إنجليزي)"
              className={inputCls}
              value={editing.descriptionEn}
              onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
            />
            <select
              className={inputCls}
              value={editing.imageUrl}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
            >
              {MEDIA_OPTIONS.map((m) => (
                <option key={m.url} value={m.url}>
                  صورة مرفوعة: {m.label}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-xs text-[#D8D8D8]">
              <input
                type="checkbox"
                checked={editing.isActive}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="accent-[#E11D2E]"
              />
              <span>مفعّلة في الموقع</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold bg-[#E11D2E] text-white"
            >
              حفظ الخدمة
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs border border-white/20 text-white"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {services.map((s) => (
          <div key={s.id} className="p-4 bg-[#111111] border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#F5B700]">{s.index}.</span>
              <span className={s.isActive ? 'text-white' : 'text-[#9A9A9A]'}>
                {s.isActive ? 'نشطة' : 'مخفية'}
              </span>
            </div>
            <h3 className="font-bold text-white">{s.nameAr}</h3>
            <p className="text-xs text-[#D8D8D8]" dir="ltr">
              {s.nameEn}
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(s)}
                className="px-3 py-1 text-xs border border-white/20 text-white"
              >
                تعديل
              </button>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteService(s.id);
                  await onReload();
                  notify('تم حذف الخدمة.');
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GalleryPanel({
  gallery,
  onReload,
  notify,
}: {
  gallery: GalleryImageDoc[];
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<GalleryImageDoc | null>(null);

  const handleSave = async () => {
    if (!editing || !editing.titleAr.trim() || !editing.titleEn.trim()) {
      notify('يرجى إدخال عنوان الصورة بالعربية والإنجليزية.');
      return;
    }
    try {
      await saveGalleryImage(editing);
      setEditing(null);
      await onReload();
      notify('تم حفظ الصورة في المعرض.');
    } catch {
      notify('تعذر حفظ الصورة.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-bold text-white">معرض الصور</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `gal-${Date.now().toString(36)}`,
              titleAr: '',
              titleEn: '',
              captionAr: '',
              captionEn: '',
              category: 'Gym Interior',
              imageUrl: UPLOADED_MEDIA.functionalTurfHero,
              isBranchPhoto: true,
              isHomeFeatured: false,
              sortOrder: gallery.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#E11D2E] text-white"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة صورة</span>
        </button>
      </div>

      {editing && (
        <div className="p-6 bg-[#141414] border border-[#E11D2E]/50 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              dir="rtl"
              placeholder="العنوان (عربي) *"
              className={inputCls}
              value={editing.titleAr}
              onChange={(e) => setEditing({ ...editing, titleAr: e.target.value })}
            />
            <input
              dir="ltr"
              placeholder="العنوان (إنجليزي) *"
              className={inputCls}
              value={editing.titleEn}
              onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
            />
            <input
              dir="rtl"
              placeholder="الوصف (عربي)"
              className={inputCls}
              value={editing.captionAr}
              onChange={(e) => setEditing({ ...editing, captionAr: e.target.value })}
            />
            <input
              dir="ltr"
              placeholder="الوصف (إنجليزي)"
              className={inputCls}
              value={editing.captionEn}
              onChange={(e) => setEditing({ ...editing, captionEn: e.target.value })}
            />
            <select
              className={inputCls}
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value as GalleryCategoryKey })
              }
            >
              {GALLERY_CATEGORIES.filter((c) => c.key !== 'All').map((c) => (
                <option key={c.key} value={c.key}>
                  {c.labelAr} / {c.labelEn}
                </option>
              ))}
            </select>
            <input
              dir="ltr"
              placeholder="رابط https:// أو /assets/..."
              className={inputCls}
              value={editing.imageUrl}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
            />
            <select
              className={inputCls}
              value=""
              onChange={(e) => {
                if (e.target.value) setEditing({ ...editing, imageUrl: e.target.value });
              }}
            >
              <option value="">اختيار سريع من صور الفرع المرفوعة…</option>
              {MEDIA_OPTIONS.map((m) => (
                <option key={m.url} value={m.url}>
                  {m.label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-6 text-xs text-[#D8D8D8]">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.isBranchPhoto}
                  onChange={(e) => setEditing({ ...editing, isBranchPhoto: e.target.checked })}
                  className="accent-[#E11D2E]"
                />
                <span>صورة فعلية للفرع</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.isHomeFeatured}
                  onChange={(e) => setEditing({ ...editing, isHomeFeatured: e.target.checked })}
                  className="accent-[#E11D2E]"
                />
                <span>ظهور في الرئيسية</span>
              </label>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold bg-[#E11D2E] text-white"
            >
              حفظ الصورة
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs border border-white/20 text-white"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.map((img) => (
          <div key={img.id} className="bg-[#111111] border border-white/10 overflow-hidden">
            <img
              src={img.imageUrl}
              alt={img.titleAr}
              className="w-full h-36 object-cover bg-[#080808]"
              referrerPolicy="no-referrer"
            />
            <div className="p-4 space-y-2">
              <p className="text-[11px] text-[#F5B700]">
                {GALLERY_CATEGORIES.find((c) => c.key === img.category)?.labelAr || img.category}
              </p>
              <p className="text-sm font-bold text-white truncate">{img.titleAr}</p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditing(img)}
                  className="px-3 py-1 text-xs border border-white/20 text-white"
                >
                  تعديل
                </button>
                <ConfirmDeleteButton
                  onConfirm={async () => {
                    await deleteGalleryImage(img.id);
                    await onReload();
                    notify('تم حذف الصورة من المعرض.');
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrainersPanel({
  trainers,
  onReload,
  notify,
}: {
  trainers: TrainerDoc[];
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<TrainerDoc | null>(null);

  const handleSave = async () => {
    if (!editing || !editing.nameAr.trim() || !editing.nameEn.trim()) {
      notify('يرجى إدخال اسم المدرب بالعربية والإنجليزية.');
      return;
    }
    try {
      await saveTrainer(editing);
      setEditing(null);
      await onReload();
      notify('تم حفظ بيانات المدرب.');
    } catch {
      notify('تعذر حفظ بيانات المدرب.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-bold text-white">إدارة المدربين</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `coach-${Date.now().toString(36)}`,
              nameAr: '',
              nameEn: '',
              roleAr: '',
              roleEn: '',
              bioAr: '',
              bioEn: '',
              imageUrl: UPLOADED_MEDIA.coachGilbertPoster,
              isVisible: true,
              sortOrder: trainers.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#E11D2E] text-white"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مدرب</span>
        </button>
      </div>

      {editing && (
        <div className="p-6 bg-[#141414] border border-[#E11D2E]/50 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              dir="rtl"
              placeholder="الاسم (عربي) *"
              className={inputCls}
              value={editing.nameAr}
              onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })}
            />
            <input
              dir="ltr"
              placeholder="الاسم (إنجليزي) *"
              className={inputCls}
              value={editing.nameEn}
              onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })}
            />
            <input
              dir="rtl"
              placeholder="المسمى (عربي) *"
              className={inputCls}
              value={editing.roleAr}
              onChange={(e) => setEditing({ ...editing, roleAr: e.target.value })}
            />
            <input
              dir="ltr"
              placeholder="المسمى (إنجليزي) *"
              className={inputCls}
              value={editing.roleEn}
              onChange={(e) => setEditing({ ...editing, roleEn: e.target.value })}
            />
            <textarea
              dir="rtl"
              rows={2}
              placeholder="نبذة موثقة (عربي)"
              className={inputCls}
              value={editing.bioAr}
              onChange={(e) => setEditing({ ...editing, bioAr: e.target.value })}
            />
            <textarea
              dir="ltr"
              rows={2}
              placeholder="نبذة موثقة (إنجليزي)"
              className={inputCls}
              value={editing.bioEn}
              onChange={(e) => setEditing({ ...editing, bioEn: e.target.value })}
            />
            <input
              dir="ltr"
              placeholder="رابط الصورة أو /assets/..."
              className={inputCls}
              value={editing.imageUrl}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
            />
            <label className="inline-flex items-center gap-2 text-xs text-[#D8D8D8]">
              <input
                type="checkbox"
                checked={editing.isVisible}
                onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                className="accent-[#E11D2E]"
              />
              <span>ظاهر في الموقع</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold bg-[#E11D2E] text-white"
            >
              حفظ المدرب
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs border border-white/20 text-white"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trainers.map((t) => (
          <div key={t.id} className="p-4 bg-[#111111] border border-white/10 flex gap-4 items-center">
            <img
              src={t.imageUrl}
              alt={t.nameAr}
              className="w-20 h-24 object-cover bg-[#080808] shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-bold text-white truncate">{t.nameAr}</p>
                {t.isVisible ? (
                  <Eye className="w-3.5 h-3.5 text-[#F5B700]" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-[#9A9A9A]" />
                )}
              </div>
              <p className="text-xs text-[#9A9A9A]">{t.roleAr}</p>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(t)}
                  className="px-3 py-1 text-xs border border-white/20 text-white"
                >
                  تعديل
                </button>
                <ConfirmDeleteButton
                  onConfirm={async () => {
                    await deleteTrainer(t.id);
                    await onReload();
                    notify('تم حذف المدرب.');
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
