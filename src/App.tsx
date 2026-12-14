import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { fetchCategories, fetchCurrentUser, fetchProducts } from './api/store';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import Header from './components/Header';
import ZipperIntroCurtain from './components/ZipperIntroCurtain';
import { auth, logOut, signInWithGoogle } from './lib/firebase';
import AccountOrdersPage from './pages/AccountOrdersPage';
import AdminPage from './pages/AdminPage';
import BudgetFinderPage from './pages/BudgetFinderPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import CollectionPage from './pages/CollectionPage';
import HomePage from './pages/HomePage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import type { AppUser, CartItem, Category, Order, Product } from './types/store';

const CART_STORAGE_KEY = 'sana_couture_bag_v1';

function readLocationState() {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

export default function App() {
  const [loc, setLoc] = useState(readLocationState);
  const [showZipperIntro, setShowZipperIntro] = useState<boolean>(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 2600);
  }, []);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const [cats, prods] = await Promise.all([fetchCategories(), fetchProducts()]);
      setCategories(cats);
      setProducts(prods);
    } catch (err) {
      setCatalogError(
        err instanceof Error ? err.message : 'Unable to connect to Sana Couture catalogue.',
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        return;
      }
      try {
        const synced = await fetchCurrentUser();
        setUser(synced);
      } catch {
        setUser(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const onPopState = () => setLoc(readLocationState());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((target: string) => {
    const [rawPath, rawSearch] = target.split('?');
    const nextPath = rawPath || '/';
    const nextSearch = rawSearch ? `?${rawSearch}` : '';
    window.history.pushState({}, '', `${nextPath}${nextSearch}`);
    setLoc({ pathname: nextPath, search: nextSearch });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, selectedSize: string, quantity = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.product.id === product.id && i.selectedSize === selectedSize,
        );
        if (idx >= 0) {
          const next = prev.slice();
          next[idx] = {
            ...next[idx],
            quantity: Math.min(product.stockQty, next[idx].quantity + quantity),
          };
          return next;
        }
        return [...prev, { product, selectedSize, quantity }];
      });
      setCartDrawerOpen(true);
    },
    [],
  );

  const handleUpdateQty = useCallback((productId: number, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.selectedSize === size) {
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return { ...item, quantity: Math.min(item.product.stockQty, nextQty) };
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null),
    );
  }, []);

  const handleRemoveItem = useCallback((productId: number, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.selectedSize === size)),
    );
  }, []);

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      const synced = await fetchCurrentUser();
      setUser(synced);
      showToast(synced ? `Signed in as ${synced.name}` : 'Signed in');
    } catch {
      showToast('Google sign-in was cancelled or blocked.');
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    await logOut();
    setUser(null);
    showToast('Signed out');
  }, [showToast]);

  const handleOrderConfirmed = useCallback(
    (order: Order) => {
      setConfirmedOrder(order);
      setCart([]);
      loadCatalog();
      navigate('/order-confirmation');
    },
    [loadCatalog, navigate],
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const path = loc.pathname;
  const searchParams = new URLSearchParams(loc.search);

  const handleZipperComplete = useCallback(() => {
    setShowZipperIntro(false);
  }, []);

  const handleReplayZipper = useCallback(() => {
    setShowZipperIntro(true);
  }, []);

  const renderPage = () => {
    if (path === '/') {
      return (
        <HomePage
          categories={categories}
          products={products}
          loading={catalogLoading}
          onNavigate={navigate}
          onSelectProduct={(p) => navigate(`/product/${p.sku}`)}
          onQuickAdd={(p, sz) => handleAddToCart(p, sz, 1)}
          onReplayZipper={handleReplayZipper}
        />
      );
    }

    if (
      path === '/bridal' ||
      path === '/party-wear' ||
      path === '/formal' ||
      path === '/casual'
    ) {
      return (
        <CollectionPage
          slug={path.slice(1)}
          categories={categories}
          onNavigate={navigate}
          onSelectProduct={(p) => navigate(`/product/${p.sku}`)}
          onQuickAdd={(p, sz) => handleAddToCart(p, sz, 1)}
        />
      );
    }

    if (path === '/budget-finder') {
      return (
        <BudgetFinderPage
          categories={categories}
          initialMax={searchParams.get('max') || '10000'}
          onSelectProduct={(p) => navigate(`/product/${p.sku}`)}
          onQuickAdd={(p, sz) => handleAddToCart(p, sz, 1)}
        />
      );
    }

    if (path.startsWith('/product/')) {
      const idOrSku = path.replace('/product/', '');
      return (
        <ProductDetailsPage
          productIdOrSku={idOrSku}
          onNavigate={navigate}
          onSelectProduct={(p) => navigate(`/product/${p.sku}`)}
          onAddToCart={handleAddToCart}
        />
      );
    }

    if (path === '/cart') {
      return (
        <CartPage
          items={cart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/checkout') {
      return (
        <CheckoutPage
          items={cart}
          user={user}
          onSignIn={handleSignIn}
          onOrderConfirmed={handleOrderConfirmed}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/order-confirmation') {
      return <OrderConfirmationPage order={confirmedOrder} onNavigate={navigate} />;
    }

    if (path === '/orders') {
      return (
        <AccountOrdersPage user={user} onSignIn={handleSignIn} onNavigate={navigate} />
      );
    }

    if (path === '/admin') {
      return (
        <AdminPage
          user={user}
          categories={categories}
          onSignIn={handleSignIn}
          onCatalogUpdated={loadCatalog}
        />
      );
    }

    return (
      <HomePage
        categories={categories}
        products={products}
        loading={catalogLoading}
        onNavigate={navigate}
        onSelectProduct={(p) => navigate(`/product/${p.sku}`)}
        onQuickAdd={(p, sz) => handleAddToCart(p, sz, 1)}
        onReplayZipper={handleReplayZipper}
      />
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#FAF7F4] text-[#29232B]">
        <ZipperIntroCurtain visible={showZipperIntro} onComplete={handleZipperComplete} />
        <Header
          currentPath={path}
          cartCount={cartCount}
          user={user}
          onNavigate={navigate}
          onOpenCart={() => setCartDrawerOpen(true)}
        />

        {catalogError && (
          <div
            role="alert"
            className="border-b border-[#6B233F]/20 bg-[#E9DFF2] px-5 py-3 text-center text-xs font-medium text-[#6B233F]"
          >
            {catalogError}
          </div>
        )}

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${path}${loc.search}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer
          user={user}
          onNavigate={navigate}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        <CartDrawer
          isOpen={cartDrawerOpen}
          items={cart}
          onClose={() => setCartDrawerOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onNavigate={navigate}
        />

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-5 right-5 z-50 rounded-sm bg-[#29232B] px-4 py-2.5 text-xs font-medium text-[#FAF7F4] shadow-lg"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
