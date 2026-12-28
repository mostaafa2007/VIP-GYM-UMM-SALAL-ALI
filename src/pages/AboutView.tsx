import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MediaImage } from '../components/MediaImage';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useApp } from '../context/AppContext';
import { DEFAULT_FACILITIES, UPLOADED_MEDIA } from '../data/defaults';

export function AboutView() {
  const { lang, isRtl, navigate } = useApp();
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const pillars = [
    {
      index: '01',
      titleAr: 'فلسفتنا التدريبية',
      titleEn: 'Our Philosophy',
      bodyAr: 'الانضباط اليومي، القوة، التركيز، والاستمرارية — هذه هي الركائز التي نعتمد عليها في VIP GYM أم صلال علي.',
      bodyEn: 'Strength, conditioning, focus, and discipline — built consistently every day at VIP GYM Umm Salal Ali.',
    },
    {
      index: '02',
      titleAr: 'بيئة التدريب',
      titleEn: 'Our Training Environment',
      bodyAr: 'صالات أجهزة Evo و Precor، منطقة كارديو حديثة، مضمار كروس فت أحمر بإضاءة طبيعية، وساحة ملاكمة احترافية.',
      bodyEn: 'Evo & Precor strength halls, smart touchscreen treadmills, daylit red functional turf, and an Octagon boxing studio.',
    },
    {
      index: '03',
      titleAr: 'الملاكمة واللياقة القتالية',
      titleEn: 'Boxing & Combat Conditioning',
      bodyAr: 'أكياس ملاكمة ثقيلة وهيكل Octagon مخصص لتمارين الملاكمة والكيك بوكسينج وتطوير السرعة واللياقة.',
      bodyEn: 'Heavy hanging bags and an Octagon rig designed for boxing, kickboxing, agility, and power output.',
    },
    {
      index: '04',
      titleAr: 'الاستشفاء المتكامل',
      titleEn: 'Full Recovery Suite',
      bodyAr: 'ساونا خشبية، غرفة بخار، وحوض بارد لاستعادة النشاط وتقليل إجهاد العضلات بعد كل حصة تدريبية.',
      bodyEn: 'Cedar sauna, steam room, and cold bath suite to recover faster and restore energy after hard sessions.',
    },
  ];

  return (
    <div className="bg-[#070708]">
      <PageHeader
        pageLabelAr="عن النادي"
        pageLabelEn="About Us"
        headlineAr="أقوى كل يوم."
        headlineEn="STRONGER"
        highlightAr="أفضل في كل شيء."
        highlightEn="EVERY DAY."
        subtitleAr="تعرف على VIP GYM UMM SALAL ALI — مبنى رقم 87، شارع 870، المنطقة 71، مقابل الميرة هايبرماركت (الطابق الثاني)."
        subtitleEn="An authentic look inside VIP GYM UMM SALAL ALI — Building 87, Street 870, Zone 71, opp. Al Meera Hypermarket, 2nd Floor."
      />

      <section className="py-16 sm:py-20 lg:py-28 border-b border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <Reveal direction={isRtl ? 'left' : 'right'} className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {lang === 'ar' ? 'لماذا تختار VIP GYM؟' : 'WHY CHOOSE VIP GYM?'}
            </h2>
            <p className="text-sm sm:text-base text-[#D8D8DE]/85 leading-relaxed">
              {lang === 'ar'
                ? 'يوفر فرع أم صلال علي تجربة تدريبية متكاملة تجمع بين صالات أجهزة القوة والأوزان الحرة، أجهزة الجري الذكية، مضمار التدريب الوظيفي، الملاكمة، وقسم استشفاء متكامل.'
                : 'Our Umm Salal Ali club combines dedicated strength and cardio halls, a red functional turf track, boxing facilities, personal coaching, and a recovery suite all on one floor.'}
            </p>
            <p className="text-sm sm:text-base text-[#D8D8DE]/85 leading-relaxed">
              {lang === 'ar'
                ? 'جميع الصور والمرافق المعروضة في هذا الموقع حقيقية ومأخوذة مباشرة من فرع VIP GYM أم صلال علي.'
                : 'Every photograph and facility shown across this website reflects real spaces and official materials from VIP GYM Umm Salal Ali.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('facilities')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold vip-btn-primary min-h-[48px]"
            >
              <span>{lang === 'ar' ? 'استكشف المرافق' : 'Explore Facilities'}</span>
              <Arrow className="w-4 h-4" />
            </button>
          </Reveal>
          <Reveal direction="scale" delay={0.1} className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
              <MediaImage
                src={UPLOADED_MEDIA.reception}
                alt={lang === 'ar' ? 'استقبال VIP GYM أم صلال علي' : 'VIP GYM Umm Salal Ali reception'}
                className="aspect-[4/3.6] sm:aspect-[4/4] w-full"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-24 bg-[#0B0B0F] border-b border-white/[0.07]">
        <StaggerGrid className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 sm:grid-cols-2 gap-5" stagger={0.08}>
          {pillars.map((p) => (
            <StaggerItem key={p.index}>
              <div className="p-7 sm:p-10 rounded-2xl vip-card space-y-3 h-full hover:-translate-y-1 transition-transform">
                <span className="font-mono text-xs text-[#F5B700] ltr-inline">{p.index}.</span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {lang === 'ar' ? p.titleAr : p.titleEn}
                </h3>
                <p className="text-sm sm:text-base text-[#D8D8DE]/85 leading-relaxed">
                  {lang === 'ar' ? p.bodyAr : p.bodyEn}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <Reveal direction="scale" className="md:col-span-5 rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
            <MediaImage
              src={UPLOADED_MEDIA.octagonBoxing}
              alt={lang === 'ar' ? 'هيكل Octagon ومنطقة الملاكمة' : 'Octagon rig and boxing area'}
              className="h-full min-h-[300px] sm:min-h-[360px]"
            />
          </Reveal>
          <Reveal direction={isRtl ? 'right' : 'left'} delay={0.1} className="md:col-span-7 flex flex-col gap-5">
            <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
              <MediaImage
                src={UPLOADED_MEDIA.exterior}
                alt={lang === 'ar' ? 'واجهة VIP GYM أم صلال علي ومواقف السيارات' : 'VIP GYM Umm Salal Ali building exterior and parking'}
                className="aspect-[16/7]"
              />
            </div>
            <div className="p-7 rounded-2xl vip-card space-y-2.5 flex-1 flex flex-col justify-center">
              <h3 className="font-display text-2xl font-bold text-white">
                {lang === 'ar' ? 'المرافق المعتمدة' : 'Confirmed Branch Facilities'}
              </h3>
              <p className="text-sm text-[#D8D8DE]/85 leading-relaxed">
                {DEFAULT_FACILITIES.map((f) => (lang === 'ar' ? f.nameAr : f.nameEn)).join(' · ')}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
