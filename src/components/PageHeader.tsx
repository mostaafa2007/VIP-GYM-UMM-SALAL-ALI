import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UPLOADED_MEDIA } from '../data/defaults';

interface PageHeaderProps {
  pageLabelAr: string;
  pageLabelEn: string;
  headlineAr: string;
  headlineEn: string;
  highlightAr?: string;
  highlightEn?: string;
  subtitleAr: string;
  subtitleEn: string;
}

export function PageHeader({
  pageLabelAr,
  pageLabelEn,
  headlineAr,
  headlineEn,
  highlightAr,
  highlightEn,
  subtitleAr,
  subtitleEn,
}: PageHeaderProps) {
  const { lang, isRtl, navigate } = useApp();
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section className="relative pt-28 pb-14 sm:pt-36 sm:pb-20 overflow-hidden bg-[#0A0A0D] border-b border-white/[0.07]">
      <img
        src={UPLOADED_MEDIA.exterior}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[center_26%] opacity-[0.2] contrast-[1.1] saturate-[0.9]"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070708]/78 via-[#070708]/72 to-[#070708]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 vip-hero-glow vip-ambient-drift opacity-80"
        aria-hidden="true"
      />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-2 text-xs text-[#9898A3] mb-6"
        >
          <button
            type="button"
            onClick={() => navigate('home')}
            className="hover:text-white transition-colors"
          >
            {lang === 'ar' ? 'الرئيسية' : 'Home'}
          </button>
          <Chevron className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
          <span className="text-[#F5B700] font-medium">
            {lang === 'ar' ? pageLabelAr : pageLabelEn}
          </span>
        </motion.div>

        <div className="max-w-4xl space-y-5">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-extrabold text-white leading-[1.06]"
            style={{
              fontSize:
                lang === 'ar'
                  ? 'clamp(2.15rem, 5vw, 3.85rem)'
                  : 'clamp(2.5rem, 6vw, 4.75rem)',
              textWrap: 'balance',
            }}
          >
            {lang === 'ar' ? headlineAr : headlineEn}{' '}
            {(lang === 'ar' ? highlightAr : highlightEn) && (
              <span className="text-[#E11D2E]">
                {lang === 'ar' ? highlightAr : highlightEn}
              </span>
            )}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="text-base sm:text-lg text-[#D8D8DE]/85 leading-relaxed max-w-2xl"
          >
            {lang === 'ar' ? subtitleAr : subtitleEn}
          </motion.p>
        </div>
      </div>
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`vip-divider-accent absolute bottom-0 inset-x-0 ${
          isRtl ? 'origin-right' : 'origin-left'
        }`}
      />
    </section>
  );
}
