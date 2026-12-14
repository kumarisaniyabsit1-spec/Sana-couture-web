import type { AppUser } from '../types/store';

interface FooterProps {
  user: AppUser | null;
  onNavigate: (path: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export default function Footer({ user, onNavigate, onSignIn, onSignOut }: FooterProps) {
  return (
    <footer className="mt-24 border-t border-[#29232B]/10 bg-[#F4EFE9]">
      <div className="mx-auto max-w-[1320px] px-5 py-14 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-editorial text-2xl font-semibold tracking-[0.04em] text-[#29232B]">
              Sana Couture
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#29232B]/75">
              Contemporary South Asian couture crafted in small atelier runs—balancing heirloom
              embroidery with effortless modern silhouettes in ivory, burgundy, and soft lavender.
            </p>
            <p className="mt-4 text-xs text-[#29232B]/60">
              Lahore Flagship · Karachi Salon · Worldwide Atelier Dispatch
            </p>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#6B233F] uppercase">
              Collections
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#29232B]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/bridal')}
                  className="hover:text-[#6B233F] transition-colors cursor-pointer"
                >
                  Bridal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/party-wear')}
                  className="hover:text-[#6B233F] transition-colors cursor-pointer"
                >
                  Party Wear
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/formal')}
                  className="hover:text-[#6B233F] transition-colors cursor-pointer"
                >
                  Formal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/casual')}
                  className="hover:text-[#6B233F] transition-colors cursor-pointer"
                >
                  Casual
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#6B233F] uppercase">
              Client Services
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#29232B]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/budget-finder')}
                  className="hover:text-[#6B233F] transition-colors cursor-pointer"
                >
                  Budget Finder
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/cart')}
                  className="hover:text-[#6B233F] transition-colors cursor-pointer"
                >
                  Shopping Bag
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/checkout')}
                  className="hover:text-[#6B233F] transition-colors cursor-pointer"
                >
                  Checkout
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/orders')}
                  className="hover:text-[#6B233F] transition-colors cursor-pointer"
                >
                  My Orders
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#6B233F] uppercase">
              Account &amp; Concierge
            </p>
            <div className="mt-3 space-y-2 text-sm text-[#29232B]/80">
              <p>concierge@sanacouture.pk</p>
              <p>+92 42 3578 4410</p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {user ? (
                  <>
                    <span className="text-xs text-[#29232B]/70">{user.email}</span>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="text-xs font-medium text-[#6B233F] underline underline-offset-4 hover:text-[#52192F] cursor-pointer"
                    >
                      Sign Out
                    </button>
                    {user.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => onNavigate('/admin')}
                        className="text-xs font-medium text-[#6B233F] underline underline-offset-4 hover:text-[#52192F] cursor-pointer"
                      >
                        Atelier Admin
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="rounded-sm border border-[#6B233F]/40 px-3 py-1.5 text-xs font-medium text-[#6B233F] transition-colors hover:bg-[#6B233F] hover:text-[#FAF7F4] cursor-pointer"
                  >
                    Sign In with Google
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#29232B]/10 pt-6 text-xs text-[#29232B]/60 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Sana Couture. All rights reserved.</p>
          <p>Complimentary couture delivery on orders above PKR 15,000 · Cash on Delivery available</p>
        </div>
      </div>
    </footer>
  );
}
