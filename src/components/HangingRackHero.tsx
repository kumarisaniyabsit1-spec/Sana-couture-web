import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Category, Product } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';
import CouturePhotoRing from './CouturePhotoRing';

interface HangingRackHeroProps {
  categories: Category[];
  products: Product[];
  onSelectCollection: (slug: string) => void;
  onInspectProduct: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onNavigate: (path: string) => void;
  onReplayZipper: () => void;
}

export default function HangingRackHero({
  categories,
  products,
  onSelectCollection,
  onInspectProduct,
  onSelectProduct,
  onNavigate,
  onReplayZipper,
}: HangingRackHeroProps) {
  const [activeCollection, setActiveCollection] = useState<string>('all');
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const filteredProducts = useMemo(() => {
    return activeCollection === 'all'
      ? products
      : products.filter((p) => p.categorySlug === activeCollection);
  }, [products, activeCollection]);

  const rackProducts = useMemo(() => {
    return filteredProducts.slice(0, 8);
  }, [filteredProducts]);

  const activeCategoryObj = categories.find((c) => c.slug === activeCollection);

  return (
    <section
      aria-label="Collections and Couture Garment Rack"
      className="relative overflow-hidden border-b border-[#29232B]/10 bg-gradient-to-b from-[#FAF7F4] via-[#F7F2EC] to-[#E9DFF2]/40"
    >
      <div className="mx-auto max-w-[1320px] px-5 pt-8 pb-12 md:px-8 md:pt-12 md:pb-16">
        {/* Top Editorial Row: Collection First (Zero size buttons in Hero!) */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
              <span>Sana Couture · 24 Atelier Silhouettes</span>
            </div>
            <h1 className="mt-2 font-editorial text-4xl font-semibold leading-[1.04] tracking-tight text-[#29232B] sm:text-5xl lg:text-[62px]">
              Atelier Ring &amp; Rail
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#29232B]/75 sm:text-base">
              Choose a collection first, drag to spin the 360° Couture Ring, or click any hanging
              dress on the rail to inspect its drape and sizing below.
            </p>
          </motion.div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/budget-finder')}
              className="inline-flex items-center gap-2 rounded-sm bg-[#6B233F] px-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF7F4] transition-colors hover:bg-[#52192F] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Budget Finder</span>
            </button>
            <button
              type="button"
              onClick={onReplayZipper}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#29232B]/20 bg-[#FAF7F4] px-4 py-2.5 text-xs font-medium text-[#29232B] transition-colors hover:border-[#6B233F] hover:text-[#6B233F] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay Zipper</span>
            </button>
          </div>
        </div>

        {/* Collection Tabs FIRST */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter garment rack by collection"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCollection === 'all'}
              onClick={() => setActiveCollection('all')}
              className={`rounded-sm px-4 py-2 text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeCollection === 'all'
                  ? 'bg-[#6B233F] text-[#FAF7F4] shadow-sm'
                  : 'border border-[#29232B]/15 bg-[#FAF7F4] text-[#29232B]/80 hover:border-[#6B233F]'
              }`}
            >
              All Collections ({products.length})
            </button>
            {categories.map((cat) => {
              const count = products.filter((p) => p.categorySlug === cat.slug).length;
              const isSelected = activeCollection === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCollection(cat.slug)}
                  className={`rounded-sm px-4 py-2 text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#6B233F] text-[#FAF7F4] shadow-sm'
                      : 'border border-[#29232B]/15 bg-[#FAF7F4] text-[#29232B]/80 hover:border-[#6B233F]'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          {activeCategoryObj && (
            <button
              type="button"
              onClick={() => onSelectCollection(activeCategoryObj.slug)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B233F] hover:underline underline-offset-4 cursor-pointer"
            >
              <span>Open {activeCategoryObj.name} Page</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* 3D Curved Panoramic Couture Ring (Page 2 after Zipper Entrance) */}
        <div className="mt-6">
          <CouturePhotoRing products={filteredProducts} onSelectProduct={onSelectProduct} />
        </div>

        {/* Interactive Hanging Couture Garment Rack */}
        <div className="relative mt-10 rounded-sm border border-[#29232B]/10 bg-[#FAF7F4]/85 px-4 pt-10 pb-7 sm:px-8">
          {/* Sleek Metallic Brass Garment Rail */}
          <div className="relative mx-auto mb-1 h-2 w-full rounded-full bg-gradient-to-r from-[#8C6D3F] via-[#DFC79A] to-[#8C6D3F] shadow-sm">
            <span className="absolute -left-1.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-[#6B233F] border border-[#DFC79A]" />
            <span className="absolute -right-1.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-[#6B233F] border border-[#DFC79A]" />
          </div>

          {/* Hanging Dresses Row */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCollection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-4 lg:grid-cols-8"
            >
              {rackProducts.map((product, idx) => {
                const isHovered = hoveredId === product.id;
                return (
                  <motion.button
                    key={product.id}
                    type="button"
                    onClick={() => onInspectProduct(product)}
                    onMouseEnter={() => setHoveredId(product.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(product.id)}
                    onBlur={() => setHoveredId(null)}
                    initial={{ opacity: 0, y: 12, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
                    animate={{
                      opacity: 1,
                      y: isHovered ? -6 : 0,
                      rotate: isHovered ? 0 : idx % 2 === 0 ? -0.6 : 0.6,
                      scale: isHovered ? 1.04 : 1,
                    }}
                    transition={{
                      duration: 0.28,
                      delay: idx * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ transformOrigin: 'top center' }}
                    className="group relative flex flex-col items-center text-center cursor-pointer focus-visible:outline-none"
                  >
                    {/* Brass Hanger Hook */}
                    <svg
                      width="36"
                      height="24"
                      viewBox="0 0 36 24"
                      fill="none"
                      aria-hidden="true"
                      className="-mt-3.5 text-[#A6844E] transition-colors group-hover:text-[#6B233F]"
                    >
                      <path
                        d="M18 2C18 0.9 19 0 20 0C21.2 0 22 1 22 2.2C22 3.8 18 4.8 18 7.5V9M18 9L4 19.5C3.2 20.1 3.6 21.5 4.6 21.5H31.4C32.4 21.5 32.8 20.1 32 19.5L18 9Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                    {/* Hanging Garment Card */}
                    <div
                      className={`relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#F4EFE9] transition-shadow duration-300 ${
                        isHovered
                          ? 'ring-2 ring-[#6B233F] shadow-xl'
                          : 'ring-1 ring-[#29232B]/10 shadow-sm'
                      }`}
                    >
                      <img
                        src={safeImageUrl(product.imageUrl)}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#29232B]/75 via-[#29232B]/25 to-transparent p-2 text-left text-[#FAF7F4]">
                        <p className="truncate text-[10px] font-medium text-[#E9DFF2]">
                          {product.categoryName}
                        </p>
                        <p className="truncate text-[11px] font-semibold tabular-nums">
                          {formatPKR(product.price)}
                        </p>
                      </div>
                    </div>

                    <span className="mt-2 line-clamp-1 text-[11px] font-medium text-[#29232B]/80 group-hover:text-[#6B233F]">
                      {product.name}
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>

          <p className="mt-5 text-center text-xs text-[#29232B]/60">
            Click any dress on the rail to inspect it in the Atelier Lookbook below
          </p>
        </div>
      </div>
    </section>
  );
}
