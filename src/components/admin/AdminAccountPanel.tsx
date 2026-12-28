import { useState, type FormEvent } from 'react';
import { KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { changeAdminEmail, changeAdminPassword } from '../../lib/firebase';

const inputCls =
  'w-full px-3 py-2.5 text-sm bg-[#080808] border border-white/15 text-white focus:outline-none focus:border-[#E11D2E]';

function mapAuthErrorAr(err: unknown): string {
  const msg = err instanceof Error ? err.message : '';
  if (msg.includes('wrong-password') || msg.includes('invalid-credential')) {
    return 'كلمة المرور الحالية غير صحيحة.';
  }
  if (msg.includes('weak-password')) {
    return 'كلمة المرور الجديدة ضعيفة. يجب أن لا تقل عن 8 أحرف.';
  }
  if (msg.includes('email-already-in-use')) {
    return 'هذا البريد الإلكتروني مستخدم بالفعل لحساب آخر.';
  }
  if (msg.includes('invalid-email')) {
    return 'صيغة البريد الإلكتروني غير صحيحة.';
  }
  if (msg.includes('too-many-requests')) {
    return 'تم حظر المحاولات مؤقتاً لكثرة الطلبات. يرجى الانتظار والمحاولة لاحقاً.';
  }
  if (msg.includes('requires-recent-login')) {
    return 'يرجى تسجيل الخروج ثم الدخول مجدداً ثم إعادة المحاولة.';
  }
  return msg || 'تعذر تنفيذ التحديث. يرجى المحاولة مرة أخرى.';
}

export function AdminAccountPanel({
  currentEmail,
  notify,
}: {
  currentEmail: string;
  notify: (msg: string) => void;
}) {
  // Change Password
  const [curPassForPwd, setCurPassForPwd] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);

  // Change Email
  const [curPassForEmail, setCurPassForEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (!curPassForPwd) {
      notify('أدخل كلمة المرور الحالية أولاً.');
      return;
    }
    if (newPassword.length < 8) {
      notify('كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('كلمة المرور الجديدة غير متطابقة مع التأكيد.');
      return;
    }
    setPwdBusy(true);
    try {
      await changeAdminPassword(curPassForPwd, newPassword);
      setCurPassForPwd('');
      setNewPassword('');
      setConfirmPassword('');
      notify('تم تغيير كلمة المرور بنجاح داخل Firebase.');
    } catch (err) {
      notify(mapAuthErrorAr(err));
    } finally {
      setPwdBusy(false);
    }
  };

  const handleEmailChange = async (e: FormEvent) => {
    e.preventDefault();
    if (!curPassForEmail) {
      notify('أدخل كلمة المرور الحالية لتأكيد تغيير البريد الإلكتروني.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      notify('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    setEmailBusy(true);
    try {
      await changeAdminEmail(curPassForEmail, newEmail);
      setCurPassForEmail('');
      setNewEmail('');
      notify('تم إرسال رابط تأكيد للبريد الجديد. سيتم تحديث الدخول بعد الضغط على الرابط.');
    } catch (err) {
      notify(mapAuthErrorAr(err));
    } finally {
      setEmailBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="p-5 bg-[#111111] border border-white/10 flex items-center gap-3">
        <ShieldCheck className="w-5 h-5 text-[#F5B700] shrink-0" />
        <div className="space-y-0.5 text-sm">
          <p className="text-white font-bold">الحساب الحالي</p>
          <p className="text-[#F5B700] font-mono text-xs" dir="ltr">
            {currentEmail}
          </p>
        </div>
      </div>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordChange}
        className="p-6 bg-[#111111] border border-white/10 space-y-4"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#E11D2E]" />
          <h2 className="font-display text-2xl font-bold text-white">تغيير كلمة المرور</h2>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-[#9A9A9A] mb-1">كلمة المرور الحالية</label>
            <input
              type="password"
              dir="ltr"
              required
              autoComplete="current-password"
              className={inputCls}
              value={curPassForPwd}
              onChange={(e) => setCurPassForPwd(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">كلمة المرور الجديدة</label>
              <input
                type="password"
                dir="ltr"
                required
                minLength={8}
                autoComplete="new-password"
                className={inputCls}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-[#9A9A9A] mb-1">تأكيد كلمة المرور الجديدة</label>
              <input
                type="password"
                dir="ltr"
                required
                minLength={8}
                autoComplete="new-password"
                className={inputCls}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
        </div>
        <button
          type="submit"
          disabled={pwdBusy}
          className="px-6 py-2.5 text-sm font-bold bg-[#E11D2E] text-white hover:bg-[#f02e3f] disabled:opacity-50"
        >
          {pwdBusy ? 'جاري التحديث…' : 'حفظ كلمة المرور الجديدة'}
        </button>
      </form>

      {/* Change Email */}
      <form
        onSubmit={handleEmailChange}
        className="p-6 bg-[#111111] border border-white/10 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-[#E11D2E]" />
          <h2 className="font-display text-2xl font-bold text-white">تغيير البريد الإلكتروني</h2>
        </div>
        <p className="text-xs text-[#9A9A9A] leading-relaxed">
          ملاحظة أمنية مهمة: عند تغيير بريد المالك الأساسي، يُرجى إضافة معرّف المستخدم (UID) الخاص بك
          في تبويب «المشرفين والصلاحيات» أولاً أو تحديث الإيميل في قواعد Firebase حتى لا تفقد صلاحية
          الدخول.
        </p>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-[#9A9A9A] mb-1">البريد الإلكتروني الجديد</label>
            <input
              type="email"
              dir="ltr"
              required
              autoComplete="email"
              placeholder="name@example.com"
              className={inputCls}
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-[#9A9A9A] mb-1">
              كلمة المرور الحالية (للتأكيد)
            </label>
            <input
              type="password"
              dir="ltr"
              required
              autoComplete="current-password"
              className={inputCls}
              value={curPassForEmail}
              onChange={(e) => setCurPassForEmail(e.target.value)}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={emailBusy}
          className="px-6 py-2.5 text-sm font-bold bg-[#E11D2E] text-white hover:bg-[#f02e3f] disabled:opacity-50"
        >
          {emailBusy ? 'جاري الإرسال…' : 'إرسال رابط تغيير البريد'}
        </button>
      </form>
    </div>
  );
}
