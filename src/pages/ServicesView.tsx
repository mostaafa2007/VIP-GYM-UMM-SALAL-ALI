import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MediaImage } from '../components/MediaImage';
import { Reveal, VIP_EASE } from '../components/MotionPrimitives';
import { useApp } from '../context/AppContext';
import { UPLOADED_MEDIA, buildWhatsAppHref } from '../data/defaults';

export function ServicesView() {
  const { lang, isRtl, services, settings, navigate } = useApp();
  const [selectedId, setSelectedId] = useState<string>('all');
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const activeServices = services.filter((s) => s.isActive);
  const shown =
    selectedId === 'all' ? activeServices : activeServices.filter((s) => s.id === selectedId);

  return (
    <div className="bg-[#070708]">
      <PageHeader
        pageLabelAr="الخدمات التدريبية"
        pageLabelEn="Training Services"
        headlineAr="خدمات"
        headlineEn="TRAINING"
        highlightAr="التدريب."
        highlightEn="SERVICES."
        subtitleAr="تسع خدمات تدريبية متكاملة في VIP GYM أم صلال علي تشمل القوة، الكارديو، الملاكمة، الكيك بوكسينج، التدريب الوظيفي، والاستشفاء."
        subtitleEn="Nine core training disciplines at VIP GYM Umm Salal Ali spanning strength, cardio, boxing, kickboxing, functional turf, and recovery."
      />

      {/* Interactive Filter Tabs */}
      <div className="border-b border-white/[0.08] bg-[#09090C]/90 backdrop-blur-xl sticky top-16 sm:top-[74px] z-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            <button
              type="button"
              onClick={() => setSelectedId('all')}
              className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedId === 'all'
                  ? 'text-white'
                  : 'bg-white/[0.04] text-[#D8D8DE] hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {selectedId === 'all' && (
                <motion.span
                  layoutId="service-active-tab"
                  transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-[#E11D2E] shadow-md shadow-[#E11D2E]/25"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">
                {lang === 'ar' ? `الكل (${activeServices.length})` : `All (${activeServices.length})`}
              </span>
            </button>
            {activeServices.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedId === s.id
                    ? 'text-white'
                    : 'bg-white/[0.04] text-[#D8D8DE] hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {selectedId === s.id && (
                  <motion.span
                    layoutId="service-active-tab"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-[#E11D2E] shadow-md shadow-[#E11D2E]/25"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{lang === 'ar' ? s.nameAr : s.nameEn}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="py-16 lg:py-24 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
          <AnimatePresence mode="popLayout">
            {shown.map((s, idx) => {
              const preserveFull =
                s.imageUrl === UPLOADED_MEDIA.coachGilbertPoster ||
                s.imageUrl === UPLOADED_MEDIA.coachDumbbellPoster ||
                s.imageUrl === UPLOADED_MEDIA.boxingPoster ||
                s.imageUrl === UPLOADED_MEDIA.functionalPromoPoster ||
                s.imageUrl === UPLOADED_MEDIA.recoveryPoster;

              const waHref = settings.whatsappEnabled
                ? buildWhatsAppHref(
                    settings.whatsappNumber,
                    lang,
                    lang === 'ar'
                      ? `مرحباً VIP GYM، أريد معرفة المزيد عن خدمة ${s.nameAr}.`
                      : `Hello VIP GYM, I would like to know more about ${s.nameEn}.`
                  )
                : null;

              return (
                <motion.article
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.38, ease: VIP_EASE }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-14 border-b border-white/[0.08] last:pb-0 last:border-b-0"
                >
                  <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
                      <MediaImage
                        src={s.imageUrl}
                        alt={lang === 'ar' ? s.nameAr : s.nameEn}
                        preserveFull={preserveFull}
                        className={`${preserveFull ? 'aspect-[4/5]' : 'aspect-[4/3]'} w-full`}
                      />
                    </div>
                  </div>
                  <div className={`lg:col-span-7 space-y-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <span className="font-mono text-xs text-[#F5B700] ltr-inline">{s.index}.</span>
                    <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
                      {lang === 'ar' ? s.nameAr : s.nameEn}
                    </h2>
                    <p className="text-sm sm:text-base text-[#D8D8DE]/85 leading-relaxed max-w-2xl">
                      {lang === 'ar' ? s.descriptionAr : s.descriptionEn}
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => navigate('memberships')}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold vip-btn-primary min-h-[48px]"
                      >
                        <span>{lang === 'ar' ? 'استفسر عن الخدمة' : 'Inquire Now'}</span>
                        <Arrow className="w-4 h-4" />
                      </button>
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors min-h-[48px]"
                        >
                          {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
                        </a>
                      )}
                      {s.id === 'personal-training' && (
                        <button
                          type="button"
                          onClick={() => navigate('personal-training')}
                          className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border border-white/15 text-white hover:border-[#E11D2E] hover:text-[#E11D2E] transition-colors min-h-[48px]"
                        >
                          {lang === 'ar' ? 'صفحة التدريب الشخصي' : 'Personal Training Page'}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#0B0B0F]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal direction="scale" className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-white/[0.08] p-2 bg-[#111115] max-w-md mx-auto shadow-2xl">
              <MediaImage
                src={UPLOADED_MEDIA.boxingPoster}
                alt={lang === 'ar' ? 'ملصق الملاكمة والكيك بوكسينج' : 'Boxing & Kickboxing official poster'}
                preserveFull
                className="aspect-[4/5] w-full rounded-xl"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {lang === 'ar' ? 'أقوى كل يوم. أفضل في كل شيء.' : 'STRONGER EVERY DAY. BETTER IN EVERY WAY.'}
            </h2>
            <p className="text-sm sm:text-base text-[#D8D8D8] leading-relaxed max-w-xl">
              {lang === 'ar'
                ? 'تم إعداد قائمة الخدمات من واقع مرافق وبوسترات VIP GYM UMM SALAL ALI الرسمية. يمكن للإدارة تعديل أو تفعيل الخدمات مباشرة من لوحة الإدارة.'
                : 'Compiled directly from VIP GYM Umm Salal Ali facilities and official promotional posters. Admins can edit, enable, or disable services anytime from the Admin Dashboard.'}
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
