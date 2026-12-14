import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import AtelierDropMatrix from '../components/AtelierDropMatrix';
import HangingRackHero from '../components/HangingRackHero';
import InteractiveShowcase from '../components/InteractiveShowcase';
import ProductCard from '../components/ProductCard';
import SkeletonGrid from '../components/SkeletonGrid';
import type { Category, Product } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';

interface HomePageProps {
  categories: Category[];
  products: Product[];
  loading: boolean;
  onNavigate: (path: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
  onReplayZipper: () => void;
}

const QUICK_BUDGETS = [6500, 10000, 15000, 20000];

export default function HomePage({
  categories,
  products,
  loading,
  onNavigate,
  onSelectProduct,
  onQuickAdd,
  onReplayZipper,
}: HomePageProps) {
  const [showcaseProductId, setShowcaseProductId] = useState<number | null>(null);

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 8);

  const handleInspectProduct = (product: Product) => {
    setShowcaseProductId(product.id);
    const el = document.getElementById('couture-showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const collectionMinPrice = (slug: string) => {
    const items = products.filter((p) => p.categorySlug === slug);
    if (items.length === 0) return null;
    return Math.min(...items.map((p) => p.price));
  };

  return (
    <div>
      {/* 1. Collection-First Hanging Garment Rack Hero (No size buttons up front!) */}
      <HangingRackHero
        categories={categories}
        products={products}
        onSelectCollection={(slug) => onNavigate(`/${slug}`)}
        onInspectProduct={handleInspectProduct}
        onSelectProduct={onSelectProduct}
        onNavigate={onNavigate}
        onReplayZipper={onReplayZipper}
      />

      {/* 2. Four Collection House Cards */}
      <section
        aria-label="Explore Collections"
        className="mx-auto max-w-[1320px] px-5 py-14 md:px-8 md:py-18"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
              The Houses
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#29232B] md:text-4xl">
              Browse by Collection
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#29232B]/70">
            Select Bridal, Party Wear, Formal, or Casual to explore dedicated edits.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat, idx) => {
            const minPrice = collectionMinPrice(cat.slug);
            const itemCount = products.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <motion.button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(`/${cat.slug}`)}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.38,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group flex flex-col text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B233F] rounded-sm"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#F4EFE9] shadow-sm transition-shadow duration-300 group-hover:shadow-lg">
                  <img
                    src={safeImageUrl(cat.imageUrl)}
                    alt={cat.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#29232B]/65 via-[#29232B]/15 to-transparent transition-opacity duration-300" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-[#FAF7F4]">
                    <p className="text-[11px] font-medium tracking-[0.12em] text-[#E9DFF2] uppercase tabular-nums">
                      {itemCount} pieces · {minPrice ? `From ${formatPKR(minPrice)}` : 'Atelier Edit'}
                    </p>
                    <div className="mt-1 flex items-center justify-between">
                      <h3 className="font-editorial text-2xl font-semibold">{cat.name}</h3>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Couture Lookbook Showcase */}
      {!loading && products.length > 0 && (
        <div className="border-y border-[#29232B]/10 bg-[#FAF7F4]">
          <InteractiveShowcase
            products={products}
            selectedProductId={showcaseProductId}
            onSelectProduct={onSelectProduct}
            onQuickAdd={onQuickAdd}
          />
        </div>
      )}

      {/* 4. Featured Dresses Grid */}
      <section
        aria-label="Featured Dresses"
        className="mx-auto max-w-[1320px] px-5 py-16 md:px-8 md:py-20"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
              Curated Edit
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#29232B] md:text-4xl">
              Featured Silhouettes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/budget-finder')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#6B233F] hover:underline underline-offset-4 cursor-pointer"
          >
            <span>Browse all {products.length} by budget</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10">
          {loading ? (
            <SkeletonGrid count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Atelier Philosophy + Editorial Lookbook Reel (01-04) */}
      {!loading && categories.length > 0 && (
        <div className="border-t border-[#29232B]/10 bg-[#FAF7F4]">
          <AtelierDropMatrix
            categories={categories}
            onNavigate={onNavigate}
          />
        </div>
      )}

      {/* 6. Budget Finder Promotional Section */}
      <section
        aria-label="Budget Finder Promotion"
        className="mx-auto max-w-[1320px] px-5 md:px-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 items-center gap-8 rounded-sm bg-[#E9DFF2]/65 p-8 md:p-12 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
              Smart Budget Discovery
            </p>
            <h2 className="mt-3 font-editorial text-3xl font-semibold text-[#29232B] sm:text-4xl">
              Discover Couture Within Your Exact Budget
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#29232B]/75">
              Set your maximum PKR budget and explore only active dresses verified directly from our
              PostgreSQL database—sorted transparently from lowest to highest price.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
            <div className="flex flex-wrap gap-2 lg:justify-end">
              {QUICK_BUDGETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onNavigate(`/budget-finder?max=${amt}`)}
                  className="rounded-sm border border-[#6B233F]/25 bg-[#FAF7F4] px-3.5 py-2 text-xs font-medium text-[#29232B] tabular-nums transition-colors hover:border-[#6B233F] hover:bg-[#6B233F] hover:text-[#FAF7F4] cursor-pointer"
                >
                  Up to {formatPKR(amt)}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/budget-finder')}
              className="inline-flex items-center gap-2 rounded-sm bg-[#6B233F] px-6 py-3 text-xs font-medium tracking-wide text-[#FAF7F4] transition-colors hover:bg-[#52192F] cursor-pointer"
            >
              <span>Find dresses in my budget</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
