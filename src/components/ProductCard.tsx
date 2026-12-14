import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import type { Product } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';

interface ProductCardProps {
  product: Product;
  index?: number;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

export default function ProductCard({
  product,
  index = 0,
  onSelect,
  onQuickAdd,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const imgSrc = safeImageUrl(product.imageUrl);
  const defaultSize = product.sizes.includes('M') ? 'M' : product.sizes[0] || 'M';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stockQty <= 0) return;
    onQuickAdd(product, defaultSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.38,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group flex flex-col"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(product);
          }
        }}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#F4EFE9] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B233F]"
      >
        {imgSrc && !imgError ? (
          <img
            src={imgSrc}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F4EFE9] via-[#E9DFF2]/50 to-[#FAF7F4] p-6 text-center">
            <span
              className="mb-3 h-8 w-8 rounded-full border border-[#6B233F]/30"
              style={{ backgroundColor: product.colorHex }}
            />
            <p className="font-editorial text-lg font-medium text-[#29232B]">{product.name}</p>
            <p className="mt-1 text-xs text-[#29232B]/60">{product.fabric}</p>
          </div>
        )}

        {/* Quick Add Control */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={product.stockQty <= 0}
          aria-label={`Quick add ${product.name} size ${defaultSize}`}
          className={`absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
            product.stockQty <= 0
              ? 'bg-[#29232B]/60 text-[#FAF7F4] cursor-not-allowed'
              : justAdded
                ? 'bg-[#6B233F] text-[#FAF7F4] shadow-md'
                : 'bg-[#FAF7F4]/95 text-[#29232B] shadow-sm hover:bg-[#6B233F] hover:text-[#FAF7F4]'
          }`}
        >
          {product.stockQty <= 0 ? (
            <span>Sold Out</span>
          ) : justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add · {defaultSize}</span>
            </>
          )}
        </button>
      </div>

      {/* Zero-Pill Unboxed Metadata & Title */}
      <div className="pt-3.5 flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-xs text-[#29232B]/60">
          <span>{product.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.fabric}</span>
        </div>
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left font-editorial text-lg font-medium leading-snug text-[#29232B] transition-colors group-hover:text-[#6B233F] cursor-pointer"
        >
          {product.name}
        </button>
        <div className="mt-0.5 flex items-center justify-between">
          <p className="text-sm font-semibold text-[#29232B] tabular-nums">
            {formatPKR(product.price)}
          </p>
          <span className="text-xs text-[#29232B]/55 tabular-nums">
            {product.stockQty > 0 ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
