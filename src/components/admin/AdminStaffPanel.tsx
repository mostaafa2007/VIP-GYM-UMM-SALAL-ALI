import { useState } from 'react';
import { Copy, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import type { AdminRoleDoc } from '../../data/defaults';
import { deleteAdminRole, saveAdminRole } from '../../lib/firestoreService';

const inputCls =
  'w-full px-3 py-2 text-sm bg-[#080808] border border-white/15 text-white focus:outline-none focus:border-[#E11D2E]';

export function AdminStaffPanel({
  currentUid,
  admins,
  isSuperAdmin,
  onReload,
  notify,
}: {
  currentUid: string;
  admins: AdminRoleDoc[];
  isSuperAdmin: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminRoleDoc['role']>('admin');
  const [busy, setBusy] = useState(false);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);

  const handleSave = async () => {
    const cleanUid = uid.trim();
    const cleanEmail = email.trim();
    if (!/^[a-zA-Z0-9_-]{6,128}$/.test(cleanUid)) {
      notify('أدخل معرّف مستخدم Firebase (UID) صحيح.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      notify('أدخل بريداً إلكترونياً صحيحاً.');
      return;
    }
    setBusy(true);
    try {
      await saveAdminRole(cleanUid, cleanEmail, role);
      setUid('');
      setEmail('');
      setRole('admin');
      await onReload();
      notify('تم حفظ صلاحية المشرف في Firebase.');
    } catch {
      notify('تعذر حفظ الصلاحية. فقط المالك الأساسي يمكنه تعديل المشرفين.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(currentUid);
      notify('تم نسخ معرّف UID الخاص بك.');
    } catch {
      notify('تعذر النسخ التلقائي.');
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="p-6 bg-[#111111] border border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#F5B700]">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="font-display text-2xl font-bold text-white">المالك الأساسي للوحة</h2>
          </div>
          <span className="text-xs font-mono text-[#F5B700]" dir="ltr">
            {BOOTSTRAPPED_ADMIN_EMAIL}
          </span>
        </div>
        <p className="text-xs text-[#D8D8D8] leading-relaxed">
          هذا الحساب مسجل في قواعد الأمان كمالك أساسي للوحة التحكم. لإضافة مشرف آخر، أنشئ حسابه
          في Firebase ثم أضف معرّف المستخدم (UID) الخاص به بالأسفل.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[#9A9A9A]">معرّفك (UID):</span>
          <code
            dir="ltr"
            className="px-2 py-1 bg-[#080808] border border-white/10 text-white font-mono"
          >
            {currentUid}
          </code>
          <button
            type="button"
            onClick={handleCopyUid}
            className="inline-flex items-center gap-1 px-2.5 py-1 border border-white/20 text-white hover:border-[#F5B700]"
          >
            <Copy className="w-3 h-3" />
            <span>نسخ</span>
          </button>
        </div>
      </div>

      {isSuperAdmin && (
        <div className="p-6 bg-[#141414] border border-[#E11D2E]/40 space-y-4">
          <h3 className="font-display text-xl font-bold text-white">
            إضافة أو تعديل صلاحية مشرف
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              dir="ltr"
              placeholder="Firebase Auth UID"
              className={inputCls}
              value={uid}
              onChange={(e) => setUid(e.target.value)}
            />
            <input
              type="email"
              dir="ltr"
              placeholder="البريد الإلكتروني"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <select
              className={inputCls}
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRoleDoc['role'])}
            >
              <option value="admin">مشرف (admin)</option>
              <option value="editor">محرر (editor)</option>
              <option value="super_admin">مالك (super_admin)</option>
            </select>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#E11D2E] text-white hover:bg-[#f02e3f] disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{busy ? 'جاري الحفظ…' : 'حفظ الصلاحية'}</span>
          </button>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="font-display text-2xl font-bold text-white">
          المشرفون المسجلون ({admins.length})
        </h3>
        <div className="bg-[#111111] border border-white/10 divide-y divide-white/10">
          {admins.length === 0 ? (
            <p className="p-5 text-sm text-[#9A9A9A]">
              لا يوجد مشرفون إضافيون حالياً — الدخول محصور بالمالك الأساسي فقط.
            </p>
          ) : (
            admins.map((a) => (
              <div
                key={a.uid}
                className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-white font-semibold truncate" dir="ltr">
                    {a.email}
                  </p>
                  <p className="text-[#9A9A9A] font-mono truncate" dir="ltr">
                    {a.uid} · <span className="text-[#F5B700]">{a.role}</span>
                  </p>
                </div>
                {isSuperAdmin && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUid(a.uid);
                        setEmail(a.email);
                        setRole(a.role);
                      }}
                      className="px-3 py-1.5 border border-white/20 text-white hover:border-[#E11D2E]"
                    >
                      تعديل
                    </button>
                    {confirmDeleteUid === a.uid ? (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            setConfirmDeleteUid(null);
                            try {
                              await deleteAdminRole(a.uid);
                              await onReload();
                              notify(`تم إلغاء صلاحية ${a.email}`);
                            } catch {
                              notify('تعذر حذف الصلاحية.');
                            }
                          }}
                          className="px-3 py-1.5 font-semibold bg-red-600 text-white"
                        >
                          تأكيد
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteUid(null)}
                          className="px-2.5 py-1.5 border border-white/20 text-[#D8D8D8]"
                        >
                          إلغاء
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteUid(a.uid)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-red-400 border border-red-500/30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
