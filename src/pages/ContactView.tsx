import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Instagram,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/MotionPrimitives';
import { useApp } from '../context/AppContext';
import { GOOGLE_MAPS_EMBED_URL, buildWhatsAppHref } from '../data/defaults';
import { submitContactMessage } from '../lib/firestoreService';

export function ContactView() {
  const { lang, settings } = useApp();
  const waHref = settings.whatsappEnabled
    ? buildWhatsAppHref(settings.whatsappNumber, lang)
    : null;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [refCode, setRefCode] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      next.fullName = lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your name.';
    }
    if (!/^[+\d\s()-]{7,24}$/.test(phone.trim())) {
      next.phone = lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Enter a valid phone number.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = lang === 'ar' ? 'البريد الإلكتروني غير صحيح.' : 'Enter a valid email address.';
    }
    if (message.trim().length < 5) {
      next.message =
        lang === 'ar'
          ? 'يرجى كتابة رسالة واضحة (5 أحرف على الأقل).'
          : 'Please write a short message (at least 5 characters).';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const res = await submitContactMessage({
        fullName,
        phone,
        email,
        topic,
        preferredLang: lang,
        message,
      });
      setRefCode(res.refCode);
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setSubmitError(
        lang === 'ar'
          ? 'تعذر إرسال الرسالة الآن. يرجى المحاولة مجدداً أو الاتصال بنا مباشرة.'
          : 'Could not send message right now. Please try again or call us directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#070708]">
      <PageHeader
        pageLabelAr="تواصل معنا"
        pageLabelEn="Contact"
        headlineAr="زيارة فرع"
        headlineEn="VISIT"
        highlightAr="أم صلال علي."
        highlightEn="UMM SALAL ALI."
        subtitleAr="VIP GYM UMM SALAL ALI — مبنى رقم 87، شارع 870، المنطقة 71، أم صلال علي، قطر (مقابل الميرة هايبرماركت، الطابق الثاني)."
        subtitleEn="VIP GYM UMM SALAL ALI — Building 87, Street 870, Zone 71, Umm Salal Ali, Qatar (Opp. Al Meera Hypermarket, 2nd Floor)."
      />

      <section className="relative py-16 lg:py-24 border-b border-white/[0.07] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 vip-red-ambient vip-ambient-drift opacity-30"
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Info */}
          <Reveal direction="up" className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl vip-card p-6 flex items-start gap-4 shadow-xl">
              <div className="w-11 h-11 rounded-xl bg-[#E11D2E]/10 border border-[#E11D2E]/25 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#E11D2E]" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-white">
                  {lang === 'ar' ? 'العنوان' : 'Address'}
                </h2>
                <p className="text-sm text-[#D8D8D8] leading-relaxed">
                  {lang === 'ar' ? settings.addressAr : settings.addressEn}
                </p>
              </div>
            </div>

            <div className="rounded-2xl vip-card p-6 flex items-start gap-4 shadow-xl">
              <div className="w-11 h-11 rounded-xl bg-[#E11D2E]/10 border border-[#E11D2E]/25 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-[#E11D2E]" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-white">
                  {lang === 'ar' ? 'الهاتف' : 'Phone'}
                </h2>
                <a
                  href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                  className="ltr-inline font-mono text-base text-white hover:text-[#F5B700] tabular-nums transition-colors"
                >
                  {settings.phone}
                </a>
              </div>
            </div>

            <div className="rounded-2xl vip-card p-6 flex items-start gap-4 shadow-xl">
              <div className="w-11 h-11 rounded-xl bg-[#F5B700]/10 border border-[#F5B700]/25 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-[#F5B700]" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-white">
                  {lang === 'ar' ? 'ساعات العمل' : 'Opening Hours'}
                </h2>
                <p className="font-semibold text-[#F5B700]">
                  {lang === 'ar' ? settings.openingHoursAr : settings.openingHoursEn}
                </p>
                {!settings.hoursConfirmed && (
                  <p className="text-xs text-[#9A9A9A]">
                    {lang === 'ar' ? settings.hoursNoteAr : settings.hoursNoteEn}
                  </p>
                )}
              </div>
            </div>

            {settings.instagramUrl && (
              <div className="rounded-2xl vip-card p-6 flex items-start gap-4 shadow-xl">
                <div className="w-11 h-11 rounded-xl bg-[#E11D2E]/10 border border-[#E11D2E]/25 flex items-center justify-center shrink-0">
                  <Instagram className="w-5 h-5 text-[#E11D2E]" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-bold text-white">Instagram</h2>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-[#D8D8D8] hover:text-[#F5B700] ltr-inline transition-colors"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl vip-btn-primary px-5 py-3 text-sm font-bold min-h-[46px]"
              >
                <MapPin className="w-4 h-4" />
                <span>{lang === 'ar' ? 'خرائط جوجل' : 'Google Maps'}</span>
              </a>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors min-h-[46px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                </a>
              )}
            </div>
          </Reveal>

          {/* Contact Form */}
          <Reveal delay={0.1} className="lg:col-span-7 rounded-2xl vip-card p-6 sm:p-10 shadow-2xl">
            <h2 className="font-display text-3xl font-extrabold text-white mb-2">
              {lang === 'ar' ? 'أرسل رسالة للإدارة' : 'SEND A MESSAGE'}
            </h2>
            <p className="text-sm text-[#9A9A9A] mb-7">
              {lang === 'ar'
                ? 'تُحفظ رسالتك بأمان داخل قاعدة البيانات وتظهر فقط للإدارة المعتمدة.'
                : 'Messages are stored securely and visible strictly to authorized club admins.'}
            </p>

            {refCode ? (
              <div className="rounded-2xl p-6 bg-[#121216] border border-[#E11D2E]/60 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#F5B700] shrink-0" />
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      {lang === 'ar' ? 'تم إرسال رسالتك بنجاح' : 'Message Received'}
                    </h3>
                    <p className="text-sm text-[#D8D8D8] mt-1">
                      {lang === 'ar' ? 'الرقم المرجعي:' : 'Reference:'}{' '}
                      <span className="font-mono font-bold text-[#F5B700] ltr-inline">
                        {refCode}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRefCode(null)}
                  className="rounded-xl px-5 py-2.5 text-sm font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'إرسال رسالة أخرى' : 'Send Another'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {submitError && (
                  <div className="rounded-xl p-4 bg-red-950/50 border border-red-500/60 text-sm text-red-200">
                    {submitError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                    </label>
                    <input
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
                    <label className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'رقم الهاتف *' : 'Phone *'}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border text-white font-mono focus:outline-none focus:border-[#E11D2E] transition-colors ${
                        errors.phone ? 'border-red-500' : 'border-white/12'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-400">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border border-white/12 text-white focus:outline-none focus:border-[#E11D2E] transition-colors"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-400">{errors.email}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#D8D8D8]">
                      {lang === 'ar' ? 'الموضوع' : 'Topic'}
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border border-white/12 text-white focus:outline-none focus:border-[#E11D2E] transition-colors"
                    >
                      <option value="General Inquiry">
                        {lang === 'ar' ? 'استفسار عام' : 'General Inquiry'}
                      </option>
                      <option value="Membership">
                        {lang === 'ar' ? 'الاشتراكات' : 'Membership'}
                      </option>
                      <option value="Personal Training">
                        {lang === 'ar' ? 'التدريب الشخصي' : 'Personal Training'}
                      </option>
                      <option value="Recovery Suite">
                        {lang === 'ar' ? 'الساونا والبخار والحوض البارد' : 'Sauna, Steam & Cold Bath'}
                      </option>
                      <option value="Opening Hours">
                        {lang === 'ar' ? 'ساعات العمل' : 'Opening Hours'}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#D8D8D8]">
                    {lang === 'ar' ? 'الرسالة *' : 'Message *'}
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className={`w-full rounded-xl px-4 py-3 text-sm bg-[#09090C] border text-white focus:outline-none focus:border-[#E11D2E] transition-colors ${
                      errors.message ? 'border-red-500' : 'border-white/12'
                    }`}
                  />
                  {errors.message && (
                    <p className="text-xs text-red-400">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl vip-btn-primary px-8 py-3.5 text-sm font-bold disabled:opacity-60 min-h-[48px] cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {lang === 'ar' ? 'إرسال الرسالة' : 'Send Message'}
                  </span>
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </section>

      <section className="py-14 lg:py-16 bg-[#0B0B0F]">
        <Reveal direction="scale" className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="w-full h-[340px] sm:h-[420px] lg:h-[450px] rounded-2xl border border-white/[0.08] bg-[#121216] overflow-hidden shadow-2xl">
            <iframe
              title={lang === 'ar' ? 'خريطة موقع VIP GYM أم صلال علي' : 'VIP GYM Umm Salal Ali Map'}
              src={`${GOOGLE_MAPS_EMBED_URL}&hl=${lang}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full grayscale contrast-125 opacity-95 hover:grayscale-0 transition-all duration-500"
            />
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#9A9A9A]">
              {lang === 'ar' ? settings.addressAr : settings.addressEn}
            </p>
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl vip-btn-primary px-5 py-2.5 text-xs font-bold"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'افتح الاتجاهات في خرائط جوجل' : 'Open Directions in Google Maps'}</span>
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
