import { ArrowLeft, ArrowRight, Flame, Snowflake, Waves } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MediaImage } from '../components/MediaImage';
import { ParallaxFrame, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useApp } from '../context/AppContext';
import { UPLOADED_MEDIA } from '../data/defaults';

export function TransformationsView() {
  const { lang, isRtl, navigate } = useApp();
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const pillars = [
    {
      icon: Flame,
      titleAr: 'الساونا الخشبية',
      titleEn: 'Sauna',
      itemsAr: [
        'تحسين الدورة الدموية',
        'تنقية الجسم وإزالة السموم',
        'إرخاء شد العضلات بعد التمرين',
        'تعزيز الاسترخاء وجودة النوم',
      ],
      itemsEn: [
        'Improves circulation',
        'Detoxifies the body',
        'Relieves muscle tension',
        'Promotes relaxation & sleep quality',
      ],
    },
    {
      icon: Waves,
      titleAr: 'غرفة البخار',
      titleEn: 'Steam Room',
      itemsAr: [
        'تنظيف البشرة وتنقية المسام',
        'دعم صحة الجهاز التنفسي',
        'تخفيف التوتر والإجهاد',
        'تعزيز المناعة وترطيب البشرة',
      ],
      itemsEn: [
        'Cleanses skin & pores',
        'Improves respiratory health',
        'Relieves stress',
        'Boosts immunity & hydrates skin',
      ],
    },
    {
      icon: Snowflake,
      titleAr: 'الحوض البارد (Cold Bath)',
      titleEn: 'Cold Bath',
      itemsAr: [
        'تقليل آلام وإجهاد العضلات',
        'تسريع التعافي بعد التمارين القوية',
        'تقوية التركيز والصلابة الذهنية',
        'تنشيط الدورة الدموية ورفع الطاقة',
      ],
      itemsEn: [
        'Reduces muscle soreness',
        'Speeds up recovery',
        'Improves mental toughness',
        'Boosts circulation, energy & focus',
      ],
    },
  ];

  return (
    <div className="bg-[#070708]">
      <PageHeader
        pageLabelAr="الاستشفاء والسبا"
        pageLabelEn="Recovery Suite"
        headlineAr="الانضباط يبني الجسم"
        headlineEn="RECOVERY BUILDS"
        highlightAr="والاستشفاء يصنع البطل."
        highlightEn="THE CHAMPION."
        subtitleAr="استفد من منطقة الاستشفاء المتكاملة في VIP GYM أم صلال علي — الساونا الخشبية، غرفة البخار، والحوض البارد — لاستعادة طاقتك بعد كل تمرين."
        subtitleEn="Recover, refresh, and perform with our Sauna, Steam Room, and Cold Bath suite at Building 87, Street 870, Zone 71, Umm Salal Ali."
      />

      <section className="relative py-16 lg:py-24 border-b border-white/[0.07] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 vip-gold-glow vip-ambient-drift opacity-75"
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <Reveal direction="scale" className="lg:col-span-6">
            <ParallaxFrame offset={16}>
              <div className="rounded-2xl vip-card p-2.5 sm:p-3.5 shadow-2xl">
                <MediaImage
                  src={UPLOADED_MEDIA.saunaRoom}
                  alt={
                    lang === 'ar'
                      ? 'غرفة الساونا الخشبية داخل VIP GYM أم صلال علي'
                      : 'Cedar wood sauna room inside VIP GYM Umm Salal Ali'
                  }
                  preserveFull
                  className="aspect-[4/4] w-full rounded-xl"
                />
              </div>
            </ParallaxFrame>
          </Reveal>

          <Reveal direction="scale" delay={0.12} className="lg:col-span-6">
            <ParallaxFrame offset={-12}>
              <div className="rounded-2xl vip-card p-2.5 sm:p-3.5 shadow-2xl">
                <MediaImage
                  src={UPLOADED_MEDIA.recoveryPoster}
                  alt={
                    lang === 'ar'
                      ? 'بوستر الساونا وغرفة البخار والحوض البارد الرسمي في VIP GYM'
                      : 'Official VIP GYM poster for Sauna, Steam Room & Cold Bath'
                  }
                  preserveFull
                  className="aspect-[4/5] w-full rounded-xl"
                />
              </div>
            </ParallaxFrame>
          </Reveal>
        </div>
      </section>

      <section className="relative py-16 lg:py-24 bg-[#0B0B0F] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 vip-red-ambient vip-ambient-drift opacity-35"
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6" stagger={0.09}>
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isGold = idx === 1;
              return (
                <StaggerItem key={pillar.titleEn}>
                  <article className="rounded-2xl vip-card p-7 sm:p-8 space-y-6 flex flex-col h-full shadow-xl hover:border-white/20 hover:-translate-y-1 transition-all">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                          isGold
                            ? 'bg-[#F5B700]/10 border-[#F5B700]/25 text-[#F5B700]'
                            : 'bg-[#E11D2E]/10 border-[#E11D2E]/25 text-[#E11D2E]'
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="font-mono text-xs text-white/35 tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                      {lang === 'ar' ? pillar.titleAr : pillar.titleEn}
                    </h2>
                    <ul className="space-y-3 text-sm text-[#D8D8D8] leading-relaxed">
                      {(lang === 'ar' ? pillar.itemsAr : pillar.itemsEn).map((line) => (
                        <li key={line} className="flex items-start gap-3">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F5B700] mt-2 shrink-0" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          <Reveal className="rounded-2xl vip-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5 shadow-xl">
            <p className="text-sm text-[#D8D8D8] max-w-xl leading-relaxed">
              {lang === 'ar'
                ? 'الموقع: مبنى رقم 87، شارع 870، المنطقة 71 — تواصل معنا لمعرفة باقات الاستشفاء.'
                : 'Building 87, Street 870, Zone 71 — contact us for recovery suite membership access.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('memberships')}
              className="inline-flex items-center gap-2 rounded-xl vip-btn-primary px-7 py-3.5 text-sm font-bold min-h-[48px] cursor-pointer"
            >
              <span>{lang === 'ar' ? 'استفسر عن الاشتراكات' : 'Inquire About Access'}</span>
              <Arrow className="w-4 h-4" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
