import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AppUser } from '../types/store';

interface HeaderProps {
  currentPath: string;
  cartCount: number;
  user: AppUser | null;
  onNavigate: (path: string) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS = [
  { label: 'Bridal', path: '/bridal' },
  { label: 'Party Wear', path: '/party-wear' },
  { label: 'Formal', path: '/formal' },
  { label: 'Casual', path: '/casual' },
  { label: 'Budget Finder', path: '/budget-finder' },
];

export default function Header({
  currentPath,
  cartCount,
  user,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF7F4]/94 backdrop-blur-md border-b border-[#29232B]/10 shadow-[0_4px_24px_rgba(41,35,43,0.04)]'
            : 'bg-[#FAF7F4]/85 backdrop-blur-sm border-b border-[#29232B]/5'
        }`}
      >
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-5 py-3.5 md:px-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="font-editorial text-2xl font-semibold tracking-[0.06em] text-[#29232B] transition-colors hover:text-[#6B233F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B233F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F4] rounded-sm cursor-pointer"
          >
            Sana Couture
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`relative py-1.5 text-sm font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B233F] rounded-sm ${
                    isActive
                      ? 'text-[#6B233F]'
                      : 'text-[#29232B]/75 hover:text-[#29232B]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#6B233F]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action (Bag) + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="inline-flex items-center gap-2 rounded-sm bg-[#6B233F] px-4 py-2 text-xs font-medium tracking-wide text-[#FAF7F4] transition-all duration-200 hover:bg-[#52192F] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B233F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F4]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#29232B]/15 text-[#29232B] transition-colors hover:bg-[#E9DFF2]/50 md:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-[61px] z-30 border-b border-[#29232B]/10 bg-[#FAF7F4] px-6 py-5 shadow-lg md:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleNav('/')}
                className={`flex items-center justify-between py-2.5 text-left text-base font-medium cursor-pointer ${
                  currentPath === '/' ? 'text-[#6B233F]' : 'text-[#29232B]'
                }`}
              >
                <span>Home</span>
              </button>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`flex items-center justify-between py-2.5 text-left text-base font-medium cursor-pointer ${
                    currentPath === item.path ? 'text-[#6B233F]' : 'text-[#29232B]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              ))}
              <div className="my-2 h-px bg-[#29232B]/10" />
              <button
                type="button"
                onClick={() => handleNav('/orders')}
                className="py-2.5 text-left text-sm font-medium text-[#29232B]/80 cursor-pointer"
              >
                {user ? `My Orders (${user.name})` : 'Sign In & Order History'}
              </button>
              {user?.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="py-2.5 text-left text-sm font-medium text-[#6B233F] cursor-pointer"
                >
                  Atelier Admin
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
