import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GALLERY_CATEGORIES, type GalleryImageDoc } from '../data/defaults';

interface BilingualLightboxProps {
  items: GalleryImageDoc[];
  activeId: string | null;
  onClose: () => void;
  onSelect: (id: string) => void;
}

export function BilingualLightbox({
  items,
  activeId,
  onClose,
  onSelect,
}: BilingualLightboxProps) {
  const { lang, isRtl } = useApp();
  const activeIndex = activeId ? items.findIndex((i) => i.id === activeId) : -1;
  const active = activeIndex >= 0 ? items[activeIndex] : null;

  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && items.length > 1) {
        const delta = isRtl ? -1 : 1;
        onSelect(items[(activeIndex + delta + items.length) % items.length].id);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        const delta = isRtl ? 1 : -1;
        onSelect(items[(activeIndex + delta + items.length) % items.length].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [active, activeIndex, items, isRtl, onClose, onSelect]);

  const catLabel = active
    ? GALLERY_CATEGORIES.find((c) => c.key === active.category)
    : null;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#070708]/95 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ar' ? active.titleAr : active.titleEn}
          onClick={onClose}
        >
          <div
            className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/[0.08]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-xs text-[#D8D8DE] min-w-0">
              <span className="font-mono tabular-nums text-[#F5B700] ltr-inline">
                {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span className="truncate">
                {catLabel ? (lang === 'ar' ? catLabel.labelAr : catLabel.labelEn) : active.category}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-white/[0.04] text-white hover:bg-[#E11D2E] hover:border-[#E11D2E] transition-colors"
              aria-label={lang === 'ar' ? 'إغلاق المعاينة' : 'Close preview'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center px-4 sm:px-14 py-6 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onSelect(items[(activeIndex - 1 + items.length) % items.length].id)
                }
                className={`absolute ${
                  isRtl ? 'right-3 sm:right-6' : 'left-3 sm:left-6'
                } z-10 inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#141418]/90 backdrop-blur-md border border-white/15 text-white hover:bg-[#E11D2E] hover:border-[#E11D2E] transition-colors`}
                aria-label={lang === 'ar' ? 'الصورة السابقة' : 'Previous image'}
              >
                {isRtl ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </button>
            )}

            <motion.img
              key={active.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              src={active.imageUrl}
              alt={lang === 'ar' ? active.titleAr : active.titleEn}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
            />

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onSelect(items[(activeIndex + 1) % items.length].id)}
                className={`absolute ${
                  isRtl ? 'left-3 sm:left-6' : 'right-3 sm:right-6'
                } z-10 inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#141418]/90 backdrop-blur-md border border-white/15 text-white hover:bg-[#E11D2E] hover:border-[#E11D2E] transition-colors`}
                aria-label={lang === 'ar' ? 'الصورة التالية' : 'Next image'}
              >
                {isRtl ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </button>
            )}
          </div>

          <div
            className="px-5 py-4 border-t border-white/[0.08] bg-[#0B0B0E]/90 backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">
                  {lang === 'ar' ? active.titleAr : active.titleEn}
                </h3>
                <p className="text-sm text-[#D8D8DE]/85 mt-0.5">
                  {lang === 'ar' ? active.captionAr : active.captionEn}
                </p>
              </div>
              <span className="text-xs text-[#9898A3] whitespace-nowrap shrink-0">
                {active.isBranchPhoto
                  ? lang === 'ar'
                    ? 'صورة حقيقية للفرع'
                    : 'Actual branch photograph'
                  : lang === 'ar'
                    ? 'مادة رسمية مرفقة'
                    : 'Official brand material'}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
