import { ArrowUpRight, Instagram, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';
import { PUBLIC_ROUTES } from '../i18n/types';
import { buildWhatsAppHref } from '../data/defaults';

export function Footer() {
  const { lang, navigate, settings } = useApp();
  const waHref = settings.whatsappEnabled
    ? buildWhatsAppHref(settings.whatsappNumber, lang)
    : null;

  return (
    <footer className="relative bg-[#09090C] overflow-hidden">
      <div className="vip-divider-accent w-full" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D2E] rounded-lg"
            >
              <BrandLogo variant="inline" />
            </button>
            <p className="text-sm text-[#D8D8DE]/85 leading-relaxed max-w-xs">
              {lang === 'ar'
                ? settings.heroSubtitleAr
                : settings.heroSubtitleEn}
            </p>
            <div className="pt-1 text-xs text-[#9898A3] space-y-1">
              <p className="text-[#F5B700] font-semibold">
                {lang === 'ar' ? settings.openingHoursAr : settings.openingHoursEn}
              </p>
              {!settings.hoursConfirmed && (
                <p>{lang === 'ar' ? settings.hoursNoteAr : settings.hoursNoteEn}</p>
              )}
            </div>
          </div>

          {/* Pages 1 */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              {lang === 'ar' ? 'استكشف' : 'Explore'}
            </h3>
            <ul className="space-y-2.5">
              {PUBLIC_ROUTES.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => navigate(r.id)}
                    className="text-sm text-[#9898A3] hover:text-white transition-colors"
                  >
                    {lang === 'ar' ? r.labelAr : r.labelEn}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Pages 2 */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              {lang === 'ar' ? 'النادي' : 'Club'}
            </h3>
            <ul className="space-y-2.5">
              {PUBLIC_ROUTES.slice(5).map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => navigate(r.id)}
                    className="text-sm text-[#9898A3] hover:text-white transition-colors"
                  >
                    {lang === 'ar' ? r.labelAr : r.labelEn}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="inline-flex items-center gap-1.5 text-sm text-[#F5B700] hover:text-white transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'لوحة الإدارة' : 'Admin Portal'}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              {lang === 'ar' ? 'زيارة فرع أم صلال علي' : 'Visit Umm Salal Ali'}
            </h3>
            <p className="text-sm text-[#9898A3] leading-relaxed">
              {lang === 'ar' ? settings.addressAr : settings.addressEn}
            </p>
            <div className="space-y-2.5 pt-1">
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                className="flex items-center gap-2.5 text-sm text-white hover:text-[#F5B700] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E11D2E] shrink-0" />
                <span className="ltr-inline tabular-nums">{settings.phone}</span>
              </a>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-sm text-white hover:text-[#F5B700] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#E11D2E] shrink-0" />
                  <span>{lang === 'ar' ? 'تواصل عبر واتساب' : 'Message on WhatsApp'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9898A3]" />
                </a>
              )}
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-sm text-white hover:text-[#F5B700] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#F5B700] shrink-0" />
                <span>{lang === 'ar' ? 'الموقع على خرائط جوجل' : 'Google Maps Directions'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#9898A3]" />
              </a>
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-sm text-white hover:text-[#E11D2E] transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#E11D2E] shrink-0" />
                  <span className="ltr-inline">Instagram</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9898A3]" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#9898A3]">
          <p>
            © {new Date().getFullYear()} VIP GYM UMM SALAL ALI ·{' '}
            {lang === 'ar' ? 'أم صلال علي، قطر' : 'Umm Salal Ali, Qatar'}
          </p>
          <p>
            {lang === 'ar'
              ? 'صور حقيقية للفرع والمواد الرسمية المرفقة.'
              : 'Real branch photography & supplied brand materials.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
