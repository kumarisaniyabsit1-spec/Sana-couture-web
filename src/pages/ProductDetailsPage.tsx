import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import ProductCard from '../components/ProductCard';
import { fetchProductById } from '../api/store';
import type { Product } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';

interface ProductDetailsPageProps {
  productIdOrSku: string;
  onNavigate: (path: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: string, quantity: number) => void;
}

export default function ProductDetailsPage({
  productIdOrSku,
  onNavigate,
  onSelectProduct,
  onAddToCart,
}: ProductDetailsPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setActiveImageIdx(0);
    setQuantity(1);

    fetchProductById(productIdOrSku)
      .then((data) => {
        if (cancelled) return;
        setProduct(data.product);
        setRelated(data.related);
        const sizes = data.product.sizes;
        setSelectedSize(sizes.includes('M') ? 'M' : sizes[0] || 'M');
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load dress details.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productIdOrSku]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1320px] px-5 py-12 md:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-[3/4] animate-pulse rounded-sm bg-[#E9DFF2]/50 lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-40 animate-pulse rounded bg-[#E9DFF2]" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-[#29232B]/10" />
            <div className="h-7 w-32 animate-pulse rounded bg-[#29232B]/10" />
            <div className="h-24 w-full animate-pulse rounded bg-[#29232B]/5" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-[1320px] px-5 py-20 text-center md:px-8">
        <p className="font-editorial text-3xl text-[#29232B]">
          {error || 'Dress could not be found.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-6 rounded-sm bg-[#6B233F] px-6 py-2.5 text-xs font-medium text-[#FAF7F4] cursor-pointer"
        >
          Return Home
        </button>
      </div>
    );
  }

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [{ id: 0, imageUrl: product.imageUrl, caption: product.name, sortOrder: 0 }];
  const activeImg = gallery[activeImageIdx] ?? gallery[0];

  const handleAdd = () => {
    if (product.stockQty <= 0) return;
    onAddToCart(product, selectedSize, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 md:px-8 md:py-14">
      <button
        type="button"
        onClick={() => onNavigate(`/${product.categorySlug}`)}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#29232B]/70 hover:text-[#6B233F] transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to {product.categoryName}</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Sticky Editorial Studio Gallery */}
        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#F4EFE9]">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImg.imageUrl + activeImageIdx}
                src={safeImageUrl(activeImg.imageUrl)}
                alt={`${product.name} — ${activeImg.caption}`}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.04]"
              />
            </AnimatePresence>
          </div>

          {gallery.length > 1 && (
            <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={`${img.id}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View ${img.caption}`}
                  className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-sm transition-all cursor-pointer ${
                    idx === activeImageIdx
                      ? 'ring-2 ring-[#6B233F] ring-offset-2 ring-offset-[#FAF7F4]'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={safeImageUrl(img.imageUrl)}
                    alt={img.caption}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Purchase Controls */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex items-center gap-2 text-xs text-[#6B233F] font-medium">
            <span>{product.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>SKU {product.sku}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {product.stockQty > 0 ? `In Stock (${product.stockQty} available)` : 'Out of Stock'}
            </span>
          </div>

          <h1 className="mt-3 font-editorial text-4xl font-semibold text-[#29232B] sm:text-5xl">
            {product.name}
          </h1>

          <p className="mt-4 text-2xl font-semibold text-[#29232B] tabular-nums">
            {formatPKR(product.price)}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[#29232B]/80 sm:text-base">
            {product.description}
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-4 border-y border-[#29232B]/10 py-5 text-sm">
            <div>
              <dt className="text-xs text-[#29232B]/55">Fabric</dt>
              <dd className="mt-1 font-medium text-[#29232B]">{product.fabric}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#29232B]/55">Colourway</dt>
              <dd className="mt-1 flex items-center gap-2 font-medium text-[#29232B]">
                <span
                  className="inline-block h-3.5 w-3.5 rounded-full border border-[#29232B]/20"
                  style={{ backgroundColor: product.colorHex }}
                />
                <span>{product.colorName}</span>
              </dd>
            </div>
          </dl>

          {/* Size Selection */}
          <div className="mt-7">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#29232B]/70">
                Select Size — <strong className="text-[#29232B]">{selectedSize}</strong>
              </span>
              <span className="text-[#29232B]/55">Tailored South Asian Fit</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[52px] rounded-sm border px-4 py-2.5 text-xs font-medium transition-all cursor-pointer ${
                    selectedSize === size
                      ? 'border-[#6B233F] bg-[#6B233F] text-[#FAF7F4]'
                      : 'border-[#29232B]/15 bg-[#FAF7F4] text-[#29232B] hover:border-[#6B233F]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-sm border border-[#29232B]/20 bg-white/70">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="px-3.5 py-3 text-[#29232B]/70 hover:text-[#6B233F] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[36px] text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stockQty), q + 1))
                }
                aria-label="Increase quantity"
                className="px-3.5 py-3 text-[#29232B]/70 hover:text-[#6B233F] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stockQty <= 0}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-sm bg-[#6B233F] px-7 py-3.5 text-xs font-semibold tracking-wide text-[#FAF7F4] transition-all hover:bg-[#52192F] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {product.stockQty <= 0 ? (
                <span>Currently Sold Out</span>
              ) : addedFeedback ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Add to Bag · {formatPKR(product.price * quantity)}</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-4 text-xs text-[#29232B]/60">
            Dispatched in signature Sana Couture garment care packaging · Cash on Delivery &amp;
            Bank Transfer accepted.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-label="More in this collection" className="mt-20 border-t border-[#29232B]/10 pt-14">
          <h2 className="font-editorial text-3xl font-semibold text-[#29232B]">
            More from {product.categoryName}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item, idx) => (
              <ProductCard
                key={item.id}
                product={item}
                index={idx}
                onSelect={onSelectProduct}
                onQuickAdd={(p, s) => onAddToCart(p, s, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
