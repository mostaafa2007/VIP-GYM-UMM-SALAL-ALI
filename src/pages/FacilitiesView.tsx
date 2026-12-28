import {
  Activity,
  Car,
  Clock,
  Droplets,
  Dumbbell,
  Layers,
  Lock,
  Shield,
  Shirt,
  Wifi,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MediaImage } from '../components/MediaImage';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useApp } from '../context/AppContext';
import { DEFAULT_FACILITIES, UPLOADED_MEDIA } from '../data/defaults';

const ICONS = {
  shield: Shield,
  dumbbell: Dumbbell,
  activity: Activity,
  layers: Layers,
  car: Car,
  wifi: Wifi,
  lock: Lock,
  shirt: Shirt,
  droplets: Droplets,
};

export function FacilitiesView() {
  const { lang, settings, navigate } = useApp();
  const zones = DEFAULT_FACILITIES.filter((f) => f.isTrainingZone);
  const amenities = DEFAULT_FACILITIES.filter((f) => !f.isTrainingZone);

  return (
    <div className="bg-[#070708]">
      <PageHeader
        pageLabelAr="المرافق"
        pageLabelEn="Facilities"
        headlineAr="مرافق"
        headlineEn="OUR"
        highlightAr="النادي."
        highlightEn="FACILITIES."
        subtitleAr="عرض تفصيلي لمرافق ومناطق التدريب والاستشفاء الفعلية في VIP GYM أم صلال علي، قطر (الطابق الثاني مقابل الميرة هايبرماركت)."
        subtitleEn="Dedicated overview of the real training zones and recovery facilities inside VIP GYM Umm Salal Ali, Qatar (2nd Floor, Opp. Al Meera)."
      />

      <section className="py-16 sm:py-20 lg:py-28 border-b border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14 sm:space-y-16">
          {zones.map((zone, idx) => (
            <Reveal
              key={zone.id}
              direction={idx % 2 === 0 ? 'up' : 'scale'}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-14 sm:pb-16 border-b border-white/[0.07] last:pb-0 last:border-b-0"
            >
              <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                {zone.imageUrl && (
                  <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
                    <MediaImage
                      src={zone.imageUrl}
                      alt={lang === 'ar' ? zone.nameAr : zone.nameEn}
                      className="aspect-[16/10] w-full"
                    />
                  </div>
                )}
              </div>
              <div className={`lg:col-span-5 space-y-4 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <span className="font-mono text-xs text-[#F5B700] ltr-inline">{zone.index}.</span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                  {lang === 'ar' ? zone.nameAr : zone.nameEn}
                </h2>
                <p className="text-sm sm:text-base text-[#D8D8D8] leading-relaxed">
                  {lang === 'ar' ? zone.descAr : zone.descEn}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-24 bg-[#0B0B0F] border-b border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <Reveal>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {lang === 'ar' ? 'الخدمات والمرافق المساندة' : 'MEMBER AMENITIES'}
            </h2>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" stagger={0.07}>
            {amenities.map((item) => {
              const Icon = ICONS[item.icon];
              return (
                <StaggerItem key={item.id}>
                  <article className="p-6 sm:p-7 rounded-2xl vip-card space-y-4 h-full hover:-translate-y-1 transition-transform">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#F5B700] ltr-inline">{item.index}.</span>
                      <Icon className="w-5 h-5 text-[#E11D2E]" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {lang === 'ar' ? item.nameAr : item.nameEn}
                    </h3>
                    <p className="text-sm text-[#D8D8DE]/80 leading-relaxed">
                      {lang === 'ar' ? item.descAr : item.descEn}
                    </p>
                  </article>
                </StaggerItem>
              );
            })}

            <StaggerItem>
              <article className="p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-[#1C1013] to-[#111115] border border-[#E11D2E]/35 space-y-4 h-full hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#F5B700] ltr-inline">10.</span>
                  <Clock className="w-5 h-5 text-[#F5B700]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5B700]">
                  {lang === 'ar' ? settings.openingHoursAr : settings.openingHoursEn}
                </h3>
                <p className="text-sm text-[#D8D8D8] leading-relaxed">
                  {settings.hoursConfirmed
                    ? lang === 'ar'
                      ? 'ساعات عمل مؤكدة لفرع أم صلال علي.'
                      : 'Confirmed operating hours for Umm Salal Ali branch.'
                    : lang === 'ar'
                      ? settings.hoursNoteAr
                      : settings.hoursNoteEn}
                </p>
              </article>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal direction="scale" className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-white/[0.08] p-2 bg-[#111115] max-w-md mx-auto shadow-2xl">
              <MediaImage
                src={UPLOADED_MEDIA.recoveryPoster}
                alt={lang === 'ar' ? 'ملصق قسم الاستشفاء في VIP GYM' : 'Official VIP GYM recovery poster'}
                preserveFull
                className="aspect-[4/5] w-full rounded-xl"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {lang === 'ar' ? 'الاستشفاء المتكامل بعد التمرين' : 'COMPLETE RECOVERY SUITE'}
            </h2>
            <p className="text-sm sm:text-base text-[#D8D8DE]/85 leading-relaxed max-w-xl">
              {lang === 'ar'
                ? 'بالإضافة إلى صالات أجهزة Evo و Precor والمضمار الأحمر وساحة الملاكمة، يوفر VIP GYM أم صلال علي مرافق استشفاء تشمل الساونا، غرفة البخار، والحوض البارد.'
                : 'Alongside Evo & Precor strength halls, red functional turf, and our Octagon boxing zone, VIP GYM Umm Salal Ali includes sauna, steam room, and cold bath recovery.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-7 py-3.5 rounded-xl text-sm font-bold vip-btn-primary min-h-[48px]"
            >
              {lang === 'ar' ? 'تأكد من الساعات وتواصل معنا' : 'Confirm Hours & Visit'}
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
