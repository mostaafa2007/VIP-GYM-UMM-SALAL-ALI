import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  Phone,
  Snowflake,
  Waves,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_FACILITIES,
  GOOGLE_MAPS_EMBED_URL,
  UPLOADED_MEDIA,
  buildWhatsAppHref,
  type GalleryImageDoc,
} from '../data/defaults';
import { MediaImage } from '../components/MediaImage';
import {
  BrandTicker,
  ParallaxFrame,
  Reveal,
  StaggerGrid,
  StaggerItem,
  VIP_EASE,
} from '../components/MotionPrimitives';

interface HomeViewProps {
  onInspect: (item: GalleryImageDoc, list?: GalleryImageDoc[]) => void;
}

export function HomeView({ onInspect }: HomeViewProps) {
  const { lang, isRtl, navigate, settings, services, gallery, promotions } = useApp();
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ['0%', '18%']);
  const heroContentY = useTransform(heroScroll, [0, 1], ['0%', '10%']);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.25]);

  const activePromos = promotions.filter((p) => p.isActive);
  const featuredFacilities = DEFAULT_FACILITIES.slice(0, 4);
  const previewServices = services.filter((s) => s.isActive).slice(0, 6);
  const homeGallery = gallery.slice(0, 6);

  const waHref = settings.whatsappEnabled
    ? buildWhatsAppHref(settings.whatsappNumber, lang)
    : null;

  const scrollToExplore = () => {
    document.getElementById('home-facilities')?.scrollIntoView({ behavior: 'smooth' });
  };

  const highlights =
    lang === 'ar'
      ? [
          { label: 'الأجهزة', value: 'Evo & Precor' },
          { label: 'القتالية', value: 'ملاكمة وكيك بوكسينج' },
          { label: 'الاستشفاء', value: 'ساونا · بخار · حوض بارد' },
          { label: 'التدريب الشخصي', value: 'كوتش جيلبرت 5AM – 5PM' },
        ]
      : [
          { label: 'Equipment', value: 'Evo & Precor' },
          { label: 'Combat', value: 'Boxing & Kickboxing' },
          { label: 'Recovery', value: 'Sauna · Steam · Cold Bath' },
          { label: 'Coaching', value: 'Coach Gilbert 5AM – 5PM' },
        ];

  const tickerItems =
    lang === 'ar'
      ? [
          'VIP GYM أم صلال علي',
          'أجهزة Evo & Precor',
          'المضمار الأحمر الوظيفي',
          'ملاكمة وكيك بوكسينج',
          'ساونا · بخار · حوض بارد',
          'كوتش جيلبرت 5AM – 5PM',
        ]
      : [
          'VIP GYM UMM SALAL ALI',
          'EVO & PRECOR MACHINES',
          'RED FUNCTIONAL TURF',
          'BOXING & KICKBOXING',
          'SAUNA · STEAM · COLD BATH',
          'COACH GILBERT 5AM – 5PM',
        ];

  return (
    <div className="bg-[#070708] overflow-x-clip">
      {/* HERO WITH SCROLL PARALLAX */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-end overflow-hidden bg-[#070708]"
      >
        <motion.div
          style={{ y: heroBgY }}
          className="absolute inset-0 overflow-hidden will-change-transform"
        >
          <img
            src={UPLOADED_MEDIA.exterior}
            alt={
              lang === 'ar'
                ? 'واجهة مبنى VIP GYM أم صلال علي — في أي بي جيم'
                : 'VIP GYM Umm Salal Ali building exterior facade'
            }
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[center_28%] sm:object-[center_30%] lg:object-[center_34%] brightness-[0.82] contrast-[1.12] saturate-[1.08] vip-kenburns"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#070708] via-[#070708]/58 to-[#070708]/45"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_22%,rgba(225,29,46,0.12),transparent_65%)]"
            aria-hidden="true"
          />
          <div
            className={`absolute inset-0 ${
              isRtl
                ? 'bg-gradient-to-l from-[#070708]/92 via-[#070708]/52 to-[#070708]/18'
                : 'bg-gradient-to-r from-[#070708]/92 via-[#070708]/52 to-[#070708]/18'
            }`}
            aria-hidden="true"
          />
        </motion.div>

        <motion.div
          style={{ y: heroContentY, opacity: heroOpacity }}
          className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-12 sm:pb-16 lg:pb-20 will-change-transform"
        >
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: VIP_EASE }}
              className="mb-4 sm:mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#D8D8DE]"
            >
              <span className="text-[#F5B700] font-semibold">VIP GYM UMM SALAL ALI</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span>{lang === 'ar' ? 'أم صلال علي، قطر' : 'Umm Salal Ali, Qatar'}</span>
              <span className="text-white/30 hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline">
                {lang === 'ar' ? 'الطابق الثاني مقابل الميرة' : '2nd Floor, Opp. Al Meera'}
              </span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: VIP_EASE }}
              className="font-display font-extrabold text-white leading-[1.03] tracking-tight"
              style={{
                fontSize:
                  lang === 'ar'
                    ? 'clamp(2.2rem, 6.2vw, 4.9rem)'
                    : 'clamp(2.6rem, 7.2vw, 5.8rem)',
                textWrap: 'balance',
              }}
            >
              {lang === 'ar' ? settings.heroHeadlineAr : settings.heroHeadlineEn}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: VIP_EASE }}
              className="mt-5 sm:mt-6 text-sm sm:text-lg lg:text-xl text-[#D8D8DE]/90 max-w-xl leading-relaxed"
            >
              {lang === 'ar' ? settings.heroSubtitleAr : settings.heroSubtitleEn}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34, ease: VIP_EASE }}
              className="mt-8 sm:mt-9 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('memberships')}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl text-sm font-bold vip-btn-primary whitespace-nowrap min-h-[52px]"
              >
                <span>{lang === 'ar' ? 'اشترك الآن' : 'JOIN NOW'}</span>
                <Arrow className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={scrollToExplore}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl text-sm font-semibold bg-white/[0.06] backdrop-blur-md border border-white/20 text-white hover:border-[#F5B700]/70 hover:text-[#F5B700] transition-colors whitespace-nowrap min-h-[52px]"
              >
                <span>{lang === 'ar' ? 'استكشف المرافق' : 'EXPLORE FACILITIES'}</span>
              </motion.button>
            </motion.div>
          </div>

          {/* Clean Verified Highlights Row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.44, ease: VIP_EASE }}
            className="mt-10 sm:mt-14 pt-6 border-t border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 lg:gap-x-8 gap-y-4">
              {highlights.map((item) => (
                <div key={item.label} className="space-y-0.5">
                  <p className="text-[11px] text-[#9898A3]">{item.label}</p>
                  <p className="text-xs sm:text-sm font-semibold text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={scrollToExplore}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5B700] hover:text-white transition-colors self-start lg:self-auto shrink-0"
            >
              <span>{lang === 'ar' ? 'تصفح النادي' : 'Scroll to explore'}</span>
              <motion.span
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown className="w-4 h-4" />
              </motion.span>
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* ACTIVE PROMOTION STRIP */}
      {activePromos.length > 0 && (
        <section className="bg-gradient-to-r from-[#B81423] via-[#E11D2E] to-[#B81423] text-white py-3.5 border-y border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-bold">
              <span className="text-[#FFE28A]">
                {lang === 'ar' ? activePromos[0].badgeAr : activePromos[0].badgeEn}
              </span>
              <span className="opacity-50" aria-hidden="true">·</span>
              <span>{lang === 'ar' ? activePromos[0].titleAr : activePromos[0].titleEn}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('memberships')}
              className="text-xs font-bold underline underline-offset-4 hover:opacity-85 whitespace-nowrap"
            >
              {lang === 'ar' ? 'عرض التفاصيل' : 'View offer'}
            </button>
          </div>
        </section>
      )}

      {/* SMOOTH INFINITE MARQUEE */}
      <BrandTicker items={tickerItems} />

      {/* ABOUT VIP GYM */}
      <section className="relative py-20 sm:py-24 lg:py-32 bg-[#0A0A0D] overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[420px] vip-red-ambient vip-ambient-drift opacity-55"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal direction={isRtl ? 'left' : 'right'} className="lg:col-span-5 space-y-6">
            <p className="text-xs text-[#F5B700] font-semibold">
              {lang === 'ar' ? 'عن النادي' : 'About VIP GYM'}
            </p>
            <h2
              className="font-display font-extrabold text-white leading-[1.06]"
              style={{
                fontSize: lang === 'ar' ? 'clamp(1.9rem, 4vw, 3.1rem)' : 'clamp(2.1rem, 4.5vw, 3.5rem)',
                textWrap: 'balance',
              }}
            >
              {lang === 'ar'
                ? 'بيئة تدريب متكاملة تجمع القوة واللياقة والاستشفاء.'
                : 'STRENGTH, COMBAT & RECOVERY UNDER ONE ROOF.'}
            </h2>
            <p className="text-sm sm:text-base text-[#D8D8DE]/85 leading-relaxed">
              {lang === 'ar'
                ? 'يقع VIP GYM UMM SALAL ALI في مبنى رقم 87، شارع 870، المنطقة 71 مقابل الميرة هايبرماركت (الطابق الثاني). يضم النادي صالات أجهزة Evo و Precor، منطقة الكارديو والشاشات الذكية، مضمار التدريب الوظيفي، ساحة الملاكمة، الساونا، غرفة البخار والحوض البارد.'
                : 'Located at Building 87, Street 870, Zone 71 opposite Al Meera Hypermarket (2nd Floor), VIP GYM delivers Evo & Precor strength halls, touchscreen treadmills, red functional turf, Octagon boxing rigs, sauna, steam room, and cold bath recovery.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('about')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white/[0.06] border border-white/15 text-white hover:border-[#E11D2E] hover:bg-[#E11D2E] transition-colors min-h-[46px]"
              >
                <span>{lang === 'ar' ? 'اقرأ المزيد عن النادي' : 'Discover Our Club'}</span>
                <Arrow className="w-4 h-4" />
              </motion.button>
            </div>
          </Reveal>

          <Reveal direction="scale" delay={0.12} className="lg:col-span-7 grid grid-cols-1 gap-4">
            <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
              <MediaImage
                src={UPLOADED_MEDIA.functionalTurfHero}
                alt={lang === 'ar' ? 'منطقة التدريب الوظيفي والمضمار الأحمر داخل VIP GYM أم صلال علي' : 'VIP GYM Umm Salal Ali functional red turf zone'}
                className="aspect-[16/9] sm:aspect-[16/8.2] w-full"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-xl">
                <MediaImage
                  src={UPLOADED_MEDIA.reception}
                  alt={lang === 'ar' ? 'مكتب استقبال VIP GYM ومنطقة الانتظار' : 'VIP GYM reception desk and lounge'}
                  className="aspect-[4/3] w-full"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-xl">
                <MediaImage
                  src={UPLOADED_MEDIA.octagonBoxing}
                  alt={lang === 'ar' ? 'ساحة الملاكمة وهيكل Octagon' : 'Boxing studio and Octagon rig'}
                  className="aspect-[4/3] w-full"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="vip-divider-accent w-full" aria-hidden="true" />

      {/* BENTO FACILITIES SHOWCASE (iPad-Balanced Photography Cards) */}
      <section id="home-facilities" className="py-20 sm:py-24 lg:py-32 bg-[#070708]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs text-[#F5B700] font-semibold">
                {lang === 'ar' ? 'مرافق النادي' : 'Branch Facilities'}
              </p>
              <h2
                className="font-display font-extrabold text-white leading-[1.05]"
                style={{
                  fontSize: lang === 'ar' ? 'clamp(1.9rem, 4vw, 3.2rem)' : 'clamp(2.2rem, 4.6vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                {lang === 'ar' ? 'معدات حقيقية. مساحة مجهزة بالكامل.' : 'REAL EQUIPMENT. SERIOUS SPACE.'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('facilities')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5B700] hover:text-white transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <span>{lang === 'ar' ? 'عرض جميع المرافق (9)' : 'View all 9 facilities'}</span>
              <Arrow className="w-4 h-4" />
            </button>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-12 gap-5" stagger={0.09}>
            {featuredFacilities.map((f, idx) => (
              <StaggerItem
                key={f.id}
                className={
                  idx === 0 || idx === 3
                    ? 'md:col-span-6 lg:col-span-7'
                    : 'md:col-span-6 lg:col-span-5'
                }
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.25, ease: VIP_EASE }}
                  onClick={() => navigate('facilities')}
                  className="group relative w-full min-h-[270px] sm:min-h-[320px] lg:min-h-[360px] rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#E11D2E]/60 text-start transition-colors duration-300 shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D2E]"
                >
                  {f.imageUrl && (
                    <img
                      src={f.imageUrl}
                      alt={lang === 'ar' ? f.nameAr : f.nameEn}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-107"
                    />
                  )}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#070708]/95 via-[#070708]/45 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="relative h-full p-6 sm:p-8 flex flex-col justify-end gap-2">
                    <span className="font-mono text-xs text-[#F5B700] tabular-nums ltr-inline">
                      {f.index}.
                    </span>
                    <div className="flex items-end justify-between gap-4">
                      <div className="space-y-1.5 max-w-lg">
                        <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                          {lang === 'ar' ? f.nameAr : f.nameEn}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#D8D8DE]/85 leading-relaxed line-clamp-2">
                          {lang === 'ar' ? f.descAr : f.descEn}
                        </p>
                      </div>
                      <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white shrink-0 transition-all duration-300 group-hover:bg-[#E11D2E] group-hover:border-[#E11D2E] group-hover:scale-110">
                        <Arrow className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </motion.button>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <Reveal delay={0.15} className="mt-8 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#9898A3]">
            {DEFAULT_FACILITIES.slice(4).map((item, idx) => (
              <span key={item.id} className="inline-flex items-center gap-3">
                {idx > 0 && <span className="text-white/20" aria-hidden="true">·</span>}
                <span className="hover:text-white transition-colors">
                  {lang === 'ar' ? item.nameAr : item.nameEn}
                </span>
              </span>
            ))}
          </Reveal>
        </div>
      </section>

      {/* SERVICES WITH SUBTLE IMAGE HOVER REVEAL */}
      <section className="py-20 sm:py-24 lg:py-32 bg-[#0B0B0F] border-y border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs text-[#F5B700] font-semibold">
                {lang === 'ar' ? 'خدمات التدريب' : 'Training Services'}
              </p>
              <h2
                className="font-display font-extrabold text-white leading-[1.05]"
                style={{
                  fontSize: lang === 'ar' ? 'clamp(1.9rem, 4vw, 3.2rem)' : 'clamp(2.2rem, 4.6vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                {lang === 'ar' ? 'مصممة لكل هدف رياضي.' : 'BUILT FOR EVERY GOAL.'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5B700] hover:text-white transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <span>{lang === 'ar' ? 'عرض جميع الخدمات (9)' : 'Explore all 9 services'}</span>
              <Arrow className="w-4 h-4" />
            </button>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" stagger={0.07}>
            {previewServices.map((s) => (
              <StaggerItem key={s.id}>
                <motion.button
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.24, ease: VIP_EASE }}
                  onClick={() =>
                    navigate(s.id === 'personal-training' ? 'personal-training' : 'services')
                  }
                  className="group relative w-full h-full overflow-hidden rounded-2xl p-6 sm:p-7 text-start vip-card flex flex-col justify-between gap-8 min-h-[225px] sm:min-h-[240px]"
                >
                  <img
                    src={s.imageUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-25 transition-opacity duration-500 scale-105 group-hover:scale-100"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0C0C10] via-[#0C0C10]/85 to-[#0C0C10]/70"
                    aria-hidden="true"
                  />
                  <div className="relative space-y-3">
                    <span className="font-mono text-xs text-[#F5B700] tabular-nums ltr-inline">
                      {s.index}.
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-white transition-colors">
                      {lang === 'ar' ? s.nameAr : s.nameEn}
                    </h3>
                    <p className="text-sm text-[#D8D8DE]/80 leading-relaxed">
                      {lang === 'ar' ? s.shortAr : s.shortEn}
                    </p>
                  </div>
                  <span className="relative inline-flex items-center gap-2 text-xs font-semibold text-[#F5B700] group-hover:text-[#E11D2E] transition-colors">
                    <span>{lang === 'ar' ? 'التفاصيل' : 'View details'}</span>
                    <Arrow className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </span>
                </motion.button>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* RECOVERY SUITE SPOTLIGHT (Warm Gold Backlit Sauna with Parallax) */}
      <section className="relative py-20 sm:py-24 lg:py-32 bg-[#070708] overflow-hidden">
        <div
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-0 w-[600px] h-[600px] vip-gold-glow vip-ambient-drift opacity-75"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal direction={isRtl ? 'left' : 'right'} className="lg:col-span-6 space-y-7">
            <p className="text-xs text-[#F5B700] font-semibold">
              {lang === 'ar' ? 'قسم الاستشفاء والسبا' : 'Recovery Suite'}
            </p>
            <h2
              className="font-display font-extrabold text-white leading-[1.04]"
              style={{
                fontSize: lang === 'ar' ? 'clamp(2.1rem, 4.5vw, 3.4rem)' : 'clamp(2.4rem, 5vw, 4rem)',
                textWrap: 'balance',
              }}
            >
              {lang === 'ar'
                ? 'ساونا. غرفة بخار. حوض بارد.'
                : 'SAUNA. STEAM ROOM. COLD BATH.'}
            </h2>

            <StaggerGrid className="grid grid-cols-3 gap-2.5 sm:gap-3.5" stagger={0.08}>
              <StaggerItem>
                <div className="p-3.5 sm:p-5 rounded-xl vip-card space-y-2.5 h-full hover:-translate-y-1 transition-transform">
                  <Flame className="w-5 h-5 text-[#F5B700]" />
                  <p className="text-xs sm:text-sm font-bold text-white">
                    {lang === 'ar' ? 'الساونا' : 'Sauna'}
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="p-3.5 sm:p-5 rounded-xl vip-card space-y-2.5 h-full hover:-translate-y-1 transition-transform">
                  <Waves className="w-5 h-5 text-[#E11D2E]" />
                  <p className="text-xs sm:text-sm font-bold text-white">
                    {lang === 'ar' ? 'غرفة البخار' : 'Steam Room'}
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="p-3.5 sm:p-5 rounded-xl vip-card space-y-2.5 h-full hover:-translate-y-1 transition-transform">
                  <Snowflake className="w-5 h-5 text-[#D8D8DE]" />
                  <p className="text-xs sm:text-sm font-bold text-white">
                    {lang === 'ar' ? 'الحوض البارد' : 'Cold Bath'}
                  </p>
                </div>
              </StaggerItem>
            </StaggerGrid>

            <p className="text-sm sm:text-base text-[#D8D8DE]/85 leading-relaxed max-w-xl">
              {lang === 'ar'
                ? 'الانضباط يبني الجسم، والاستشفاء يصنع البطل. تخلص من إجهاد التمرين وأعد شحن طاقتك داخل مرافق الاستشفاء المجهزة في فرع أم صلال علي.'
                : 'Discipline builds the body. Recovery builds the champion. Reduce muscle soreness, boost circulation, and recharge inside our dedicated recovery suite.'}
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('transformations')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white/[0.06] border border-white/15 text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors min-h-[46px]"
            >
              <span>{lang === 'ar' ? 'اكتشف مرافق الاستشفاء' : 'Explore Recovery Suite'}</span>
              <Arrow className="w-4 h-4" />
            </motion.button>
          </Reveal>

          <Reveal direction="scale" delay={0.12} className="lg:col-span-6">
            <ParallaxFrame offset={18}>
              <div className="relative rounded-2xl overflow-hidden border border-[#F5B700]/25 shadow-[0_30px_70px_-20px_rgba(245,183,0,0.22)]">
                <MediaImage
                  src={UPLOADED_MEDIA.saunaRoom}
                  alt={lang === 'ar' ? 'الساونا الخشبية في VIP GYM أم صلال علي' : 'Wooden sauna suite at VIP GYM Umm Salal Ali'}
                  className="aspect-[4/4] w-full"
                />
              </div>
            </ParallaxFrame>
          </Reveal>
        </div>
      </section>

      {/* COACHING & COMBAT POSTERS SPOTLIGHT */}
      <section className="py-20 sm:py-24 lg:py-28 bg-[#0B0B0F] border-y border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10 sm:space-y-12">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs text-[#F5B700] font-semibold">
                {lang === 'ar' ? 'التدريب الشخصي والملاكمة' : 'Coaching & Combat'}
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
                {lang === 'ar' ? 'برامج متخصصة بإشراف مباشر' : 'FOCUSED COACHING & COMBAT'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('personal-training')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5B700] hover:text-white transition-colors self-start md:self-auto"
            >
              <span>{lang === 'ar' ? 'صفحة التدريب الشخصي' : 'Personal Training'}</span>
              <Arrow className="w-4 h-4" />
            </button>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6" stagger={0.12}>
            <StaggerItem>
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.25, ease: VIP_EASE }}
                className="rounded-2xl p-4 sm:p-5 vip-card flex flex-col gap-5 h-full"
              >
                <div className="rounded-xl overflow-hidden border border-white/[0.06]">
                  <MediaImage
                    src={UPLOADED_MEDIA.coachGilbertPoster}
                    alt={lang === 'ar' ? 'كوتش جيلبرت من 5 صباحاً حتى 5 مساءً' : 'Coach Gilbert 5AM to 5PM'}
                    preserveFull
                    className="aspect-[4/4.4] w-full"
                  />
                </div>
                <div className="px-1 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {lang === 'ar' ? 'كوتش جيلبرت' : 'Coach Gilbert'}
                    </h3>
                    <p className="text-xs text-[#F5B700] font-semibold ltr-inline mt-0.5">
                      5:00 AM – 5:00 PM
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('personal-training')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold vip-btn-primary whitespace-nowrap min-h-[40px]"
                  >
                    <span>{lang === 'ar' ? 'التفاصيل' : 'Details'}</span>
                    <Arrow className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.25, ease: VIP_EASE }}
                className="rounded-2xl p-4 sm:p-5 vip-card flex flex-col gap-5 h-full"
              >
                <div className="rounded-xl overflow-hidden border border-white/[0.06]">
                  <MediaImage
                    src={UPLOADED_MEDIA.boxingPoster}
                    alt={lang === 'ar' ? 'تدريب الملاكمة والكيك بوكسينج في VIP GYM' : 'Boxing and kickboxing at VIP GYM'}
                    preserveFull
                    className="aspect-[4/4.4] w-full"
                  />
                </div>
                <div className="px-1 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {lang === 'ar' ? 'الملاكمة والكيك بوكسينج' : 'Boxing & Kickboxing'}
                    </h3>
                    <p className="text-xs text-[#9898A3] mt-0.5">
                      {lang === 'ar' ? 'قوة · سرعة · لياقة قتالية' : 'Power · Speed · Conditioning'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('services')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors whitespace-nowrap min-h-[40px]"
                  >
                    <span>{lang === 'ar' ? 'استكشف' : 'Explore'}</span>
                    <Arrow className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="py-20 sm:py-24 lg:py-28 bg-[#070708]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2">
              <p className="text-xs text-[#F5B700] font-semibold">
                {lang === 'ar' ? 'معرض الصور' : 'Photo Gallery'}
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
                {lang === 'ar' ? 'من داخل فرع أم صلال علي' : 'INSIDE UMM SALAL ALI'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('gallery')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5B700] hover:text-white transition-colors"
            >
              <span>{lang === 'ar' ? 'عرض المعرض الكامل' : 'Open full gallery'}</span>
              <Arrow className="w-4 h-4" />
            </button>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" stagger={0.07}>
            {homeGallery.map((img) => (
              <StaggerItem key={img.id}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25, ease: VIP_EASE }}
                  className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-xl hover:border-white/25 transition-colors"
                >
                  <MediaImage
                    src={img.imageUrl}
                    alt={lang === 'ar' ? img.titleAr : img.titleEn}
                    preserveFull={!img.isBranchPhoto}
                    onInspect={() => onInspect(img, gallery)}
                    showInspectHint
                    className="aspect-[4/3] w-full"
                  />
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* CINEMATIC MEMBERSHIP CTA */}
      <section className="relative py-20 lg:py-24 overflow-hidden bg-[#0E0507] border-y border-[#E11D2E]/30">
        <img
          src={UPLOADED_MEDIA.exterior}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[center_26%] opacity-[0.22] mix-blend-luminosity"
        />
        <div
          className="pointer-events-none absolute inset-0 vip-ambient-drift bg-[radial-gradient(ellipse_75%_90%_at_50%_50%,rgba(225,29,46,0.52),rgba(120,10,20,0.34)_55%,rgba(7,7,8,0.88)_95%)]"
          aria-hidden="true"
        />
        <Reveal className="relative max-w-7xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2
              className="font-display font-extrabold text-white leading-[1.06]"
              style={{
                fontSize: lang === 'ar' ? 'clamp(1.95rem, 4.5vw, 3.4rem)' : 'clamp(2.3rem, 5vw, 4rem)',
                textWrap: 'balance',
              }}
            >
              {lang === 'ar' ? 'جاهز لبدء رحلتك في VIP GYM؟' : 'READY TO JOIN VIP GYM?'}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {lang === 'ar'
                ? 'أرسل استفسار عضوية الآن أو تواصل معنا مباشرة عبر الهاتف أو واتساب.'
                : 'Submit a membership inquiry now or reach our Umm Salal Ali desk directly.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3.5 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('memberships')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-sm font-bold bg-white text-[#070708] hover:bg-[#F5B700] transition-colors min-h-[52px] shadow-xl"
            >
              <span>{lang === 'ar' ? 'العضويات والاستفسار' : 'Memberships & Inquiry'}</span>
              <Arrow className="w-4 h-4" />
            </motion.button>
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-sm font-bold bg-[#070708]/60 backdrop-blur-md border border-white/25 text-white hover:border-white transition-colors min-h-[52px]"
            >
              <Phone className="w-4 h-4" />
              <span className="ltr-inline tabular-nums">{settings.phone}</span>
            </motion.a>
          </div>
        </Reveal>
      </section>

      {/* CONTACT & MAP PREVIEW */}
      <section className="py-20 sm:py-24 lg:py-28 bg-[#070708]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <Reveal direction={isRtl ? 'left' : 'right'} className="lg:col-span-5 rounded-2xl vip-card p-6 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs text-[#F5B700] font-semibold">
                {lang === 'ar' ? 'الموقع ومعلومات التواصل' : 'Location & Contact'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                {lang === 'ar' ? 'أم صلال علي، قطر' : 'UMM SALAL ALI, QATAR'}
              </h2>
              <div className="space-y-4 pt-4 border-t border-white/[0.08] text-sm text-[#D8D8DE]/90">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#E11D2E] shrink-0 mt-0.5" />
                  <p>{lang === 'ar' ? settings.addressAr : settings.addressEn}</p>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#F5B700] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">
                      {lang === 'ar' ? settings.openingHoursAr : settings.openingHoursEn}
                    </p>
                    {!settings.hoursConfirmed && (
                      <p className="text-xs text-[#9898A3] mt-1">
                        {lang === 'ar' ? settings.hoursNoteAr : settings.hoursNoteEn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold vip-btn-primary min-h-[46px]"
              >
                <MapPin className="w-4 h-4" />
                <span>{lang === 'ar' ? 'خرائط جوجل' : 'Google Maps'}</span>
              </a>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors min-h-[46px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-white/15 text-white hover:border-[#E11D2E] hover:text-[#E11D2E] transition-colors min-h-[46px]"
              >
                <span>{lang === 'ar' ? 'صفحة التواصل' : 'Contact Page'}</span>
              </button>
            </div>
          </Reveal>

          <Reveal direction="scale" delay={0.1} className="lg:col-span-7 min-h-[320px] sm:min-h-[380px] rounded-2xl border border-white/[0.08] bg-[#0D0D10] overflow-hidden shadow-2xl">
            <iframe
              title={lang === 'ar' ? 'خريطة موقع VIP GYM أم صلال علي' : 'VIP GYM Umm Salal Ali Map'}
              src={`${GOOGLE_MAPS_EMBED_URL}&hl=${lang}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full min-h-[320px] sm:min-h-[380px] grayscale contrast-125 opacity-90 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
            />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
