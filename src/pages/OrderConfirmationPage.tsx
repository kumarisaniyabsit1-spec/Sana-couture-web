import { CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { Order } from '../types/store';
import { formatPKR } from '../utils/format';

interface OrderConfirmationPageProps {
  order: Order | null;
  onNavigate: (path: string) => void;
}

export default function OrderConfirmationPage({
  order,
  onNavigate,
}: OrderConfirmationPageProps) {
  if (!order) {
    return (
      <div className="mx-auto max-w-[820px] px-5 py-20 text-center md:px-8">
        <h1 className="font-editorial text-4xl font-semibold text-[#29232B]">
          No active order found
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-6 rounded-sm bg-[#6B233F] px-6 py-3 text-xs font-medium text-[#FAF7F4] cursor-pointer"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[820px] px-5 py-12 md:px-8 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-sm border border-[#29232B]/10 bg-[#FAF7F4] p-7 shadow-sm sm:p-10"
      >
        <div className="flex items-center gap-3 text-[#6B233F]">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-[0.14em] uppercase">
            Order Confirmed
          </span>
        </div>

        <h1 className="mt-4 font-editorial text-4xl font-semibold text-[#29232B]">
          Thank you, {order.customerName}
        </h1>
        <p className="mt-2 text-sm text-[#29232B]/75">
          Your Sana Couture order has been confirmed and scheduled for atelier preparation.
        </p>

        <dl className="mt-7 grid grid-cols-1 gap-4 rounded-sm bg-[#E9DFF2]/45 p-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-[#29232B]/60">Order Reference</dt>
            <dd className="mt-1 font-semibold text-[#6B233F] tabular-nums">
              {order.orderReference}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#29232B]/60">Payment</dt>
            <dd className="mt-1 font-medium text-[#29232B]">{order.paymentMethod}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#29232B]/60">Total Paid / Due</dt>
            <dd className="mt-1 font-semibold text-[#29232B] tabular-nums">
              {formatPKR(order.totalAmount)}
            </dd>
          </div>
        </dl>

        <div className="mt-8">
          <h2 className="font-editorial text-2xl font-semibold text-[#29232B]">
            Purchased Items
          </h2>
          <ul className="mt-3 divide-y divide-[#29232B]/10 border-y border-[#29232B]/10">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3.5 text-sm">
                <div>
                  <p className="font-medium text-[#29232B]">{item.productNameSnapshot}</p>
                  <p className="text-xs text-[#29232B]/60 tabular-nums">
                    Size {item.selectedSize} · Quantity {item.quantity}
                  </p>
                </div>
                <p className="font-semibold text-[#29232B] tabular-nums">
                  {formatPKR(item.unitPriceSnapshot * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 text-xs text-[#29232B]/70">
          <p>
            <strong>Delivery To:</strong> {order.address}, {order.city} · {order.phone}
          </p>
          <p className="mt-1">
            <strong>Dispatch:</strong> {order.deliveryMethod}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="rounded-sm bg-[#6B233F] px-6 py-3 text-xs font-medium text-[#FAF7F4] hover:bg-[#52192F] cursor-pointer"
          >
            Continue Shopping
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/budget-finder')}
            className="rounded-sm border border-[#29232B]/20 px-6 py-3 text-xs font-medium text-[#29232B] hover:border-[#6B233F] cursor-pointer"
          >
            Open Budget Finder
          </button>
        </div>
      </motion.div>
    </div>
  );
}
