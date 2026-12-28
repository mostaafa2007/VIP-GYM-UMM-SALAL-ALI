import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Phone } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MediaImage } from '../components/MediaImage';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useApp } from '../context/AppContext';
import { UPLOADED_MEDIA } from '../data/defaults';

export function PersonalTrainingView() {
  const { lang, isRtl, trainers, settings, navigate } = useApp();
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const visibleTrainers = trainers.filter((t) => t.isVisible);

  const features = lang === 'ar'
    ? [
        'برامج تدريب شخصية مصممة حسب هدفك ومستواك البدني',
        'تركيز على القوة، بناء العضلات، وإنقاص الوزن بثبات',
        'تدريب ملاكمة وكيك بوكسينج وتكييف بدني عالي الكفاءة',
        'متابعة مباشرة للأداء والتكنيك الصحيح في الصالة',
      ]
    : [
        'Personalized workout programs tailored to your goals',
        'Strength building, hypertrophy, and steady weight loss',
        'Boxing, kickboxing, and high-output athletic conditioning',
        'Hands-on form and technique guidance on the gym floor',
      ];

  return (
    <div className="bg-[#070708]">
      <PageHeader
        pageLabelAr="التدريب الشخصي"
        pageLabelEn="Personal Training"
        headlineAr="اصنع جسمك"
        headlineEn="SHAPE YOUR"
        highlightAr="بإشراف محترف."
        highlightEn="BODY."
        subtitleAr="انضم إلى برامج التدريب الشخصي في VIP GYM أم صلال علي مع كوتش جيلبرت (5 صباحاً – 5 مساءً) وفريق القوة والملاكمة."
        subtitleEn="Work with dedicated coaches at VIP GYM Umm Salal Ali, featuring Coach Gilbert (5AM – 5PM) plus strength and boxing specialists."
      />

      <section className="py-16 sm:py-20 lg:py-28 border-b border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal direction="scale" className="lg:col-span-6">
            <div className="rounded-2xl p-2.5 vip-card max-w-lg mx-auto shadow-2xl">
              <MediaImage
                src={UPLOADED_MEDIA.coachGilbertPoster}
                alt={
                  lang === 'ar'
                    ? 'كوتش جيلبرت في VIP GYM أم صلال علي — من 5 صباحاً حتى 5 مساءً'
                    : 'Coach Gilbert at VIP GYM Umm Salal Ali — 5AM to 5PM'
                }
                preserveFull
                className="aspect-[4/5] w-full rounded-xl"
              />
            </div>
          </Reveal>

          <Reveal direction={isRtl ? 'right' : 'left'} delay={0.1} className="lg:col-span-6 space-y-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5B700]">
              <Clock className="w-4 h-4" />
              <span className="ltr-inline">Coach Gilbert · 5AM – 5PM</span>
            </p>

            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {lang === 'ar' ? 'لياقة أقوى. ثقة أكبر.' : 'STRONGER BODY. STRONGER YOU.'}
            </h2>
            <p className="text-sm sm:text-base text-[#D8D8D8] leading-relaxed">
              {lang === 'ar'
                ? 'في VIP GYM أم صلال علي نركز على الانضباط اليومي، الأداء الصحيح، والبرامج المصممة خصيصاً لمساعدتك في بناء العضلات أو إنقاص الوزن والوصول لأفضل نسخة منك.'
                : 'Fitness is not only about looking good — it is about feeling strong, living better, and becoming the best version of yourself. Ask our desk for personal training availability.'}
            </p>

            <ul className="space-y-3 pt-2 border-t border-white/10">
              {features.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#D8D8D8]">
                  <CheckCircle2 className="w-4 h-4 text-[#E11D2E] mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-3">
              <button
                type="button"
                onClick={() => navigate('memberships')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold vip-btn-primary min-h-[48px]"
              >
                <span>{lang === 'ar' ? 'اطلب استشارة تدريب شخصي' : 'Request PT Inquiry'}</span>
                <Arrow className="w-4 h-4" />
              </button>
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border border-white/15 bg-white/[0.04] text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors min-h-[48px]"
              >
                <Phone className="w-4 h-4" />
                <span className="ltr-inline tabular-nums">{settings.phone}</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {visibleTrainers.length > 0 && (
        <section className="py-16 sm:py-20 lg:py-24 bg-[#0B0B0F]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <Reveal className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                {lang === 'ar' ? 'مدربو VIP GYM' : 'VIP GYM COACHING TEAM'}
              </h2>
              <p className="text-sm text-[#9898A3]">
                {lang === 'ar'
                  ? 'مأخوذة مباشرة من البوسترات الرسمية للنادي — دون إضافة مؤهلات أو أسماء غير موثقة.'
                  : 'Shown directly from official VIP GYM promotional materials — no invented credentials.'}
              </p>
            </Reveal>
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.09}>
              {visibleTrainers.map((t) => (
                <StaggerItem key={t.id}>
                  <article className="rounded-2xl vip-card overflow-hidden flex flex-col p-2.5 h-full hover:-translate-y-1 transition-transform">
                    <MediaImage
                      src={t.imageUrl}
                      alt={lang === 'ar' ? t.nameAr : t.nameEn}
                      preserveFull
                      className="aspect-[4/5] w-full rounded-xl"
                    />
                    <div className="p-6 space-y-2">
                      <h3 className="font-display text-2xl font-bold text-white">
                        {lang === 'ar' ? t.nameAr : t.nameEn}
                      </h3>
                      <p className="text-xs text-[#F5B700] font-semibold">
                        {lang === 'ar' ? t.roleAr : t.roleEn}
                      </p>
                      <p className="text-sm text-[#D8D8D8] leading-relaxed">
                        {lang === 'ar' ? t.bioAr : t.bioEn}
                      </p>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}
    </div>
  );
}
