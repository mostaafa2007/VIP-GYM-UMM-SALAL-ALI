import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Instagram, MapPin, Menu, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';
import { HEADER_NAV_IDS, PUBLIC_ROUTES } from '../i18n/types';
import { buildWhatsAppHref } from '../data/defaults';

export function Navbar() {
  const { lang, isRtl, setLang, route, navigate, settings } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const waHref = settings.whatsappEnabled
    ? buildWhatsAppHref(settings.whatsappNumber, lang)
    : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const handleLink = (id: typeof route) => {
    setDrawerOpen(false);
    navigate(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 border-b ${
          scrolled || route !== 'home'
            ? 'bg-[#070708]/88 backdrop-blur-xl border-white/[0.08] shadow-[0_8px_30px_-16px_rgba(0,0,0,0.85)]'
            : 'bg-gradient-to-b from-[#070708]/88 via-[#070708]/45 to-transparent border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-16 sm:h-[74px] px-4 sm:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D2E] rounded-lg whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
            aria-label="VIP GYM UMM SALAL ALI"
          >
            <BrandLogo variant="inline" />
          </button>

          {/* Zone 2: Clean single-line text nav links with sliding underline */}
          <nav
            className="hidden lg:flex items-center gap-5 xl:gap-7"
            aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          >
            {HEADER_NAV_IDS.map((id) => {
              const def = PUBLIC_ROUTES.find((r) => r.id === id)!;
              const isActive = route === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleLink(id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D2E] rounded ${
                    isActive ? 'text-white' : 'text-[#D8D8DE]/80 hover:text-white'
                  }`}
                >
                  {lang === 'ar' ? def.labelAr : def.labelEn}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#E11D2E] to-[#F5B700]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Primary Action + Mobile/iPad Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              className="relative inline-flex items-center p-0.5 rounded-lg text-xs font-semibold border border-white/10 bg-[#121216]/90 backdrop-blur-md shrink-0"
              role="group"
              aria-label={lang === 'ar' ? 'اختيار اللغة' : 'Language switcher'}
            >
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`relative px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                  lang === 'ar'
                    ? 'text-white'
                    : 'text-[#9898A3] hover:text-white'
                }`}
              >
                {lang === 'ar' && (
                  <motion.span
                    layoutId="lang-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-white/15"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">العربية</span>
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`relative px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'text-white'
                    : 'text-[#9898A3] hover:text-white'
                }`}
              >
                {lang === 'en' && (
                  <motion.span
                    layoutId="lang-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-white/15"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">EN</span>
              </button>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleLink('memberships')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-bold vip-btn-primary whitespace-nowrap shrink-0 min-h-[42px]"
            >
              {lang === 'ar' ? 'اشترك الآن' : 'Join Now'}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/15 bg-[#121216]/85 text-white hover:border-[#E11D2E] hover:text-[#E11D2E] transition-colors shrink-0"
              aria-label={lang === 'ar' ? 'فتح القائمة' : 'Open menu'}
              aria-expanded={drawerOpen}
            >
              <Menu className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#070708]/80 backdrop-blur-md lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              key="drawer-panel"
              initial={{ x: isRtl ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '-100%' : '100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={`h-full w-full max-w-sm bg-[#0D0D10] border-white/10 flex flex-col justify-between overflow-y-auto ${
                isRtl ? 'mr-auto border-e' : 'ml-auto border-s'
              }`}
              aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile menu'}
            >
              <div>
                <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.08]">
                  <BrandLogo variant="inline" />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 text-white hover:border-[#E11D2E] hover:text-[#E11D2E] transition-colors"
                    aria-label={lang === 'ar' ? 'إغلاق القائمة' : 'Close menu'}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="px-5 py-4 flex flex-col">
                  {PUBLIC_ROUTES.map((def, idx) => {
                    const isActive = route === def.id;
                    return (
                      <motion.button
                        key={def.id}
                        type="button"
                        initial={{ opacity: 0, x: isRtl ? -18 : 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: 0.04 + idx * 0.035,
                          duration: 0.3,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        onClick={() => handleLink(def.id)}
                        className={`flex items-baseline gap-4 py-3.5 text-start border-b border-white/[0.07] transition-colors ${
                          isActive ? 'text-[#E11D2E]' : 'text-white hover:text-[#F5B700]'
                        }`}
                      >
                        <span className="font-mono text-xs tabular-nums text-[#9898A3]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-display text-xl font-bold">
                          {lang === 'ar' ? def.labelAr : def.labelEn}
                        </span>
                      </motion.button>
                    );
                  })}
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, x: isRtl ? -18 : 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.04 + PUBLIC_ROUTES.length * 0.035,
                      duration: 0.3,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onClick={() => handleLink('admin')}
                    className="flex items-center gap-3 py-4 text-start text-sm text-[#F5B700] hover:text-white transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'لوحة الإدارة' : 'Admin Dashboard'}</span>
                  </motion.button>
                </nav>
              </div>

              <div className="px-5 py-6 border-t border-white/[0.08] bg-[#070708] space-y-3.5">
                <p className="text-xs text-[#9898A3] leading-relaxed">
                  {lang === 'ar' ? settings.addressAr : settings.addressEn}
                </p>
                <div className={`grid gap-2.5 ${waHref ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold vip-btn-primary"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                    </a>
                  )}
                  <a
                    href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-semibold border border-white/15 text-white hover:border-[#F5B700] ltr-inline tabular-nums transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{settings.phone}</span>
                  </a>
                </div>
                <div className="flex items-center justify-between pt-2 text-xs text-[#D8D8DE]">
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#F5B700] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'خرائط جوجل' : 'Google Maps'}</span>
                  </a>
                  {settings.instagramUrl && (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#E11D2E] ltr-inline transition-colors"
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      <span>Instagram</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
