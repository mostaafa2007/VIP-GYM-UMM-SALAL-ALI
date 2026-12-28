import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Loader2, MessageCircle, Phone } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useApp } from '../context/AppContext';
import { buildWhatsAppHref } from '../data/defaults';
import { submitMembershipInquiry } from '../lib/firestoreService';

export function MembershipsView() {
  const { lang, plans, settings } = useApp();
  const activePlans = plans.filter((p) => p.isActive);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredLang, setPreferredLang] = useState<'ar' | 'en'>(lang);
  const [planId, setPlanId] = useState<string>(activePlans[0]?.id || '');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);
  const [lastSubmitKey, setLastSubmitKey] = useState<string>('');

  const waHref = settings.whatsappEnabled
    ? buildWhatsAppHref(settings.whatsappNumber, lang)
    : null;

  const selectPlanForInquiry = (id: string) => {
    setPlanId(id);
    document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      next.fullName =
        lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.';
    }
    if (!/^[+\d\s()-]{7,24}$/.test(phone.trim())) {
      next.phone =
        lang === 'ar'
          ? 'يرجى إدخال رقم هاتف صحيح.'
          : 'Please enter a valid phone number.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email =
        lang === 'ar'
          ? 'صيغة البريد الإلكتروني غير صحيحة.'
          : 'Please enter a valid email address.';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    const dedupeKey = `${fullName.trim().toLowerCase()}|${phone.trim()}|${planId}`;
    if (dedupeKey === lastSubmitKey) {
      setSubmitError(
        lang === 'ar'
          ? 'تم إرسال هذا الطلب للتو. يرجى الانتظار أو تحديث البيانات لطلب جديد.'
          : 'This exact inquiry was just submitted. Please avoid duplicate submissions.'
      );
      return;
    }

    const chosenPlan = activePlans.find((p) => p.id === planId);
    const planName = chosenPlan
      ? `${chosenPlan.nameEn} / ${chosenPlan.nameAr}`
      : lang === 'ar'
        ? 'استفسار عام'
        : 'General Inquiry';

    setSubmitting(true);
    try {
      const result = await submitMembershipInquiry({
        fullName,
        phone,
        email,
        preferredLang,
        planId: planId || 'general',
        planName,
        message,
      });
      setLastSubmitKey(dedupeKey);
      setSuccessRef(result.refCode);
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setSubmitError(
        lang === 'ar'
          ? 'تعذر حفظ الطلب حالياً. يرجى المحاولة مرة أخرى أو الاتصال بالفرع مباشرة.'
          : 'Could not save your inquiry right now. Please try again or call the branch directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#070708]">
      <PageHeader
        pageLabelAr="الاشتراكات"
        pageLabelEn="Memberships"
        headlineAr="خطط"
        headlineEn="MEMBERSHIP"
        highlightAr="الاشتراك."
        highlightEn="PLANS."
        subtitleAr="لا يتم نشر أي أسعار مفترضة — يتم تحديد الأسعار واعتمادها مباشرة من الإدارة عبر لوحة التحكم. أرسل استفسارك الآن وسنتواصل معك."
        subtitleEn="No assumed or invented prices — plans are editable directly from the Admin Dashboard. Submit an inquiry below and our team will reply."
      />

      {/* Membership Plans */}
      <section className="relative py-16 lg:py-24 border-b border-white/[0.07] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 vip-red-ambient vip-ambient-drift opacity-35"
        />
        <StaggerGrid className="relative max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch" stagger={0.09}>
          {activePlans.map((plan) => {
            const hasPrice = Boolean(plan.price && plan.price.trim());
            const hasPromo = Boolean(plan.promoPrice && plan.promoPrice.trim());
            const benefits = lang === 'ar' ? plan.benefitsAr : plan.benefitsEn;
            return (
              <StaggerItem key={plan.id} className="h-full">
                <article
                  className={`rounded-2xl p-7 sm:p-8 border flex flex-col justify-between h-full shadow-2xl transition-all hover:-translate-y-1.5 ${
                    plan.isFeatured
                      ? 'bg-gradient-to-b from-[#1a0d10] via-[#121216] to-[#0f0f13] border-[#E11D2E]/60 shadow-[#E11D2E]/15'
                      : 'vip-card hover:border-white/20'
                  }`}
                >
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#F5B700] font-semibold">
                        {lang === 'ar' ? plan.durationAr : plan.durationEn}
                      </span>
                      {plan.isFeatured && (
                        <span className="text-[#E11D2E] font-bold">
                          {lang === 'ar' ? 'الأكثر طلباً' : 'Featured'}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-3xl font-extrabold text-white">
                      {lang === 'ar' ? plan.nameAr : plan.nameEn}
                    </h2>
                    <p className="text-sm text-[#CFCFCF] leading-relaxed">
                      {lang === 'ar' ? plan.descriptionAr : plan.descriptionEn}
                    </p>
                  </div>

                  <div className="py-5 border-y border-white/[0.08]">
                    {hasPrice ? (
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <span className="font-display text-5xl font-extrabold text-white tabular-nums ltr-inline">
                          {hasPromo ? plan.promoPrice : plan.price}
                        </span>
                        <span className="text-sm font-mono text-[#F5B700]">
                          {plan.currency}
                        </span>
                        {hasPromo && (
                          <span className="text-sm text-[#9A9A9A] line-through tabular-nums ltr-inline">
                            {plan.price}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p className="font-display text-2xl sm:text-3xl font-bold text-[#F5B700]">
                          {lang === 'ar' ? 'السعر عند الاستفسار' : 'Price Upon Inquiry'}
                        </p>
                        <p className="text-xs text-[#9A9A9A]">
                          {lang === 'ar'
                            ? 'بانتظار تأكيد الأسعار من الإدارة'
                            : 'Pending official pricing confirmation'}
                        </p>
                      </div>
                    )}
                  </div>

                  <ul className="space-y-3">
                    {benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-[#D8D8D8]">
                        <Check className="w-4 h-4 text-[#E11D2E] mt-0.5 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => selectPlanForInquiry(plan.id)}
                    className={`w-full rounded-xl py-3.5 text-sm font-bold transition-all min-h-[46px] cursor-pointer ${
                      plan.isFeatured
                        ? 'vip-btn-primary'
                        : 'border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700]'
                    }`}
                  >
                    {lang === 'ar' ? 'اشترك الآن / أرسل استفسار' : 'Join Now / Inquire'}
                  </button>
                </div>
              </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* REAL FIRESTORE MEMBERSHIP INQUIRY FORM */}
      <section id="inquiry-form" className="py-16 lg:py-24 bg-[#0B0B0F]">
        <Reveal className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="rounded-2xl vip-card p-6 sm:p-10 space-y-8 shadow-2xl">
            <div className="space-y-2">
              <p className="text-xs text-[#F5B700] font-semibold">
                {lang === 'ar' ? 'نظام استفسار الاشتراكات' : 'Membership Inquiry System'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                {lang === 'ar' ? 'أرسل طلب اشتراكك الآن' : 'SUBMIT AN INQUIRY'}
              </h2>
              <p className="text-sm text-[#CFCFCF]">
                {lang === 'ar'
                  ? 'يتم حفظ طلبك مباشرة في قاعدة البيانات وتوليد رقم مرجعي ليظهر فوراً في لوحة الإدارة.'
                  : 'Your inquiry is saved directly in the database with a unique reference number for immediate admin review.'}
              </p>
            </div>

            {successRef ? (
              <div className="rounded-2xl p-6 sm:p-8 bg-[#121216] border border-[#E11D2E]/60 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#F5B700] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-bold text-white">
                      {lang === 'ar'
                        ? 'تم استلام طلبك وحفظه بنجاح'
                        : 'Inquiry Saved Successfully'}
                    </h3>
                    <p className="text-sm text-[#D8D8D8]">
                      {lang === 'ar' ? 'الرقم المرجعي الخاص بطلبك:' : 'Your inquiry reference code:'}{' '}
                      <span className="font-mono font-bold text-[#F5B700] ltr-inline">
                        {successRef}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSuccessRef(null)}
                  className="rounded-xl px-5 py-2.5 text-sm font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'إرسال استفسار آخر' : 'Submit Another Inquiry'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl p-4 bg-red-950/50 border border-red-500/60 text-sm text-red-200"
                  >
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="inq-name" className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border text-white focus:outline-none focus:border-[#E11D2E] transition-colors ${
                        errors.fullName ? 'border-red-500' : 'border-white/12'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-400">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inq-phone" className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'رقم الهاتف *' : 'Phone Number *'}
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+974 XXXX XXXX"
                      className={`w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border text-white font-mono focus:outline-none focus:border-[#E11D2E] transition-colors ${
                        errors.phone ? 'border-red-500' : 'border-white/12'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-400">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="inq-email" className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border text-white focus:outline-none focus:border-[#E11D2E] transition-colors ${
                        errors.email ? 'border-red-500' : 'border-white/12'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-xs text-red-400">{errors.email}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inq-lang" className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'لغة التواصل المفضلة' : 'Preferred Language'}
                    </label>
                    <select
                      id="inq-lang"
                      value={preferredLang}
                      onChange={(e) => setPreferredLang(e.target.value as 'ar' | 'en')}
                      className="w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border border-white/12 text-white focus:outline-none focus:border-[#E11D2E] transition-colors"
                    >
                      <option value="ar">العربية</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inq-plan" className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'خطة الاشتراك' : 'Membership Plan'}
                    </label>
                    <select
                      id="inq-plan"
                      value={planId}
                      onChange={(e) => setPlanId(e.target.value)}
                      className="w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border border-white/12 text-white focus:outline-none focus:border-[#E11D2E] transition-colors"
                    >
                      {activePlans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {lang === 'ar' ? p.nameAr : p.nameEn}
                        </option>
                      ))}
                      <option value="general">
                        {lang === 'ar' ? 'استفسار عام' : 'General Inquiry'}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="inq-msg" className="block text-xs font-semibold text-[#D8D8D8]">
                    {lang === 'ar' ? 'رسالتك' : 'Message'}
                  </label>
                  <textarea
                    id="inq-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'أخبرنا بأهدافك الرياضية أو وقت الزيارة المفضل...'
                        : 'Tell us your goals or preferred visit time...'
                    }
                    className="w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border border-white/12 text-white focus:outline-none focus:border-[#E11D2E] transition-colors"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl vip-btn-primary px-8 py-3.5 text-sm font-bold disabled:opacity-60 min-h-[48px] cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                      {submitting
                        ? lang === 'ar'
                          ? 'جارٍ الحفظ...'
                          : 'Submitting...'
                        : lang === 'ar'
                          ? 'إرسال طلب الاشتراك'
                          : 'Submit Inquiry'}
                    </span>
                  </button>
                  <a
                    href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors min-h-[48px]"
                  >
                    <Phone className="w-4 h-4" />
                    <span className="ltr-inline tabular-nums">{settings.phone}</span>
                  </a>
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors min-h-[48px]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                    </a>
                  )}
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
