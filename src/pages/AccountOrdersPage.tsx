import { useEffect, useState } from 'react';
import { fetchMyOrders } from '../api/store';
import type { AppUser, Order } from '../types/store';
import { formatPKR } from '../utils/format';

interface AccountOrdersPageProps {
  user: AppUser | null;
  onSignIn: () => void;
  onNavigate: (path: string) => void;
}

export default function AccountOrdersPage({
  user,
  onSignIn,
  onNavigate,
}: AccountOrdersPageProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setError('');
    fetchMyOrders()
      .then(setOrders)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load orders.'))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="mx-auto max-w-[1000px] px-5 py-12 md:px-8">
      <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
        Client Account
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#29232B]">
        Your Couture Orders
      </h1>

      {!user ? (
        <div className="mt-8 rounded-sm bg-[#E9DFF2]/55 p-8 text-center">
          <p className="font-editorial text-2xl font-medium text-[#29232B]">
            Sign in to view your saved orders
          </p>
          <p className="mt-2 text-sm text-[#29232B]/70">
            Use your Google account to track Sana Couture orders across devices.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-6 rounded-sm bg-[#6B233F] px-6 py-3 text-xs font-medium text-[#FAF7F4] hover:bg-[#52192F] cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      ) : loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-sm bg-[#E9DFF2]/50" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="mt-8 rounded-sm bg-[#E9DFF2]/50 p-6 text-sm text-[#6B233F]">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-sm bg-[#F4EFE9] p-10 text-center">
          <p className="font-editorial text-2xl text-[#29232B]">No orders placed yet</p>
          <button
            type="button"
            onClick={() => onNavigate('/bridal')}
            className="mt-5 rounded-sm bg-[#6B233F] px-6 py-2.5 text-xs font-medium text-[#FAF7F4] cursor-pointer"
          >
            Explore Collections
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-sm border border-[#29232B]/10 bg-white/75 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#29232B]/10 pb-4">
                <div>
                  <p className="text-xs text-[#29232B]/60">Order Reference</p>
                  <p className="font-semibold text-[#6B233F] tabular-nums">
                    {order.orderReference}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#29232B]/60">Status</p>
                  <p className="font-medium text-[#29232B]">{order.status}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#29232B]/60">Total</p>
                  <p className="font-semibold text-[#29232B] tabular-nums">
                    {formatPKR(order.totalAmount)}
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between text-[#29232B]/80">
                    <span>
                      {item.productNameSnapshot} (Size {item.selectedSize} × {item.quantity})
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatPKR(item.unitPriceSnapshot * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
