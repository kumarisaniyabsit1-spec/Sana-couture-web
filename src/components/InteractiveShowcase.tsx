import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Maximize2, Plus, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Product } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';

interface InteractiveShowcaseProps {
  products: Product[];
  selectedProductId?: number | null;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

const COLLECTION_TABS = [
  { key: 'all', label: 'All Silhouettes' },
  { key: 'bridal', label: 'Bridal' },
  { key: 'party-wear', label: 'Party Wear' },
  { key: 'formal', label: 'Formal' },
  { key: 'casual', label: 'Casual' },
];

export default function InteractiveShowcase({
  products,
  selectedProductId,
  onSelectProduct,
  onQuickAdd,
}: InteractiveShowcaseProps) {
  const [collectionTab, setCollectionTab] = useState('all');
  const [activeId, setActiveId] = useState<number | null>(selectedProductId ?? null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [zoomedView, setZoomedView] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (selectedProductId) {
      setActiveId(selectedProductId);
      setCollectionTab('all');
    }
  }, [selectedProductId]);

  const filteredProducts = useMemo(() => {
    if (collectionTab === 'all') return products;
    return products.filter((p) => p.categorySlug === collectionTab);
  }, [products, collectionTab]);

  const activeProduct = useMemo(() => {
    if (filteredProducts.length === 0) return products[0] ?? null;
    const found = filteredProducts.find((p) => p.id === activeId);
    return found ?? filteredProducts[0];
  }, [filteredProducts, activeId, products]);

  if (!activeProduct) return null;

  const availableSizes = activeProduct.sizes.length > 0 ? activeProduct.sizes : ['S', 'M', 'L'];
  const effectiveSize = availableSizes.includes(selectedSize) ? selectedSize : availableSizes[0];

  const handleAdd = () => {
    onQuickAdd(activeProduct, effectiveSize);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <section
      id="couture-showcase"
      aria-label="Atelier Couture Showcase"
      className="mx-auto max-w-[1320px] px-5 py-16 md:px-8 md:py-20"
    >
      {/* Top Bar: Collection Filter Tabs */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#29232B]/10 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
            Atelier Lookbook
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#29232B] md:text-5xl">
            Silhouettes &amp; Craftsmanship
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter showcase by collection"
          className="flex flex-wrap items-center gap-2"
        >
          {COLLECTION_TABS.map((tab) => {
            const active = collectionTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCollectionTab(tab.key);
                  setActiveId(null);
                }}
                className={`rounded-sm px-3.5 py-2 text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#6B233F] text-[#FAF7F4]'
                    : 'bg-[#F4EFE9] text-[#29232B]/75 hover:bg-[#E9DFF2]/70 hover:text-[#29232B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Video-Inspired 3D Turntable + Architectural Spec Card */}
      <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left: Studio Photography Stage with Crossfade & Drape Zoom */}
        <div className="relative flex flex-col justify-between rounded-sm bg-[#F4EFE9] p-4 sm:p-6 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between text-xs text-[#29232B]/70">
            <span className="font-medium tabular-nums">
              {activeProduct.sku} · {activeProduct.categoryName}
            </span>
            <button
              type="button"
              onClick={() => setZoomedView((z) => !z)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#29232B]/15 bg-[#FAF7F4] px-3 py-1 text-[11px] font-medium text-[#29232B] transition-colors hover:border-[#6B233F] hover:text-[#6B233F] cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
              <span>{zoomedView ? 'Studio Fit' : 'Drape Zoom'}</span>
            </button>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#FAF7F4]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeProduct.id}
                  src={safeImageUrl(activeProduct.imageUrl)}
                  alt={activeProduct.name}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: zoomedView ? 1.18 : 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full object-cover object-top"
                />
              </AnimatePresence>
            </div>
            <div className="studio-pedestal mx-auto -mt-2 h-6 w-4/5 rounded-full" aria-hidden="true" />
          </div>

          {/* Clickable Dress Thumbnails below stage */}
          <div className="mt-4 flex items-center justify-center gap-2 overflow-x-auto pt-1">
            {filteredProducts.slice(0, 8).map((item) => {
              const isSelected = item.id === activeProduct.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  aria-label={`Inspect ${item.name}`}
                  className={`relative h-14 w-11 shrink-0 overflow-hidden rounded-sm transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-[#6B233F] ring-offset-2 ring-offset-[#F4EFE9] scale-105'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={safeImageUrl(item.imageUrl)}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Clean Architectural Product Spec Card (Sizes belong here!) */}
        <div className="flex flex-col justify-between rounded-sm border border-[#29232B]/12 bg-[#FAF7F4] p-6 sm:p-8 lg:col-span-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProduct.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col"
            >
              <div className="flex items-center gap-2 text-xs text-[#6B233F] font-medium">
                <span>{activeProduct.categoryName}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProduct.fabric}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeProduct.stockQty} in stock</span>
              </div>

              <h3 className="mt-3 font-editorial text-3xl font-semibold text-[#29232B] sm:text-4xl">
                {activeProduct.name}
              </h3>

              <p className="mt-2 text-2xl font-semibold text-[#29232B] tabular-nums">
                {formatPKR(activeProduct.price)}
              </p>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#29232B]/75">
                {activeProduct.description}
              </p>

              {/* Colorway Switcher */}
              <div className="mt-6 border-t border-[#29232B]/10 pt-5">
                <p className="text-xs font-medium text-[#29232B]/70">
                  Switch Ensemble —{' '}
                  <span className="font-semibold text-[#29232B]">{activeProduct.colorName}</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {filteredProducts.slice(0, 6).map((item) => {
                    const isCurrent = item.id === activeProduct.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveId(item.id)}
                        className={`flex items-center gap-2 rounded-sm border px-2.5 py-1.5 text-xs transition-all cursor-pointer ${
                          isCurrent
                            ? 'border-[#6B233F] bg-[#E9DFF2]/55 text-[#29232B] font-medium'
                            : 'border-[#29232B]/15 bg-white/70 text-[#29232B]/75 hover:border-[#6B233F]/50'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-[#29232B]/20"
                          style={{ backgroundColor: item.colorHex }}
                        />
                        <span className="max-w-[130px] truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selection inside Spec Card */}
              <div className="mt-6">
                <span className="text-xs font-medium text-[#29232B]/70">
                  Select Size — <strong className="text-[#29232B]">{effectiveSize}</strong>
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {availableSizes.map((size) => {
                    const active = effectiveSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[46px] rounded-sm border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? 'border-[#6B233F] bg-[#6B233F] text-[#FAF7F4]'
                            : 'border-[#29232B]/15 bg-white text-[#29232B] hover:border-[#6B233F]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={activeProduct.stockQty <= 0}
                  className="inline-flex items-center gap-2 rounded-sm bg-[#6B233F] px-6 py-3 text-xs font-medium tracking-wide text-[#FAF7F4] transition-all duration-200 hover:bg-[#52192F] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add to Bag · {formatPKR(activeProduct.price)}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectProduct(activeProduct)}
                  className="inline-flex items-center gap-2 rounded-sm border border-[#29232B]/20 px-5 py-3 text-xs font-medium tracking-wide text-[#29232B] transition-colors hover:border-[#6B233F] hover:text-[#6B233F] cursor-pointer"
                >
                  <span>Full Dress Page</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Horizontal Quick-Add Strip */}
          <div className="mt-8 border-t border-[#29232B]/10 pt-5">
            <p className="mb-3 text-xs font-medium text-[#29232B]/65">
              Quick-Select across {filteredProducts.length} Dresses
            </p>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {filteredProducts.slice(0, 10).map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveId(item.id)}
                  className={`flex w-44 shrink-0 flex-col rounded-sm border p-2 transition-all cursor-pointer ${
                    item.id === activeProduct.id
                      ? 'border-[#6B233F] bg-[#E9DFF2]/40'
                      : 'border-[#29232B]/10 bg-white/75 hover:border-[#29232B]/25'
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#F4EFE9]">
                    <img
                      src={safeImageUrl(item.imageUrl)}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <p className="mt-2 truncate text-xs font-medium text-[#29232B]">{item.name}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#29232B]/80 tabular-nums">
                      {formatPKR(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAdd(item, item.sizes[0] || 'M');
                      }}
                      aria-label={`Add ${item.name} to bag`}
                      className="inline-flex items-center gap-0.5 rounded-sm bg-[#29232B]/8 px-2 py-0.5 text-[11px] font-medium text-[#29232B] hover:bg-[#6B233F] hover:text-[#FAF7F4] transition-colors cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
