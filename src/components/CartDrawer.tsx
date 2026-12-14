import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { CartItem } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: number, size: string, delta: number) => void;
  onRemoveItem: (productId: number, size: string) => void;
  onNavigate: (path: string) => void;
}

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
}: CartDrawerProps) {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#29232B]/40 backdrop-blur-[2px]"
          />

          {/* Slide-in Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F4] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#29232B]/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#6B233F]" aria-hidden="true" />
                <h2 className="font-editorial text-2xl font-semibold text-[#29232B]">
                  Your Couture Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#29232B]/70 transition-colors hover:bg-[#E9DFF2]/60 hover:text-[#29232B] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E9DFF2]/60 text-[#6B233F]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="font-editorial text-xl font-medium text-[#29232B]">
                    Your bag is currently empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#29232B]/65">
                    Explore our Bridal, Party Wear, Formal, or Casual collections, or search by
                    your budget.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('/budget-finder');
                    }}
                    className="mt-6 rounded-sm bg-[#6B233F] px-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF7F4] transition-colors hover:bg-[#52192F] cursor-pointer"
                  >
                    Open Budget Finder
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#29232B]/10">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={`${item.product.id}-${item.selectedSize}`}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.22 }}
                        className="flex gap-4 py-4"
                      >
                        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-sm bg-[#F4EFE9]">
                          <img
                            src={safeImageUrl(item.product.imageUrl)}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-editorial text-base font-medium text-[#29232B] leading-snug">
                                {item.product.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                                aria-label={`Remove ${item.product.name}`}
                                className="text-[#29232B]/45 transition-colors hover:text-[#6B233F] cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs text-[#29232B]/60">
                              {item.product.categoryName} · Size {item.selectedSize}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#29232B]/15 rounded-sm bg-white/60">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.product.id, item.selectedSize, -1)}
                                aria-label="Decrease quantity"
                                className="px-2 py-1 text-[#29232B]/70 hover:text-[#6B233F] cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.product.id, item.selectedSize, 1)}
                                aria-label="Increase quantity"
                                className="px-2 py-1 text-[#29232B]/70 hover:text-[#6B233F] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="text-sm font-semibold text-[#29232B] tabular-nums">
                              {formatPKR(item.product.price * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#29232B]/10 bg-[#F4EFE9]/70 px-6 py-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#29232B]/75">Subtotal</span>
                  <motion.span
                    key={subtotal}
                    initial={{ opacity: 0.5, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-base font-semibold text-[#29232B] tabular-nums"
                  >
                    {formatPKR(subtotal)}
                  </motion.span>
                </div>
                <p className="mt-1 text-xs text-[#29232B]/60">
                  {subtotal >= 15000
                    ? 'Complimentary couture delivery applied.'
                    : 'Free delivery unlocked at PKR 15,000.'}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('/cart');
                    }}
                    className="rounded-sm border border-[#29232B]/25 bg-transparent px-4 py-2.5 text-xs font-medium tracking-wide text-[#29232B] transition-colors hover:border-[#6B233F] hover:text-[#6B233F] cursor-pointer"
                  >
                    View Full Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('/checkout');
                    }}
                    className="rounded-sm bg-[#6B233F] px-4 py-2.5 text-xs font-medium tracking-wide text-[#FAF7F4] transition-colors hover:bg-[#52192F] cursor-pointer"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
