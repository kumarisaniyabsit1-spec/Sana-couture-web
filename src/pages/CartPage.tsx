import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { CartItem } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';

interface CartPageProps {
  items: CartItem[];
  onUpdateQty: (productId: number, size: string, delta: number) => void;
  onRemoveItem: (productId: number, size: string) => void;
  onNavigate: (path: string) => void;
}

export default function CartPage({
  items,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
}: CartPageProps) {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 15000 ? 0 : 500;
  const total = subtotal + deliveryFee;

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 md:px-8 md:py-14">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
          Shopping Bag
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#29232B] sm:text-5xl">
          Your Selected Ensembles
        </h1>
      </motion.div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-sm border border-[#29232B]/10 bg-[#F4EFE9]/60 p-14 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#6B233F]" aria-hidden="true" />
          <p className="mt-4 font-editorial text-2xl font-medium text-[#29232B]">
            Your shopping bag is empty
          </p>
          <p className="mt-2 text-sm text-[#29232B]/65">
            Explore our Bridal, Party Wear, Formal, or Casual collections, or search by budget.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/bridal')}
              className="rounded-sm bg-[#6B233F] px-6 py-2.5 text-xs font-medium text-[#FAF7F4] hover:bg-[#52192F] cursor-pointer"
            >
              Explore Collections
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/budget-finder')}
              className="rounded-sm border border-[#29232B]/20 px-6 py-2.5 text-xs font-medium text-[#29232B] hover:border-[#6B233F] cursor-pointer"
            >
              Open Budget Finder
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ul className="divide-y divide-[#29232B]/10 border-t border-b border-[#29232B]/10">
              {items.map((item) => (
                <li
                  key={`${item.product.id}-${item.selectedSize}`}
                  className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(`/product/${item.product.sku}`)}
                    className="h-32 w-24 shrink-0 overflow-hidden rounded-sm bg-[#F4EFE9] cursor-pointer"
                  >
                    <img
                      src={safeImageUrl(item.product.imageUrl)}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs text-[#29232B]/60">
                        {item.product.categoryName} · {item.product.fabric}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/product/${item.product.sku}`)}
                        className="mt-1 text-left font-editorial text-xl font-medium text-[#29232B] hover:text-[#6B233F] cursor-pointer"
                      >
                        {item.product.name}
                      </button>
                      <p className="mt-1 text-xs text-[#29232B]/70">
                        Size: <strong>{item.selectedSize}</strong> · Unit price:{' '}
                        <span className="tabular-nums">{formatPKR(item.product.price)}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="inline-flex items-center rounded-sm border border-[#29232B]/15 bg-white/70">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.selectedSize, -1)}
                          aria-label="Decrease quantity"
                          className="px-2.5 py-2 text-[#29232B]/70 hover:text-[#6B233F] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.selectedSize, 1)}
                          aria-label="Increase quantity"
                          className="px-2.5 py-2 text-[#29232B]/70 hover:text-[#6B233F] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="min-w-[96px] text-right text-sm font-semibold text-[#29232B] tabular-nums">
                        {formatPKR(item.product.price * item.quantity)}
                      </p>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                        aria-label={`Remove ${item.product.name}`}
                        className="text-[#29232B]/45 hover:text-[#6B233F] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-sm bg-[#F4EFE9] p-6 sm:p-8">
              <h2 className="font-editorial text-2xl font-semibold text-[#29232B]">
                Bag Summary
              </h2>

              <dl className="mt-6 space-y-3 border-b border-[#29232B]/10 pb-5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#29232B]/75">Subtotal</dt>
                  <dd className="font-medium text-[#29232B] tabular-nums">
                    {formatPKR(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#29232B]/75">Couture Delivery</dt>
                  <dd className="font-medium text-[#29232B] tabular-nums">
                    {deliveryFee === 0 ? 'Complimentary' : formatPKR(deliveryFee)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#29232B]">Estimated Total</span>
                <span className="text-xl font-semibold text-[#6B233F] tabular-nums">
                  {formatPKR(total)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/checkout')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#6B233F] px-6 py-3.5 text-xs font-semibold tracking-wide text-[#FAF7F4] transition-colors hover:bg-[#52192F] cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
