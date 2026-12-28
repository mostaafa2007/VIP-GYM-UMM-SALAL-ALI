import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  CreditCard,
  Database,
  Download,
  Dumbbell,
  Eye,
  EyeOff,
  Home,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  MailCheck,
  Save,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  requestPasswordReset,
  sendVerificationEmailToCurrentUser,
} from '../lib/firebase';
import {
  deleteContactMessageAdmin,
  deleteInquiryAdmin,
  exportInquiriesToCsv,
  exportMessagesToCsv,
  fetchAdminInquiries,
  fetchAdminLogs,
  fetchAdminMessages,
  fetchAdminRoles,
  fetchFirestoreCounts,
  replaceCmsWithVipGymDefaults,
  saveWebsiteSettings,
  seedDefaultCmsToFirestore,
  updateContactMessageAdmin,
  updateInquiryAdmin,
} from '../lib/firestoreService';
import type {
  ActivityLogDoc,
  AdminRoleDoc,
  ContactMessageDoc,
  FirestoreCollectionCounts,
  InquiryDoc,
  WebsiteSettingsDoc,
} from '../data/defaults';
import { BrandLogo } from '../components/BrandLogo';
import {
  GalleryPanel,
  PlansPanel,
  PromotionsPanel,
  ServicesPanel,
  TrainersPanel,
} from '../components/admin/AdminCatalogPanels';
import { AdminStaffPanel } from '../components/admin/AdminStaffPanel';
import { AdminAccountPanel } from '../components/admin/AdminAccountPanel';

type AdminTab =
  | 'overview'
  | 'inquiries'
  | 'plans'
  | 'services'
  | 'gallery'
  | 'trainers'
  | 'settings'
  | 'account'
  | 'admins'
  | 'logs';

function translateAuthError(err: unknown): string {
  const msg = err instanceof Error ? err.message : '';
  if (
    msg.includes('invalid-credential') ||
    msg.includes('wrong-password') ||
    msg.includes('user-not-found')
  ) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (msg.includes('operation-not-allowed')) {
    return 'يجب تفعيل خيار Email/Password أولاً من لوحة تحكم Firebase (Authentication → Sign-in method).';
  }
  if (msg.includes('invalid-email')) {
    return 'صيغة البريد الإلكتروني غير صحيحة.';
  }
  if (msg.includes('too-many-requests')) {
    return 'محاولات كثيرة متتالية. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
  }
  return msg || 'تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى.';
}

export function AdminDashboard() {
  const {
    authReady,
    user,
    isAdmin,
    isSuperAdmin,
    emailLogin,
    refreshAuthUser,
    adminLogout,
    navigate,
    settings,
    plans,
    services,
    trainers,
    gallery,
    promotions,
    cmsLoadedFromDb,
    refreshCms,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [inquiries, setInquiries] = useState<InquiryDoc[]>([]);
  const [messages, setMessages] = useState<ContactMessageDoc[]>([]);
  const [logs, setLogs] = useState<ActivityLogDoc[]>([]);
  const [admins, setAdmins] = useState<AdminRoleDoc[]>([]);
  const [dbCounts, setDbCounts] = useState<FirestoreCollectionCounts | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Email/Password Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  // Email verification state
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Settings Draft
  const [draftSettings, setDraftSettings] = useState<WebsiteSettingsDoc>(settings);
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [confirmVipReplace, setConfirmVipReplace] = useState(false);
  const [vipReplaceBusy, setVipReplaceBusy] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4500);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [inq, msg, logRows, roleRows, counts] = await Promise.all([
        fetchAdminInquiries(),
        fetchAdminMessages(),
        fetchAdminLogs(),
        fetchAdminRoles(),
        fetchFirestoreCounts(),
        refreshCms(true),
      ]);
      setInquiries(inq);
      setMessages(msg);
      setLogs(logRows);
      setAdmins(roleRows);
      setDbCounts(counts);
    } catch {
      notify('تعذر تحميل بعض السجلات. تحقق من صلاحيات الحساب.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, notify, refreshCms]);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  // Auth Readiness Gate
  if (!authReady) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#080808] flex items-center justify-center text-white"
      >
        <Loader2 className="w-6 h-6 animate-spin text-[#E11D2E]" />
      </div>
    );
  }

  // Signed Out View (Email + Password ONLY)
  if (!user) {
    const handleEmailSubmit = async (e: FormEvent) => {
      e.preventDefault();
      setLoginError(null);
      setResetMessage(null);
      setLoginBusy(true);
      try {
        await emailLogin(loginEmail, loginPassword);
      } catch (err) {
        setLoginError(translateAuthError(err));
      } finally {
        setLoginBusy(false);
      }
    };

    const handleReset = async () => {
      setLoginError(null);
      setResetMessage(null);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
        setLoginError('أدخل بريدك الإلكتروني أولاً ثم اضغط «نسيت كلمة المرور».');
        return;
      }
      try {
        await requestPasswordReset(loginEmail);
        setResetMessage('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.');
      } catch (err) {
        setLoginError(translateAuthError(err));
      }
    };

    return (
      <div dir="rtl" className="min-h-screen bg-[#080808] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#111111] border border-white/15 p-8 sm:p-10 space-y-6">
          <div className="text-center space-y-3">
            <BrandLogo variant="stacked" className="mx-auto" />
            <h1 className="font-display text-3xl font-extrabold text-white">لوحة إدارة الموقع</h1>
            <p className="text-xs text-[#D8D8D8] leading-relaxed">
              سجّل الدخول بالبريد الإلكتروني وكلمة المرور المعتمدة لإدارة الاشتراكات، الخدمات،
              المعرض، الرسائل، والإعدادات.
            </p>
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1.5">البريد الإلكتروني</label>
              <input
                type="email"
                dir="ltr"
                required
                autoComplete="email"
                placeholder="name@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#080808] border border-white/15 text-white focus:outline-none focus:border-[#E11D2E]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1.5">كلمة المرور</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pl-10 text-sm bg-[#080808] border border-white/15 text-white focus:outline-none focus:border-[#E11D2E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A9A9A] hover:text-white"
                  aria-label="إظهار أو إخفاء كلمة المرور"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 bg-red-950/50 border border-red-500/50 text-xs text-red-200 leading-relaxed">
                {loginError}
              </div>
            )}

            {resetMessage && (
              <div className="p-3 bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-200">
                {resetMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-3.5 text-sm font-bold bg-[#E11D2E] text-white hover:bg-[#f02e3f] transition-colors disabled:opacity-60"
            >
              {loginBusy ? 'جاري تسجيل الدخول…' : 'تسجيل الدخول'}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleReset}
              className="text-[#F5B700] hover:underline underline-offset-4"
            >
              نسيت كلمة المرور؟
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-[#9A9A9A] hover:text-white"
            >
              العودة للموقع
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in with Email/Password but email NOT verified yet (skip for bootstrapped password owner)
  if (!user.emailVerified && !isAdmin) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#080808] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#111111] border border-[#E11D2E]/40 p-8 space-y-5 text-center">
          <MailCheck className="w-10 h-10 text-[#F5B700] mx-auto" />
          <h1 className="font-display text-3xl font-bold text-white">تأكيد البريد الإلكتروني</h1>
          <p className="text-sm text-[#D8D8D8] leading-relaxed">
            لحماية لوحة التحكم، يجب تأكيد البريد الإلكتروني{' '}
            <span className="font-mono text-white" dir="ltr">
              {user.email}
            </span>{' '}
            قبل فتح صلاحيات الإدارة. تفقد مجلد{' '}
            <strong className="text-white">Spam / الرسائل غير المرغوب فيها</strong> وابحث عن رسالة من{' '}
            <span className="font-mono text-xs text-[#F5B700]" dir="ltr">
              firebaseapp.com
            </span>
            .
          </p>
          {verifyMessage && (
            <p className="p-3 bg-[#171717] border border-white/15 text-xs text-[#F5B700] leading-relaxed">
              {verifyMessage}
            </p>
          )}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={verifyBusy}
              onClick={async () => {
                setVerifyBusy(true);
                setVerifyMessage(null);
                try {
                  await sendVerificationEmailToCurrentUser();
                  setVerifyMessage(
                    'تم إرسال رابط التأكيد بنجاح! افحص صندوق الوارد و Spam و Promotions في Gmail ثم اضغط «تم التأكيد».'
                  );
                } catch (err) {
                  const raw = err instanceof Error ? err.message : '';
                  if (raw.includes('too-many-requests')) {
                    setVerifyMessage(
                      'تم إرسال عدة رسائل متتالية — انتظر 5–10 دقائق ثم افحص Spam أو أرسل لي الـ UID بالأسفل.'
                    );
                  } else if (raw.includes('unauthorized-domain')) {
                    setVerifyMessage(
                      'يجب إضافة دومين الموقع في Firebase Console → Authentication → Settings → Authorized domains.'
                    );
                  } else {
                    setVerifyMessage(`تعذر إرسال الرابط: ${raw || 'خطأ غير معروف'}`);
                  }
                } finally {
                  setVerifyBusy(false);
                }
              }}
              className="w-full py-3 text-xs font-bold bg-[#E11D2E] text-white"
            >
              {verifyBusy ? 'جاري الإرسال…' : 'إرسال رابط التأكيد للبريد'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await refreshAuthUser();
                setVerifyMessage(
                  'تم تحديث حالة الحساب. إذا لم تصلك الرسالة يمكنك نسخ الـ UID بالأسفل وإرساله لي لأربط حسابك مباشرة بدون انتظار الإيميل.'
                );
              }}
              className="w-full py-3 text-xs font-semibold border border-white/20 text-white hover:border-[#F5B700]"
            >
              تم التأكيد — افتح اللوحة
            </button>
            <div className="p-3 bg-[#080808] border border-white/10 text-xs space-y-2 mt-1">
              <p className="text-[#9A9A9A]">
                لم تصلك الرسالة؟ انسخ الـ UID الخاص بحسابك وابعته لي:
              </p>
              <div className="flex items-center justify-center gap-2">
                <code className="font-mono text-white text-[11px] break-all" dir="ltr">
                  {user.uid}
                </code>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(user.uid);
                      setVerifyMessage('تم نسخ الـ UID بنجاح — الصقه هنا في المحادثة.');
                    } catch {
                      setVerifyMessage('انسخ الـ UID يدوياً من الأعلى وأرسله هنا.');
                    }
                  }}
                  className="px-2.5 py-1 text-[11px] border border-[#F5B700]/50 text-[#F5B700] shrink-0"
                >
                  نسخ
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={adminLogout}
              className="text-xs text-[#9A9A9A] hover:text-white pt-1"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed In but NOT Authorized Admin
  if (!isAdmin) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#080808] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#111111] border border-red-500/40 p-8 space-y-5 text-center">
          <ShieldAlert className="w-10 h-10 text-red-400 mx-auto" />
          <h1 className="font-display text-3xl font-bold text-white">غير مصرح بالدخول</h1>
          <p className="text-sm text-[#D8D8D8]">
            الحساب{' '}
            <span className="font-mono text-white" dir="ltr">
              {user.email}
            </span>{' '}
            غير مسجل كمشرف في VIP GYM UMM SALAL ALI.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={adminLogout}
              className="px-5 py-2.5 text-xs font-bold bg-[#E11D2E] text-white"
            >
              تسجيل الخروج
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-5 py-2.5 text-xs border border-white/20 text-white"
            >
              الرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      inq.fullName.toLowerCase().includes(q) ||
      inq.phone.toLowerCase().includes(q) ||
      inq.refCode.toLowerCase().includes(q) ||
      inq.planName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
    { id: 'inquiries', label: 'الطلبات والرسائل', icon: Inbox },
    { id: 'plans', label: 'الاشتراكات والعروض', icon: CreditCard },
    { id: 'services', label: 'الخدمات', icon: Dumbbell },
    { id: 'gallery', label: 'معرض الصور', icon: ImageIcon },
    { id: 'trainers', label: 'المدربون', icon: Users },
    { id: 'settings', label: 'الإعدادات والمحتوى', icon: Settings },
    { id: 'account', label: 'الإيميل وكلمة المرور', icon: KeyRound },
    { id: 'admins', label: 'المشرفون والصلاحيات', icon: UserCog },
    { id: 'logs', label: 'سجل النشاط', icon: Activity },
  ];

  const stats = [
    { label: 'إجمالي الطلبات', value: inquiries.length },
    { label: 'جديد', value: inquiries.filter((i) => i.status === 'new').length },
    { label: 'قيد المتابعة', value: inquiries.filter((i) => i.status === 'pending').length },
    { label: 'مؤكد', value: inquiries.filter((i) => i.status === 'confirmed').length },
    { label: 'خطط الاشتراك', value: plans.length },
    { label: 'عروض نشطة', value: promotions.filter((p) => p.isActive).length },
  ];

  const inputCls =
    'w-full px-3 py-2 text-sm bg-[#080808] border border-white/15 text-white focus:outline-none focus:border-[#E11D2E]';

  return (
    <div dir="rtl" className="min-h-screen bg-[#080808] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#0D0D0D] border-b lg:border-b-0 lg:border-l border-white/10 shrink-0 flex flex-col justify-between">
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
            <BrandLogo variant="inline" />
          </div>

          <div className="px-5 py-3 border-b border-white/10 text-xs space-y-0.5">
            <p className="inline-flex items-center gap-1.5 text-[#F5B700] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isSuperAdmin ? 'المالك الأساسي' : 'مشرف'}</span>
            </p>
            <p className="text-[#9A9A9A] truncate" dir="ltr">
              {user.email}
            </p>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors text-right ${
                    active
                      ? 'bg-[#E11D2E] text-white'
                      : 'text-[#D8D8D8] hover:bg-[#171717] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-white/10 flex lg:flex-col gap-2">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex-1 flex items-center justify-center lg:justify-start gap-2 px-3 py-2 text-xs text-[#D8D8D8] border border-white/15 hover:border-[#E11D2E]"
          >
            <Home className="w-3.5 h-3.5" />
            <span>عرض الموقع</span>
          </button>
          <button
            type="button"
            onClick={adminLogout}
            className="flex-1 flex items-center justify-center lg:justify-start gap-2 px-3 py-2 text-xs text-red-400 border border-red-500/30 hover:bg-red-950/40"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 px-6 border-b border-white/10 bg-[#0B0B0B] flex items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold text-white truncate">
            {navItems.find((n) => n.id === tab)?.label}
          </h1>
          <div className="flex items-center gap-3">
            {toast && (
              <span className="text-xs text-[#F5B700] font-semibold hidden sm:inline">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={loadAdminData}
              disabled={loading}
              className="px-3.5 py-2 text-xs font-semibold border border-white/20 text-white hover:border-[#E11D2E] disabled:opacity-50"
            >
              {loading ? 'جاري التحديث…' : 'تحديث'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 space-y-8 overflow-y-auto">
          {toast && (
            <div className="sm:hidden p-3 bg-[#171717] border border-[#E11D2E] text-xs text-[#F5B700]">
              {toast}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="p-5 bg-[#111111] border border-white/10 space-y-1">
                    <p className="text-[11px] text-[#9A9A9A]">{s.label}</p>
                    <p className="font-display text-4xl font-extrabold text-white tabular-nums">
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Firestore Database Status & VIP GYM Sync */}
              <div className="p-6 bg-[#171717] border border-[#E11D2E]/40 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Database className="w-5 h-5 text-[#F5B700] mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <h2 className="font-display text-2xl font-bold text-white">
                        قاعدة بيانات Firebase متصلة
                      </h2>
                      <p className="text-xs text-[#D8D8D8] max-w-2xl">
                        {cmsLoadedFromDb
                          ? 'المزامنة اللحظية نشطة مع الموقع العام. يمكنك استبدال الكتالوج القديم ببيانات VIP GYM أم صلال علي بضغطة واحدة مع الاحتفاظ بطلبات العملاء والرسائل وسجل النشاط.'
                          : 'اضغط الزر مرة واحدة لتهيئة قاعدة البيانات ببيانات VIP GYM UMM SALAL ALI والخدمات والصور والمدربين والباقات.'}
                      </p>
                      <p className="text-[11px] font-mono text-[#9A9A9A]" dir="ltr">
                        cedar-yucca-p3bk6 · ai-studio-fitnessonegym-810ba5ae-f97e-42cb-887a-4e2e485bc2c7
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {confirmVipReplace ? (
                      <>
                        <button
                          type="button"
                          disabled={vipReplaceBusy}
                          onClick={async () => {
                            setVipReplaceBusy(true);
                            setConfirmVipReplace(false);
                            try {
                              const { writtenCount } = await replaceCmsWithVipGymDefaults();
                              await loadAdminData();
                              notify(`تم تحديث قاعدة البيانات بـ ${writtenCount} سجل خاص بـ VIP GYM بنجاح.`);
                            } catch (err) {
                              notify(
                                err instanceof Error
                                  ? `تعذر التحديث: ${err.message.slice(0, 100)}`
                                  : 'تعذر تحديث قاعدة البيانات. تحقق من صلاحياتك.'
                              );
                            } finally {
                              setVipReplaceBusy(false);
                            }
                          }}
                          className="px-4 py-2.5 text-xs font-bold bg-[#E11D2E] text-white hover:bg-[#f02e3f] whitespace-nowrap disabled:opacity-60"
                        >
                          تأكيد الاستبدال ببيانات VIP GYM
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmVipReplace(false)}
                          className="px-3 py-2.5 text-xs border border-white/20 text-white whitespace-nowrap"
                        >
                          إلغاء
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={vipReplaceBusy}
                        onClick={() => setConfirmVipReplace(true)}
                        className="px-4 py-2.5 text-xs font-bold bg-[#E11D2E] text-white hover:bg-[#f02e3f] whitespace-nowrap disabled:opacity-60"
                      >
                        {vipReplaceBusy ? 'جاري التحديث…' : 'تحديث قاعدة البيانات ببيانات VIP GYM'}
                      </button>
                    )}

                    {confirmSeed ? (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            setConfirmSeed(false);
                            try {
                              const { createdCount } = await seedDefaultCmsToFirestore();
                              await loadAdminData();
                              notify(
                                createdCount > 0
                                  ? `تمت مزامنة ${createdCount} مستند ناقص في Firebase.`
                                  : 'كل البيانات الافتراضية موجودة بالفعل.'
                              );
                            } catch (err) {
                              notify(
                                err instanceof Error
                                  ? `تعذرت المزامنة: ${err.message.slice(0, 100)}`
                                  : 'تعذرت المزامنة. تحقق من صلاحياتك.'
                              );
                            }
                          }}
                          className="px-4 py-2.5 text-xs font-bold bg-[#F5B700] text-[#080808] whitespace-nowrap"
                        >
                          تأكيد المزامنة
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmSeed(false)}
                          className="px-3 py-2.5 text-xs border border-white/20 text-white whitespace-nowrap"
                        >
                          إلغاء
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!cmsLoadedFromDb) {
                            try {
                              const { createdCount } = await seedDefaultCmsToFirestore();
                              await loadAdminData();
                              notify(
                                createdCount > 0
                                  ? `تم إنشاء ${createdCount} مستند بنجاح في Firebase.`
                                  : 'قاعدة البيانات مهيأة بالفعل.'
                              );
                            } catch (err) {
                              notify(
                                err instanceof Error
                                  ? `تعذر التهيئة: ${err.message.slice(0, 100)}`
                                  : 'تعذر التهيئة. تحقق من صلاحياتك.'
                              );
                            }
                          } else {
                            setConfirmSeed(true);
                          }
                        }}
                        className="px-4 py-2.5 text-xs font-semibold border border-[#F5B700]/50 text-[#F5B700] hover:bg-[#F5B700] hover:text-[#080808] whitespace-nowrap shrink-0"
                      >
                        {cmsLoadedFromDb ? 'مزامنة البيانات الناقصة' : 'تهيئة قاعدة البيانات'}
                      </button>
                    )}
                    <a
                      href="https://console.firebase.google.com/project/cedar-yucca-p3bk6/firestore/databases/ai-studio-fitnessonegym-810ba5ae-f97e-42cb-887a-4e2e485bc2c7/data"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 text-xs font-semibold border border-white/20 text-white hover:border-[#F5B700] whitespace-nowrap"
                    >
                      فتح لوحة Firebase
                    </a>
                  </div>
                </div>

                {dbCounts && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-3 border-t border-white/10 text-xs">
                    <div className="p-2.5 bg-[#0D0D0D] border border-white/10">
                      <p className="text-[#9A9A9A]">الإعدادات</p>
                      <p className="font-semibold text-white mt-0.5">
                        {dbCounts.settingsExists ? 'جاهز (1)' : 'ناقص (0)'}
                      </p>
                    </div>
                    <div className="p-2.5 bg-[#0D0D0D] border border-white/10">
                      <p className="text-[#9A9A9A]">الاشتراكات</p>
                      <p className="font-semibold text-white mt-0.5">{dbCounts.plans}</p>
                    </div>
                    <div className="p-2.5 bg-[#0D0D0D] border border-white/10">
                      <p className="text-[#9A9A9A]">الخدمات</p>
                      <p className="font-semibold text-white mt-0.5">{dbCounts.services}</p>
                    </div>
                    <div className="p-2.5 bg-[#0D0D0D] border border-white/10">
                      <p className="text-[#9A9A9A]">صور المعرض</p>
                      <p className="font-semibold text-white mt-0.5">{dbCounts.gallery}</p>
                    </div>
                    <div className="p-2.5 bg-[#0D0D0D] border border-white/10">
                      <p className="text-[#9A9A9A]">المدربون / المشرفون</p>
                      <p className="font-semibold text-white mt-0.5">
                        {dbCounts.trainers} / {dbCounts.admins}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h2 className="font-display text-2xl font-bold text-white">آخر النشاطات</h2>
                <div className="bg-[#111111] border border-white/10 divide-y divide-white/10">
                  {logs.length === 0 ? (
                    <p className="p-5 text-sm text-[#9A9A9A]">لا يوجد نشاط مسجل بعد.</p>
                  ) : (
                    logs.slice(0, 6).map((l) => (
                      <div key={l.id} className="p-4 flex flex-wrap justify-between gap-2 text-xs">
                        <div>
                          <span className="text-[#F5B700] font-mono ml-2">{l.action}</span>
                          <span className="text-white">{l.summary}</span>
                        </div>
                        <span className="text-[#9A9A9A] font-mono" dir="ltr">
                          {l.actorEmail}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* INQUIRIES & MESSAGES */}
          {tab === 'inquiries' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-[#9A9A9A] absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="ابحث بالاسم أو الهاتف أو رقم الطلب…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pr-9 pl-3 py-2 text-sm bg-[#111111] border border-white/15 text-white focus:outline-none focus:border-[#E11D2E]"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 text-sm bg-[#111111] border border-white/15 text-white"
                  >
                    <option value="all">كل الحالات</option>
                    <option value="new">جديد</option>
                    <option value="pending">قيد المتابعة</option>
                    <option value="contacted">تم التواصل</option>
                    <option value="confirmed">مؤكد</option>
                    <option value="archived">مؤرشف</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => exportInquiriesToCsv(filteredInquiries)}
                  disabled={filteredInquiries.length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#E11D2E] text-white disabled:opacity-40"
                >
                  <Download className="w-4 h-4" />
                  <span>تصدير CSV</span>
                </button>
              </div>

              <div className="space-y-3">
                {filteredInquiries.length === 0 ? (
                  <p className="p-6 bg-[#111111] border border-white/10 text-sm text-[#9A9A9A]">
                    لا توجد طلبات اشتراك مطابقة للبحث الحالي.
                  </p>
                ) : (
                  filteredInquiries.map((inq) => (
                    <InquiryRow
                      key={inq.id}
                      inquiry={inq}
                      onUpdate={async (status, notes) => {
                        await updateInquiryAdmin(inq.id, status, notes);
                        await loadAdminData();
                        notify(`تم تحديث الطلب ${inq.refCode}`);
                      }}
                      onDelete={async () => {
                        await deleteInquiryAdmin(inq.id);
                        await loadAdminData();
                        notify(`تم حذف الطلب ${inq.refCode}`);
                      }}
                    />
                  ))
                )}
              </div>

              {/* Contact Messages */}
              <div className="pt-8 border-t border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold text-white">
                    رسائل التواصل ({messages.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => exportMessagesToCsv(messages)}
                    disabled={messages.length === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#E11D2E] text-white disabled:opacity-40"
                  >
                    <Download className="w-4 h-4" />
                    <span>تصدير الرسائل CSV</span>
                  </button>
                </div>
                {messages.length === 0 ? (
                  <p className="p-6 bg-[#111111] border border-white/10 text-sm text-[#9A9A9A]">
                    لا توجد رسائل تواصل بعد.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {messages.map((m) => (
                      <ContactMessageRow
                        key={m.id}
                        msg={m}
                        onUpdate={async (status, notes) => {
                          await updateContactMessageAdmin(m.id, status, notes);
                          await loadAdminData();
                          notify(`تم تحديث الرسالة ${m.refCode}`);
                        }}
                        onDelete={async () => {
                          await deleteContactMessageAdmin(m.id);
                          await loadAdminData();
                          notify(`تم حذف الرسالة ${m.refCode}`);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PLANS & PROMOS */}
          {tab === 'plans' && (
            <div>
              <PlansPanel plans={plans} onReload={loadAdminData} notify={notify} />
              <PromotionsPanel promotions={promotions} onReload={loadAdminData} notify={notify} />
            </div>
          )}

          {/* SERVICES */}
          {tab === 'services' && (
            <ServicesPanel services={services} onReload={loadAdminData} notify={notify} />
          )}

          {/* GALLERY */}
          {tab === 'gallery' && (
            <GalleryPanel gallery={gallery} onReload={loadAdminData} notify={notify} />
          )}

          {/* TRAINERS */}
          {tab === 'trainers' && (
            <TrainersPanel trainers={trainers} onReload={loadAdminData} notify={notify} />
          )}

          {/* SETTINGS, BILINGUAL CONTENT & SEO */}
          {tab === 'settings' && (
            <div className="max-w-4xl space-y-6">
              <div className="p-6 bg-[#111111] border border-white/10 space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">
                  بيانات النادي، العنوان، الساعات، وواتساب
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">رقم الهاتف</label>
                    <input
                      dir="ltr"
                      className={inputCls}
                      value={draftSettings.phone}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, phone: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">
                      رقم واتساب (أرقام دولية مثل 97477662248)
                    </label>
                    <input
                      dir="ltr"
                      className={inputCls}
                      value={draftSettings.whatsappNumber}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })
                      }
                    />
                  </div>
                  <label className="md:col-span-2 inline-flex items-center gap-2 text-xs text-[#D8D8D8]">
                    <input
                      type="checkbox"
                      checked={draftSettings.whatsappEnabled}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, whatsappEnabled: e.target.checked })
                      }
                      className="accent-[#E11D2E]"
                    />
                    <span>تفعيل أزرار واتساب في الموقع العام</span>
                  </label>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">رابط إنستغرام</label>
                    <input
                      dir="ltr"
                      className={inputCls}
                      value={draftSettings.instagramUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, instagramUrl: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">رابط خرائط جوجل</label>
                    <input
                      dir="ltr"
                      className={inputCls}
                      value={draftSettings.googleMapsUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, googleMapsUrl: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">العنوان (عربي)</label>
                    <input
                      dir="rtl"
                      className={inputCls}
                      value={draftSettings.addressAr}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, addressAr: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">العنوان (إنجليزي)</label>
                    <input
                      dir="ltr"
                      className={inputCls}
                      value={draftSettings.addressEn}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, addressEn: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">ساعات العمل (عربي)</label>
                    <input
                      dir="rtl"
                      className={inputCls}
                      value={draftSettings.openingHoursAr}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, openingHoursAr: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">ساعات العمل (إنجليزي)</label>
                    <input
                      dir="ltr"
                      className={inputCls}
                      value={draftSettings.openingHoursEn}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, openingHoursEn: e.target.value })
                      }
                    />
                  </div>
                  <label className="md:col-span-2 inline-flex items-center gap-2 text-xs text-[#D8D8D8]">
                    <input
                      type="checkbox"
                      checked={draftSettings.hoursConfirmed}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, hoursConfirmed: e.target.checked })
                      }
                      className="accent-[#E11D2E]"
                    />
                    <span>تأكيد ساعات العمل رسمياً من الإدارة</span>
                  </label>
                </div>
              </div>

              <div className="p-6 bg-[#111111] border border-white/10 space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">
                  نصوص الصفحة الرئيسية ومحركات البحث (SEO)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">العنوان الرئيسي (عربي)</label>
                    <input
                      dir="rtl"
                      className={inputCls}
                      value={draftSettings.heroHeadlineAr}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, heroHeadlineAr: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">العنوان الرئيسي (إنجليزي)</label>
                    <input
                      dir="ltr"
                      className={inputCls}
                      value={draftSettings.heroHeadlineEn}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, heroHeadlineEn: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">النص الفرعي (عربي)</label>
                    <textarea
                      dir="rtl"
                      rows={2}
                      className={inputCls}
                      value={draftSettings.heroSubtitleAr}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, heroSubtitleAr: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">النص الفرعي (إنجليزي)</label>
                    <textarea
                      dir="ltr"
                      rows={2}
                      className={inputCls}
                      value={draftSettings.heroSubtitleEn}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, heroSubtitleEn: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">عنوان SEO (عربي)</label>
                    <input
                      dir="rtl"
                      className={inputCls}
                      value={draftSettings.seoTitleAr}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, seoTitleAr: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">عنوان SEO (إنجليزي)</label>
                    <input
                      dir="ltr"
                      className={inputCls}
                      value={draftSettings.seoTitleEn}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, seoTitleEn: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">وصف SEO (عربي)</label>
                    <textarea
                      dir="rtl"
                      rows={2}
                      className={inputCls}
                      value={draftSettings.seoDescAr}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, seoDescAr: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9A9A9A] mb-1">وصف SEO (إنجليزي)</label>
                    <textarea
                      dir="ltr"
                      rows={2}
                      className={inputCls}
                      value={draftSettings.seoDescEn}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, seoDescEn: e.target.value })
                      }
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await saveWebsiteSettings(draftSettings);
                      await loadAdminData();
                      notify('تم حفظ كل الإعدادات والنصوص في Firebase.');
                    } catch {
                      notify('تعذر حفظ الإعدادات.');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold bg-[#E11D2E] text-white hover:bg-[#f02e3f]"
                >
                  <Save className="w-4 h-4" />
                  <span>حفظ كل الإعدادات</span>
                </button>
              </div>
            </div>
          )}

          {/* ACCOUNT (EMAIL & PASSWORD) */}
          {tab === 'account' && (
            <AdminAccountPanel currentEmail={user.email || ''} notify={notify} />
          )}

          {/* STAFF & ADMINS (RBAC) */}
          {tab === 'admins' && (
            <AdminStaffPanel
              currentUid={user.uid}
              admins={admins}
              isSuperAdmin={isSuperAdmin}
              onReload={loadAdminData}
              notify={notify}
            />
          )}

          {/* ACTIVITY LOG */}
          {tab === 'logs' && (
            <div className="space-y-4">
              <h2 className="font-display text-3xl font-bold text-white">
                سجل النشاط (غير قابل للتعديل)
              </h2>
              <div className="bg-[#111111] border border-white/10 divide-y divide-white/10">
                {logs.length === 0 ? (
                  <p className="p-6 text-sm text-[#9A9A9A]">لا توجد سجلات نشاط بعد.</p>
                ) : (
                  logs.map((l) => (
                    <div
                      key={l.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="text-white">
                          <span className="font-mono text-[#F5B700] ml-2">[{l.action}]</span>
                          <span>{l.summary}</span>
                        </p>
                        <p className="text-[#9A9A9A] font-mono" dir="ltr">
                          {l.targetType} / {l.targetId}
                        </p>
                      </div>
                      <span className="text-[#9A9A9A] font-mono" dir="ltr">
                        {l.actorEmail}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function InquiryRow({
  inquiry,
  onUpdate,
  onDelete,
}: {
  inquiry: InquiryDoc;
  onUpdate: (status: InquiryDoc['status'], notes: string) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [status, setStatus] = useState<InquiryDoc['status']>(inquiry.status);
  const [notes, setNotes] = useState(inquiry.internalNotes);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="p-5 bg-[#111111] border border-white/10 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[#F5B700] font-semibold" dir="ltr">
            {inquiry.refCode}
          </span>
          <span className="text-[#9A9A9A]">·</span>
          <span className="text-[#D8D8D8]">{inquiry.planName}</span>
          <span className="text-[#9A9A9A]">·</span>
          <span className="text-[#9A9A9A] uppercase">{inquiry.preferredLang}</span>
        </div>
        <span className="font-mono text-[#D8D8D8]" dir="ltr">
          {inquiry.phone}
        </span>
      </div>

      <div>
        <p className="font-bold text-white">{inquiry.fullName}</p>
        {inquiry.email && (
          <p className="text-xs text-[#9A9A9A]" dir="ltr">
            {inquiry.email}
          </p>
        )}
        {inquiry.message && <p className="text-sm text-[#D8D8D8] mt-1">{inquiry.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 pt-2 border-t border-white/10 items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as InquiryDoc['status'])}
          className="md:col-span-2 px-2.5 py-2 text-xs bg-[#080808] border border-white/20 text-white"
        >
          <option value="new">جديد</option>
          <option value="pending">قيد المتابعة</option>
          <option value="contacted">تم التواصل</option>
          <option value="confirmed">مؤكد</option>
          <option value="archived">مؤرشف</option>
        </select>
        <input
          type="text"
          placeholder="ملاحظات داخلية للإدارة…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="md:col-span-7 px-3 py-2 text-xs bg-[#080808] border border-white/15 text-white"
        />
        <div className="md:col-span-3 flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onUpdate(status, notes);
              } finally {
                setBusy(false);
              }
            }}
            className="flex-1 py-2 text-xs font-bold bg-[#E11D2E] text-white"
          >
            {busy ? '…' : 'حفظ'}
          </button>
          {confirmDelete ? (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setConfirmDelete(false);
                try {
                  await onDelete();
                } finally {
                  setBusy(false);
                }
              }}
              className="px-3 py-2 text-xs font-semibold bg-red-600 text-white whitespace-nowrap"
            >
              تأكيد
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center justify-center px-3 py-2 text-xs text-red-400 border border-red-500/30 hover:bg-red-950/50"
              aria-label="حذف الطلب"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ContactMessageRow({
  msg,
  onUpdate,
  onDelete,
}: {
  msg: ContactMessageDoc;
  onUpdate: (status: ContactMessageDoc['status'], notes: string) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [status, setStatus] = useState<ContactMessageDoc['status']>(msg.status);
  const [notes, setNotes] = useState(msg.internalNotes);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="p-5 bg-[#111111] border border-white/10 space-y-3">
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[#F5B700] font-semibold" dir="ltr">
            {msg.refCode}
          </span>
          <span className="text-[#9A9A9A]">·</span>
          <span className="text-[#D8D8D8]">{msg.topic}</span>
          <span className="text-[#9A9A9A]">·</span>
          <span className="text-[#9A9A9A] uppercase">{msg.preferredLang}</span>
        </div>
        <span className="font-mono text-[#D8D8D8]" dir="ltr">
          {msg.phone}
        </span>
      </div>

      <div>
        <p className="font-bold text-white">{msg.fullName}</p>
        {msg.email && (
          <p className="text-xs text-[#9A9A9A]" dir="ltr">
            {msg.email}
          </p>
        )}
        <p className="text-sm text-[#D8D8D8] mt-1">{msg.message}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 pt-2 border-t border-white/10 items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ContactMessageDoc['status'])}
          className="md:col-span-2 px-2.5 py-2 text-xs bg-[#080808] border border-white/20 text-white"
        >
          <option value="new">جديد</option>
          <option value="pending">قيد المتابعة</option>
          <option value="resolved">تم الرد</option>
          <option value="archived">مؤرشف</option>
        </select>
        <input
          type="text"
          placeholder="ملاحظات داخلية للإدارة…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="md:col-span-7 px-3 py-2 text-xs bg-[#080808] border border-white/15 text-white"
        />
        <div className="md:col-span-3 flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onUpdate(status, notes);
              } finally {
                setBusy(false);
              }
            }}
            className="flex-1 py-2 text-xs font-bold bg-[#E11D2E] text-white"
          >
            {busy ? '…' : 'حفظ'}
          </button>
          {confirmDelete ? (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setConfirmDelete(false);
                try {
                  await onDelete();
                } finally {
                  setBusy(false);
                }
              }}
              className="px-3 py-2 text-xs font-semibold bg-red-600 text-white whitespace-nowrap"
            >
              تأكيد
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center justify-center px-3 py-2 text-xs text-red-400 border border-red-500/30 hover:bg-red-950/50"
              aria-label="حذف الرسالة"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
