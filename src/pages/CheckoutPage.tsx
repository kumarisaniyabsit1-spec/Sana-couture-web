import { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { submitOrder } from '../api/store';
import type { AppUser, CartItem, Order } from '../types/store';
import { formatPKR, safeImageUrl } from '../utils/format';

interface CheckoutPageProps {
  items: CartItem[];
  user: AppUser | null;
  onSignIn: () => void;
  onOrderConfirmed: (order: Order) => void;
  onNavigate: (path: string) => void;
}

export default function CheckoutPage({
  items,
  user,
  onSignIn,
  onOrderConfirmed,
  onNavigate,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Lahore');
  const [deliveryMethod, setDeliveryMethod] = useState('Standard Couture Courier');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee =
    subtotal >= 15000 || deliveryMethod === 'Standard Couture Courier' ? 0 : 500;
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1320px] px-5 py-20 text-center md:px-8">
        <h1 className="font-editorial text-4xl font-semibold text-[#29232B]">
          Your bag is empty
        </h1>
        <p className="mt-3 text-sm text-[#29232B]/70">
          Add a dress before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-6 rounded-sm bg-[#6B233F] px-6 py-3 text-xs font-medium text-[#FAF7F4] cursor-pointer"
        >
          Browse Collections
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const order = await submitOrder({
        customerName,
        email,
        phone,
        address,
        city,
        paymentMethod,
        deliveryMethod,
        items: items.map((item) => ({
          productId: item.product.id,
          selectedSize: item.selectedSize,
          quantity: item.quantity,
        })),
      });
      onOrderConfirmed(order);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to place order. Please check your details.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 md:px-8 md:py-14">
      <button
        type="button"
        onClick={() => onNavigate('/cart')}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#29232B]/70 hover:text-[#6B233F] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Return to Bag</span>
      </button>

      <div className="mt-4 flex flex-col justify-between gap-4 border-b border-[#29232B]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
            Atelier Checkout
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#29232B]">
            Delivery &amp; Order Confirmation
          </h1>
        </div>
        {!user && (
          <button
            type="button"
            onClick={onSignIn}
            className="rounded-sm border border-[#6B233F]/30 bg-[#E9DFF2]/50 px-4 py-2 text-xs font-medium text-[#6B233F] hover:bg-[#E9DFF2] cursor-pointer"
          >
            Sign in with Google to save to Order History
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Customer Form */}
        <div className="space-y-8 lg:col-span-7">
          {error && (
            <div
              role="alert"
              className="rounded-sm border border-[#6B233F]/40 bg-[#E9DFF2]/50 p-4 text-sm font-medium text-[#6B233F]"
            >
              {error}
            </div>
          )}

          <section aria-label="Contact Details">
            <h2 className="font-editorial text-2xl font-semibold text-[#29232B]">
              1. Client Contact
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="checkout-name" className="block text-xs font-medium text-[#29232B]">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ayesha Khan"
                  className="mt-1.5 w-full rounded-sm border border-[#29232B]/20 bg-white/80 px-3.5 py-2.5 text-sm focus:border-[#6B233F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-[#29232B]">
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ayesha@example.com"
                  className="mt-1.5 w-full rounded-sm border border-[#29232B]/20 bg-white/80 px-3.5 py-2.5 text-sm focus:border-[#6B233F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#29232B]">
                  Phone Number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="mt-1.5 w-full rounded-sm border border-[#29232B]/20 bg-white/80 px-3.5 py-2.5 text-sm focus:border-[#6B233F] focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section aria-label="Delivery Address">
            <h2 className="font-editorial text-2xl font-semibold text-[#29232B]">
              2. Delivery Address
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-[#29232B]"
                >
                  Street Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House 14, Street 6, Gulberg III"
                  className="mt-1.5 w-full rounded-sm border border-[#29232B]/20 bg-white/80 px-3.5 py-2.5 text-sm focus:border-[#6B233F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="checkout-city" className="block text-xs font-medium text-[#29232B]">
                  City
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-[#29232B]/20 bg-white/80 px-3.5 py-2.5 text-sm focus:border-[#6B233F] focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section aria-label="Delivery & Payment">
            <h2 className="font-editorial text-2xl font-semibold text-[#29232B]">
              3. Dispatch &amp; Payment Method
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-delivery"
                  className="block text-xs font-medium text-[#29232B]"
                >
                  Delivery Method
                </label>
                <select
                  id="checkout-delivery"
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-[#29232B]/20 bg-white/80 px-3.5 py-2.5 text-sm focus:border-[#6B233F] focus:outline-none"
                >
                  <option value="Standard Couture Courier">
                    Standard Couture Courier (3–5 Days · Free)
                  </option>
                  <option value="Express Atelier Dispatch">
                    Express Atelier Dispatch (Next Day)
                  </option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="checkout-payment"
                  className="block text-xs font-medium text-[#29232B]"
                >
                  Payment Method
                </label>
                <select
                  id="checkout-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-[#29232B]/20 bg-white/80 px-3.5 py-2.5 text-sm focus:border-[#6B233F] focus:outline-none"
                >
                  <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                  <option value="Bank Transfer">Direct Atelier Bank Transfer</option>
                </select>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="rounded-sm bg-[#F4EFE9] p-6 sm:p-8">
            <h2 className="font-editorial text-2xl font-semibold text-[#29232B]">
              Order Summary
            </h2>

            <ul className="mt-5 divide-y divide-[#29232B]/10">
              {items.map((item) => (
                <li
                  key={`${item.product.id}-${item.selectedSize}`}
                  className="flex items-center gap-3.5 py-3.5"
                >
                  <img
                    src={safeImageUrl(item.product.imageUrl)}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="h-16 w-12 shrink-0 rounded-sm object-cover object-top"
                  />
                  <div className="flex-1">
                    <p className="font-editorial text-base font-medium text-[#29232B]">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-[#29232B]/60 tabular-nums">
                      Size {item.selectedSize} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#29232B] tabular-nums">
                    {formatPKR(item.product.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-[#29232B]/10 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#29232B]/70">Subtotal</dt>
                <dd className="font-medium tabular-nums">{formatPKR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#29232B]/70">Delivery</dt>
                <dd className="font-medium tabular-nums">
                  {deliveryFee === 0 ? 'Complimentary' : formatPKR(deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#29232B]/10 pt-3 text-base font-semibold text-[#29232B]">
                <dt>Total</dt>
                <dd className="text-[#6B233F] tabular-nums">{formatPKR(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#6B233F] px-6 py-3.5 text-xs font-semibold tracking-wide text-[#FAF7F4] transition-colors hover:bg-[#52192F] disabled:opacity-60 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{submitting ? 'Confirming Order...' : `Place Order · ${formatPKR(total)}`}</span>
            </button>

            <p className="mt-3 text-center text-[11px] text-[#29232B]/60">
              All prices and stock are verified directly on our server upon confirmation.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
