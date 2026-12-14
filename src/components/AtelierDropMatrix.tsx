import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Category } from '../types/store';
import { safeImageUrl } from '../utils/format';

interface AtelierDropMatrixProps {
  categories: Category[];
  onNavigate: (path: string) => void;
}

export default function AtelierDropMatrix({
  categories,
  onNavigate,
}: AtelierDropMatrixProps) {
  const [lookIndex, setLookIndex] = useState(0);

  const lookCategories = categories.slice(0, 4);
  const activeLook = lookCategories[lookIndex] ?? lookCategories[0];

  return (
    <section
      aria-label="Atelier Lookbook"
      className="mx-auto max-w-[1320px] px-5 py-16 md:px-8 md:py-24"
    >
      {/* Editorial Typography Statement */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-4xl"
      >
        <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
          The Atelier Standard
        </p>
        <h2 className="mt-3 font-editorial text-4xl font-semibold leading-[1.08] text-[#29232B] sm:text-5xl md:text-6xl">
          We craft heirloom couture for quiet confidence — small-batch silhouettes, tailored to endure.
        </h2>
      </motion.div>

      {/* Lookbook Split Reel (01-04) */}
      {activeLook && (
        <div className="mt-14 overflow-hidden rounded-sm bg-[#E9DFF2]/65">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
                    Collection Editorial
                  </span>
                  <span className="font-editorial text-5xl font-semibold text-[#6B233F]/25 tabular-nums">
                    0{lookIndex + 1}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeLook.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 14 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="mt-6 font-editorial text-4xl font-semibold text-[#29232B] sm:text-5xl">
                      {activeLook.name}
                    </h3>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-[#29232B]/75">
                      {activeLook.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#29232B]/10 pt-6">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLookIndex(
                        (prev) => (prev - 1 + lookCategories.length) % lookCategories.length,
                      )
                    }
                    aria-label="Previous lookbook collection"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#29232B]/20 bg-[#FAF7F4] text-[#29232B] hover:border-[#6B233F] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLookIndex((prev) => (prev + 1) % lookCategories.length)}
                    aria-label="Next lookbook collection"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#29232B]/20 bg-[#FAF7F4] text-[#29232B] hover:border-[#6B233F] cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/${activeLook.slug}`)}
                  className="inline-flex items-center gap-2 rounded-sm bg-[#6B233F] px-5 py-2.5 text-xs font-medium text-[#FAF7F4] hover:bg-[#52192F] cursor-pointer"
                >
                  <span>Explore {activeLook.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative min-h-[380px] overflow-hidden bg-[#F4EFE9] lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeLook.imageUrl}
                  src={safeImageUrl(activeLook.imageUrl)}
                  alt={activeLook.name}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full object-cover object-top"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
