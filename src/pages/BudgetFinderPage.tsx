import { useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import ProductCard from '../components/ProductCard';
import SkeletonGrid from '../components/SkeletonGrid';
import { fetchProductsByBudget } from '../api/store';
import type { Category, Product } from '../types/store';
import { formatPKR } from '../utils/format';

interface BudgetFinderPageProps {
  categories: Category[];
  initialMax?: string;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

const PRESET_BUDGETS = [6500, 10000, 15000, 20000, 75000];

export default function BudgetFinderPage({
  categories,
  initialMax = '10000',
  onSelectProduct,
  onQuickAdd,
}: BudgetFinderPageProps) {
  const [budgetInput, setBudgetInput] = useState(initialMax || '10000');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [appliedMax, setAppliedMax] = useState<number>(Number(initialMax || 10000));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const runBudgetSearch = async (maxVal: string, categorySlug: string) => {
    const trimmed = maxVal.trim();
    if (!trimmed || Number.isNaN(Number(trimmed)) || Number(trimmed) < 0) {
      setError('Enter a valid non-negative maximum budget in PKR.');
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchProductsByBudget(trimmed, categorySlug);
      setProducts(data.products);
      setAppliedMax(data.maxBudget);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load dresses. Please try again.',
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const startVal = initialMax || '10000';
    setBudgetInput(startVal);
    runBudgetSearch(startVal, 'all');
  }, [initialMax]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runBudgetSearch(budgetInput, selectedCategory);
  };

  const handlePresetClick = (amount: number) => {
    const val = String(amount);
    setBudgetInput(val);
    runBudgetSearch(val, selectedCategory);
  };

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    runBudgetSearch(budgetInput, slug);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 md:px-8 md:py-14">
      {/* Animated Budget Finder Panel */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-sm border border-[#6B233F]/15 bg-[#E9DFF2]/55 p-6 sm:p-10"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Budget Finder</span>
            </div>
            <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#29232B] sm:text-5xl">
              Find Dresses Within Your Budget
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#29232B]/75">
              Enter your maximum PKR price below. Every result is queried directly from our
              catalogue database—only active ensembles priced at or below your limit are shown.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label
              htmlFor="budget-max-input"
              className="block text-xs font-semibold tracking-wide text-[#29232B]"
            >
              Maximum Budget (PKR)
            </label>
            <input
              id="budget-max-input"
              type="number"
              min="0"
              step="100"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              placeholder="e.g. 10000"
              className="mt-2 w-full rounded-sm border border-[#29232B]/20 bg-[#FAF7F4] px-4 py-3 text-base font-semibold text-[#29232B] tabular-nums focus:border-[#6B233F] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="budget-collection-select"
              className="block text-xs font-semibold tracking-wide text-[#29232B]"
            >
              Collection (Optional)
            </label>
            <select
              id="budget-collection-select"
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="mt-2 w-full rounded-sm border border-[#29232B]/20 bg-[#FAF7F4] px-4 py-3 text-sm text-[#29232B] focus:border-[#6B233F] focus:outline-none"
            >
              <option value="all">All Collections</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-sm bg-[#6B233F] px-6 py-3.5 text-xs font-semibold tracking-wide text-[#FAF7F4] transition-all hover:bg-[#52192F] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Searching...' : 'Find Dresses'}
            </button>
          </div>
        </form>

        {/* Preset Budget Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-[#29232B]/70">Quick presets:</span>
          {PRESET_BUDGETS.map((amt) => {
            const isSelected = Number(budgetInput) === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => handlePresetClick(amt)}
                className={`rounded-sm border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#6B233F] bg-[#6B233F] text-[#FAF7F4]'
                    : 'border-[#29232B]/15 bg-[#FAF7F4] text-[#29232B] hover:border-[#6B233F]'
                }`}
              >
                {formatPKR(amt)}
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Results Header */}
      <div className="mt-10 flex flex-col justify-between gap-2 border-b border-[#29232B]/10 pb-4 sm:flex-row sm:items-center">
        <p className="text-sm font-medium text-[#29232B] tabular-nums">
          {loading
            ? 'Querying atelier catalogue...'
            : `Showing ${products.length} active ${products.length === 1 ? 'dress' : 'dresses'} at or below ${formatPKR(appliedMax)}`}
        </p>
        <p className="text-xs text-[#29232B]/60">Sorted by price: lowest to highest</p>
      </div>

      {/* Results Grid */}
      <div className="mt-8">
        {loading ? (
          <SkeletonGrid count={4} />
        ) : error ? (
          <div
            role="alert"
            className="rounded-sm border border-[#6B233F]/30 bg-[#E9DFF2]/40 p-6 text-center"
          >
            <p className="text-sm font-medium text-[#6B233F]">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-sm border border-[#29232B]/10 bg-[#F4EFE9]/60 p-12 text-center">
            <p className="font-editorial text-2xl font-medium text-[#29232B]">
              No dresses priced at or below {formatPKR(appliedMax)}
            </p>
            <p className="mt-2 text-sm text-[#29232B]/65">
              Our Casual collection starts at PKR 4,500. Try increasing your maximum budget to
              PKR 6,500 or PKR 10,000.
            </p>
            <button
              type="button"
              onClick={() => handlePresetClick(10000)}
              className="mt-5 rounded-sm bg-[#6B233F] px-5 py-2.5 text-xs font-medium text-[#FAF7F4] hover:bg-[#52192F] cursor-pointer"
            >
              Try PKR 10,000 Budget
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
