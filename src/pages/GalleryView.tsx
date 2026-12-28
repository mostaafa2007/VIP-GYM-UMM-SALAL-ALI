import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PageHeader } from '../components/PageHeader';
import { MediaImage } from '../components/MediaImage';
import { useApp } from '../context/AppContext';
import { GALLERY_CATEGORIES, type GalleryCategoryKey, type GalleryImageDoc } from '../data/defaults';

interface GalleryViewProps {
  onInspect: (item: GalleryImageDoc, list: GalleryImageDoc[]) => void;
}

export function GalleryView({ onInspect }: GalleryViewProps) {
  const { lang, gallery } = useApp();
  const [selected, setSelected] = useState<'All' | GalleryCategoryKey>('All');

  const filtered = useMemo(() => {
    if (selected === 'All') return gallery;
    return gallery.filter((g) => g.category === selected);
  }, [gallery, selected]);

  return (
    <div className="bg-[#070708]">
      <PageHeader
        pageLabelAr="المعرض"
        pageLabelEn="Gallery"
        headlineAr="معرض"
        headlineEn="PHOTO"
        highlightAr="الصور."
        highlightEn="GALLERY."
        subtitleAr="صور حقيقية لفرع VIP GYM UMM SALAL ALI في أم صلال علي، قطر — اضغط على أي صورة لعرضها بالحجم الكامل والتنقل بينها."
        subtitleEn="Authentic photographs from VIP GYM Umm Salal Ali, Qatar — click any image to open the full-screen lightbox viewer."
      />

      <div className="border-b border-white/[0.08] bg-[#09090C]/90 backdrop-blur-xl sticky top-16 sm:top-[74px] z-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max" role="tablist">
            {GALLERY_CATEGORIES.map((cat) => {
              const isActive = selected === cat.key;
              const count =
                cat.key === 'All'
                  ? gallery.length
                  : gallery.filter((i) => i.category === cat.key).length;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelected(cat.key)}
                  className={`relative rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer border ${
                    isActive
                      ? 'border-[#E11D2E] text-white'
                      : 'bg-white/[0.04] border-white/[0.08] text-[#D8D8D8] hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="gallery-active-tab"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-[7px] bg-[#E11D2E] shadow-md shadow-[#E11D2E]/25"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{lang === 'ar' ? cat.labelAr : cat.labelEn}</span>
                  <span
                    className={`relative z-10 font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-white/90' : 'text-[#9A9A9A]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((item) => {
                const catMeta = GALLERY_CATEGORIES.find((c) => c.key === item.category);
                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="rounded-2xl vip-card overflow-hidden flex flex-col shadow-xl hover:border-white/25 transition-colors group"
                  >
                    <MediaImage
                      src={item.imageUrl}
                      alt={lang === 'ar' ? item.titleAr : item.titleEn}
                      preserveFull={!item.isBranchPhoto}
                      onInspect={() => onInspect(item, filtered)}
                      showInspectHint
                      className="aspect-[4/3] w-full"
                    />
                    <div className="p-5 sm:p-6 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#9A9A9A]">
                        <span className="text-[#F5B700] font-medium">
                          {catMeta ? (lang === 'ar' ? catMeta.labelAr : catMeta.labelEn) : item.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.isBranchPhoto
                            ? lang === 'ar'
                              ? 'صورة الفرع'
                              : 'Branch photo'
                            : lang === 'ar'
                              ? 'مادة رسمية'
                              : 'Official graphic'}
                        </span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white group-hover:text-[#F5B700] transition-colors">
                        {lang === 'ar' ? item.titleAr : item.titleEn}
                      </h3>
                      <p className="text-xs text-[#CFCFCF] leading-relaxed">
                        {lang === 'ar' ? item.captionAr : item.captionEn}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
