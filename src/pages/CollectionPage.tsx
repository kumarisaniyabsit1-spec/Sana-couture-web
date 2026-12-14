import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'motion/react';
import ProductCard from '../components/ProductCard';
import SkeletonGrid from '../components/SkeletonGrid';
import { fetchProducts } from '../api/store';
import type { Category, Product } from '../types/store';

interface CollectionPageProps {
  slug: string;
  categories: Category[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
  onNavigate: (path: string) => void;
}

const SIZE_FILTERS = ['ALL', 'XS', 'S', 'M', 'L', 'XL'];
const PRICE_CAPS = [
  { label: 'All Prices', value: '' },
  { label: 'Up to PKR 10,000', value: '10000' },
  { label: 'Up to PKR 15,000', value: '15000' },
  { label: 'Up to PKR 75,000', value: '75000' },
];

export default function CollectionPage({
  slug,
  categories,
  onSelectProduct,
  onQuickAdd,
  onNavigate,
}: CollectionPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sizeFilter, setSizeFilter] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCategory = categories.find((c) => c.slug === slug);

  useEffect(() => {
    setSizeFilter('ALL');
    setMaxPrice('');
    setSearchQuery('');
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchProducts({
      category: slug,
      size: sizeFilter !== 'ALL' ? sizeFilter : undefined,
      max: maxPrice || undefined,
      q: searchQuery.trim() || undefined,
    })
      .then((items) => {
        if (!cancelled) setProducts(items);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load collection dresses.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, sizeFilter, maxPrice, searchQuery]);

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 md:px-8 md:py-14">
      {/* Collection Editorial Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="border-b border-[#29232B]/10 pb-8"
      >
        <div className="flex items-center gap-2 text-xs text-[#29232B]/60">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-[#6B233F] transition-colors cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#6B233F] font-medium">
            {activeCategory?.name ?? 'Collection'}
          </span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-editorial text-4xl font-semibold text-[#29232B] sm:text-5xl">
              {activeCategory?.name ?? 'Collection'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#29232B]/75">
              {activeCategory?.description ||
                'Explore Sana Couture pieces tailored with fine fabrics and artisanal detail.'}
            </p>
          </div>
          <p className="text-xs font-medium text-[#29232B]/65 tabular-nums">
            {loading ? 'Loading pieces...' : `${products.length} pieces available`}
          </p>
        </div>

        {/* Interactive Click-Led Filters */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            {/* Size Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-[#29232B]/65">Size:</span>
              {SIZE_FILTERS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSizeFilter(sz)}
                  className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    sizeFilter === sz
                      ? 'border-[#6B233F] bg-[#6B233F] text-[#FAF7F4]'
                      : 'border-[#29232B]/15 bg-[#FAF7F4] text-[#29232B]/80 hover:border-[#6B233F]'
                  }`}
                >
                  {sz === 'ALL' ? 'All' : sz}
                </button>
              ))}
            </div>

            {/* Price Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-[#29232B]/65">Price:</span>
              {PRICE_CAPS.map((cap) => (
                <button
                  key={cap.label}
                  type="button"
                  onClick={() => setMaxPrice(cap.value)}
                  className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    maxPrice === cap.value
                      ? 'border-[#6B233F] bg-[#E9DFF2] text-[#6B233F]'
                      : 'border-[#29232B]/15 bg-[#FAF7F4] text-[#29232B]/80 hover:border-[#6B233F]'
                  }`}
                >
                  {cap.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#29232B]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fabric or dress..."
              aria-label="Search within collection"
              className="w-full rounded-sm border border-[#29232B]/15 bg-white/80 py-2 pl-9 pr-3 text-xs text-[#29232B] placeholder:text-[#29232B]/45 focus:border-[#6B233F] focus:outline-none"
            />
          </div>
        </div>
      </motion.div>

      {/* Product Grid */}
      <div className="mt-10">
        {loading ? (
          <SkeletonGrid count={4} />
        ) : error ? (
          <div
            role="alert"
            className="rounded-sm border border-[#6B233F]/25 bg-[#E9DFF2]/40 p-8 text-center"
          >
            <p className="text-sm font-medium text-[#6B233F]">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-sm border border-[#29232B]/10 bg-[#F4EFE9]/60 p-12 text-center">
            <p className="font-editorial text-2xl font-medium text-[#29232B]">
              No matching dresses found
            </p>
            <p className="mt-2 text-sm text-[#29232B]/65">
              Try clearing your size or price filters to view the full {activeCategory?.name}{' '}
              collection.
            </p>
            <button
              type="button"
              onClick={() => {
                setSizeFilter('ALL');
                setMaxPrice('');
                setSearchQuery('');
              }}
              className="mt-5 rounded-sm bg-[#6B233F] px-5 py-2 text-xs font-medium text-[#FAF7F4] hover:bg-[#52192F] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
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
    </div>
  );
}
