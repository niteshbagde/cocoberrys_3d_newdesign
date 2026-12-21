import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronsDown,
  ExternalLink,
  Maximize2,
  Menu,
  Moon,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Truck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AmbientBackground } from './components/AmbientBackground';
import { CartDrawer, CartItem } from './components/CartDrawer';
import {
  BRAND_VIDEO_URL,
  COMBO_BANNER_URL,
  STORE_PRODUCTS,
  StoreProduct,
} from './data/catalog';

const AtelierPage = lazy(() =>
  import('./components/AtelierPage').then((m) => ({ default: m.AtelierPage }))
);
const ProductPage = lazy(() =>
  import('./components/ProductPage').then((m) => ({ default: m.ProductPage }))
);

const CATEGORIES = ['All', 'Paws & Puns', 'Best Sellers', 'Festive Drop', 'Kids'] as const;

export default function App() {
  const [view, setView] = useState<'home' | 'atelier'>(() =>
    window.location.hash === '#atelier' ? 'atelier' : 'home'
  );
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [introReady, setIntroReady] = useState(false);
  const [introUnblurred, setIntroUnblurred] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [productsVisible, setProductsVisible] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const savedScrollYRef = useRef<number>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const isDark = theme === 'dark';

  useEffect(() => {
    const syncHash = () => {
      setView(window.location.hash === '#atelier' ? 'atelier' : 'home');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    if (v.paused) {
      v.play().catch(() => {});
    }
  }, [muted]);

  useEffect(() => {
    const t = setTimeout(() => setIntroReady(true), 80);
    const tIntro = setTimeout(() => setIntroUnblurred(true), 1600);

    let prevScrolled = window.scrollY > 120;
    setIsScrolled(prevScrolled);

    const onScroll = () => {
      const next = window.scrollY > 120;
      if (next !== prevScrolled) {
        prevScrolled = next;
        setIsScrolled(next);
        if (!next) setMobileMenuOpen(false);
      }
    };

    const productsEl = document.getElementById('products');
    const observer = productsEl
      ? new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) setProductsVisible(true);
          },
          { threshold: 0.08 }
        )
      : null;
    if (productsEl && observer) observer.observe(productsEl);

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      clearTimeout(tIntro);
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, []);

  const openAtelier = () => {
    setMobileMenuOpen(false);
    window.location.hash = 'atelier';
    setView('atelier');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHome = () => {
    window.location.hash = '';
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectNavCategory = (cat: string) => {
    setActiveCategory(cat);
    setMobileMenuOpen(false);
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return STORE_PRODUCTS;
    return STORE_PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = (product: StoreProduct, size: string, qty = 1) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (i) => i.product.id === product.id && i.size === size
      );
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id && i.size === size
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [...prev, { product, size, quantity: qty }];
    });
  };

  const handleUpdateQty = (productId: string, size: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.product.id === productId && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: string) => {
    setCartItems((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.size === size))
    );
  };

  const openProductPage = (product: StoreProduct) => {
    savedScrollYRef.current = window.scrollY;
    setQuickViewProduct(product);
  };

  const closeProductPage = () => {
    const targetY = savedScrollYRef.current;
    setQuickViewProduct(null);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      });
    });
  };

  if (view === 'atelier') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#0b0e14] text-sm text-white/70">
            Loading 3D Atelier...
          </div>
        }
      >
        <AtelierPage onBackHome={openHome} />
      </Suspense>
    );
  }

  if (quickViewProduct) {
    return (
      <div
        className={`relative min-h-screen overflow-x-hidden transition-colors duration-300 ${
          isDark ? 'bg-[#050507] text-white' : 'bg-white text-[#0a0a0c]'
        }`}
      >
        <div className="pointer-events-none fixed inset-0 z-0">
          <AmbientBackground theme={theme} />
        </div>
        <div
          className={`pointer-events-none fixed inset-0 z-[1] backdrop-blur-[2px] transition-colors duration-500 ${
            isDark ? 'bg-black/10' : 'bg-white/10'
          }`}
        />

        <Suspense
          fallback={
            <div className="relative z-10 flex min-h-screen items-center justify-center text-sm opacity-70">
              Loading Product Showcase...
            </div>
          }
        >
          <ProductPage
            product={quickViewProduct}
            isDark={isDark}
            totalQty={totalCartCount}
            onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            onOpenCart={() => setCartOpen(true)}
            onOpenAtelier={() => {
              setQuickViewProduct(null);
              openAtelier();
            }}
            onBackHome={closeProductPage}
            onSelectProduct={(p) => setQuickViewProduct(p)}
            onAddToBag={handleAddToBag}
          />
        </Suspense>

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cartItems}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#050507] text-white' : 'bg-white text-[#0a0a0c]'
      }`}
    >
      {/* Layer 0: Live RGB Neon Wave Background */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <AmbientBackground theme={theme} />
      </div>

      {/* Layer 1: Outer Frosted Blur ("Yellow Zone" in wireframe — light frost so RGB neon waves stay clearly visible) */}
      <div
        className={`pointer-events-none fixed inset-0 z-[1] backdrop-blur-[2px] transition-colors duration-500 ${
          isDark ? 'bg-black/10' : 'bg-white/10'
        }`}
      />

      {/* Always-Visible Glass Top Navigation Bar in the Top Outer Margin */}
      <header className="fixed inset-x-0 top-0 z-40 w-full px-2.5 pt-3 transition-all duration-300 sm:px-5 sm:pt-4 lg:px-8">
        <div
          className={`mx-auto flex w-full max-w-[1680px] items-center justify-between rounded-full border px-5 py-2.5 shadow-lg backdrop-blur-lg transition ${
            isDark
              ? 'border-white/20 bg-black/30 text-white shadow-black/40'
              : 'border-black/15 bg-white/35 text-[#0a0a0c] shadow-black/5'
          }`}
        >
          <a
            href="#top"
            className={`inline-block text-2xl font-bold leading-none tracking-wide sm:text-3xl ${
              isDark ? 'text-white' : 'text-[#0a0a0c]'
            }`}
            style={{ fontFamily: '"Pacifico", cursive' }}
          >
            Cocoberrys
          </a>

          <nav className="hidden items-center gap-7 text-xs font-semibold uppercase tracking-wider md:flex">
            <button onClick={() => selectNavCategory('All')} className="hover:opacity-70">
              Shop All
            </button>
            <button
              onClick={() => selectNavCategory('Paws & Puns')}
              className="hover:opacity-70"
            >
              Paws &amp; Puns
            </button>
            <a href="#offers" className="hover:opacity-70">
              Offers
            </a>
            <a href="#about" className="hover:opacity-70">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCartOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                isDark
                  ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                  : 'border-black/15 bg-black/5 text-[#0a0a0c] hover:bg-black/10'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Bag</span>
              {totalCartCount > 0 && (
                <span
                  className={`flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                    isDark ? 'bg-white text-black' : 'bg-black text-white'
                  }`}
                >
                  {totalCartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              role="switch"
              aria-checked={isDark}
              aria-label="Switch between light and dark theme"
              className={`relative inline-flex h-8 w-[64px] items-center rounded-full border p-1 transition-colors duration-300 ${
                isDark
                  ? 'border-white/20 bg-white/10 text-white'
                  : 'border-black/15 bg-black/5 text-[#0a0a0c]'
              }`}
            >
              <span
                className={`absolute left-1 flex h-6 w-7 items-center justify-center rounded-full shadow transition-transform duration-300 ease-out ${
                  isDark
                    ? 'translate-x-[26px] bg-white text-black'
                    : 'translate-x-0 bg-[#0a0a0c] text-white'
                }`}
              >
                {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              </span>
              <span className="flex w-full items-center justify-between px-1.5 opacity-45">
                <Sun className="h-3 w-3" />
                <Moon className="h-3 w-3" />
              </span>
            </button>

            <button
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="inline-flex rounded-full p-1.5 hover:bg-current/10 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className={`mx-auto mt-2 w-full max-w-[1680px] rounded-2xl border p-4 shadow-xl backdrop-blur-lg md:hidden ${
              isDark
                ? 'border-white/20 bg-black/55 text-white'
                : 'border-black/15 bg-white/60 text-[#0a0a0c]'
            }`}
          >
            <div className="flex flex-col gap-2 text-sm font-semibold">
              <button
                onClick={() => selectNavCategory('All')}
                className="rounded-xl px-3 py-2 text-left hover:bg-current/5"
              >
                Shop All
              </button>
              <button
                onClick={() => selectNavCategory('Paws & Puns')}
                className="rounded-xl px-3 py-2 text-left hover:bg-current/5"
              >
                Paws &amp; Puns
              </button>
              <a
                href="#offers"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-left hover:bg-current/5"
              >
                Combo Offers
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-left hover:bg-current/5"
              >
                About Cocoberrys
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ================================================================= */}
      {/* TOP INNER BOX: VIDEO + TITLE + OFFER RIBBON (Initial Home View)   */}
      {/* ================================================================= */}
      <section
        id="top"
        className="relative z-10 flex w-full flex-col items-center px-2.5 pb-4 pt-[76px] sm:px-5 sm:pb-5 sm:pt-[88px] lg:min-h-[100svh] lg:justify-between lg:px-8 lg:pb-6 lg:pt-[92px]"
      >
        <div
          className={`relative mx-auto flex h-[56vw] min-h-[240px] max-h-[72vh] w-full max-w-[1680px] items-center justify-center overflow-hidden rounded-2xl border bg-black shadow-2xl transition-all duration-700 ease-out sm:rounded-3xl lg:my-auto lg:h-[54vw] ${
            isDark
              ? 'border-white/20 shadow-black/80'
              : 'border-black/15 shadow-black/25'
          } ${
            isScrolled ? 'scale-[0.99] opacity-95' : 'scale-100 opacity-100'
          }`}
        >
          <video
            ref={videoRef}
            src={BRAND_VIDEO_URL}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onCanPlay={(e) => {
              e.currentTarget.muted = muted;
              e.currentTarget.play().catch(() => {});
            }}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-[1800ms] ease-out ${
              introReady ? 'opacity-100' : 'opacity-0'
            } ${
              !introUnblurred
                ? 'scale-105 blur-xl'
                : isScrolled
                  ? 'scale-[1.01] blur-[2px]'
                  : 'scale-100 blur-0'
            }`}
          />

          {/* Intro Blur Overlay: stays frosted until Cocoberrys animation finishes, then fades out slowly */}
          <div
            className={`pointer-events-none absolute inset-0 bg-black/20 backdrop-blur-md transition-opacity duration-[1800ms] ease-out ${
              introUnblurred ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Frosted Glass Scroll Blur Layer (subtle) */}
          <div
            className={`pointer-events-none absolute inset-0 backdrop-blur-[2px] backdrop-saturate-110 transition-opacity duration-700 ease-out ${
              isDark ? 'bg-black/10' : 'bg-white/10'
            } ${isScrolled ? 'opacity-100' : 'opacity-0'}`}
          />

          {/* Centered Pacifico Neon Title + Scroll Cue */}
          <div
            className={`relative z-20 flex flex-col items-center select-none text-center transition-all duration-500 ease-out ${
              isScrolled
                ? 'pointer-events-none -translate-y-6 scale-75 opacity-0'
                : 'translate-y-0 scale-100 opacity-100'
            }`}
          >
            <h1
              className="neon-cocoberrys inline-flex items-baseline text-5xl font-bold leading-none tracking-normal sm:text-7xl lg:text-8xl"
              style={{
                fontFamily: '"Pacifico", cursive',
                WebkitTextStroke: '1px rgba(255,255,255,0.65)',
              }}
            >
              {'Cocoberrys'.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className="animate-neon-char inline-block transition-transform duration-200 hover:-translate-y-2 hover:scale-110"
                  style={{
                    animationDelay: `${idx * 95}ms, ${idx * 140}ms`,
                  }}
                >
                  {ch}
                </span>
              ))}
            </h1>

            <a
              href="#products"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/55 px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-white shadow-lg backdrop-blur-sm transition hover:bg-black/80"
            >
              <span>Scroll</span>
              <ChevronsDown className="h-3.5 w-3.5 animate-bounce text-sky-300" />
            </a>
          </div>

          {/* Corner Controls inside Video Box */}
          <button
            onClick={toggleFullscreen}
            className="absolute bottom-3.5 left-3.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white/90 backdrop-blur-sm transition hover:bg-black/75 sm:bottom-4 sm:left-4"
            aria-label="Toggle fullscreen"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => setMuted((m) => !m)}
            className="absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-sm transition hover:bg-black/75 sm:bottom-4 sm:right-4"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{muted ? 'Sound' : 'Mute'}</span>
          </button>
        </div>

        {/* Exclusive Offers Ribbon below video (matched to top navbar) */}
        <a
          href="#offers"
          aria-label="View Cocoberrys exclusive offers"
          className={`relative mt-4 flex w-full max-w-[1680px] items-center overflow-hidden rounded-full border py-2.5 shadow-lg backdrop-blur-lg transition hover:opacity-90 sm:mt-5 lg:mt-6 ${
            isDark
              ? 'border-white/20 bg-black/30 text-white shadow-black/40'
              : 'border-black/15 bg-white/35 text-[#0a0a0c] shadow-black/5'
          }`}
        >
          <div className="animate-ribbon-marquee items-center text-[11px] font-semibold uppercase tracking-[0.18em] sm:text-xs">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Exclusive Offer: Any 2 Tees for ₹1,499 ⚡
                </span>
                <span className={isDark ? 'text-white/35' : 'text-black/35'}>•</span>
                <span>Buy 3 Bundle Starting at ₹1,599</span>
                <span className={isDark ? 'text-white/35' : 'text-black/35'}>•</span>
                <span>Free Shipping Across India on Prepaid Orders</span>
                <span className={isDark ? 'text-white/35' : 'text-black/35'}>•</span>
                <span>100% Matte Combed Cotton • 180 GSM</span>
                <span className={isDark ? 'text-white/35' : 'text-black/35'}>•</span>
                <span>New Cat-Mood Drops Every Week</span>
                <span className={isDark ? 'text-white/35' : 'text-black/35'}>•</span>
              </div>
            ))}
          </div>
        </a>
      </section>

      {/* ================================================================= */}
      {/* BOTTOM INNER BOX: RICH GLASS FROSTED CATALOGUE                    */}
      {/* ================================================================= */}
      <section
        id="products"
        className="relative z-10 mx-auto w-full px-2.5 pb-4 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6"
      >
        <div
          className={`mx-auto w-full max-w-[1680px] rounded-2xl border p-4 shadow-2xl backdrop-blur-2xl transition-all duration-700 ease-out sm:rounded-3xl sm:p-8 lg:p-10 ${
            isDark
              ? 'border-white/20 bg-black/55 text-white shadow-black/70'
              : 'border-black/15 bg-white/70 text-[#0a0a0c] shadow-black/10'
          } ${
            productsVisible
              ? 'translate-y-0 scale-100 opacity-100'
              : 'translate-y-0 opacity-100 lg:translate-y-10 lg:scale-[0.98] lg:opacity-0'
          }`}
        >
          <div
            className={`flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end ${
              isDark ? 'border-white/15' : 'border-black/15'
            }`}
          >
            <div>
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                All Products ({filteredProducts.length})
              </h2>
              <p
                className={`mt-1 text-xs sm:text-sm ${
                  isDark ? 'text-white/60' : 'text-black/60'
                }`}
              >
                100% Matte Cotton • Any 2 Tees for ₹1,499
              </p>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? isDark
                          ? 'border-white bg-white text-black'
                          : 'border-black bg-black text-white'
                        : isDark
                          ? 'border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/15'
                          : 'border-black/15 bg-black/[0.05] text-black/80 hover:bg-black/10'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => openProductPage(product)}
                className="group cursor-pointer"
              >
                <div
                  className={`relative aspect-[4/5] overflow-hidden rounded-xl border sm:rounded-2xl ${
                    isDark
                      ? 'border-white/15 bg-white/[0.06]'
                      : 'border-black/10 bg-white/80'
                  }`}
                >
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {product.badge && (
                    <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black sm:left-3 sm:top-3">
                      {product.badge}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex items-start justify-between gap-2 sm:mt-3">
                  <div className="min-w-0">
                    <h3 className="line-clamp-1 text-xs font-semibold group-hover:underline sm:text-sm">
                      {product.title}
                    </h3>
                    <p
                      className={`text-[11px] sm:text-xs ${
                        isDark ? 'text-white/55' : 'text-black/55'
                      }`}
                    >
                      {product.category}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold sm:text-sm">
                    ₹{product.priceInr}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SUPER SAVER COMBO OFFERS SECTION                                  */}
      {/* ================================================================= */}
      <section
        id="offers"
        className="relative z-10 mx-auto w-full px-2.5 pb-4 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6"
      >
        <div
          className={`mx-auto grid w-full max-w-[1680px] items-center overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-2xl sm:rounded-3xl lg:grid-cols-12 ${
            isDark
              ? 'border-white/20 bg-black/60 text-white shadow-black/70'
              : 'border-black/15 bg-white/75 text-[#0a0a0c] shadow-black/10'
          }`}
        >
          <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-amber-500">
              Combo Deals &amp; Special Perks ⚡
            </span>
            <h2 className="mt-3 text-2xl font-black uppercase tracking-tight sm:text-4xl lg:text-5xl">
              Super Saver Combos — Any 2 for ₹1,499
            </h2>
            <p
              className={`mt-3 max-w-xl text-sm leading-relaxed ${
                isDark ? 'text-white/70' : 'text-black/70'
              }`}
            >
              Mix and match across 53+ aesthetic graphic tees and cat-mood styles, or
              grab our Buy 3 bundle starting at ₹1,599. Automatic savings applied in
              your bag.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://www.cocoberrys.com/collections/new-year-combo-deal-any-2-for-1499-%E2%9A%A1"
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider transition ${
                  isDark
                    ? 'bg-white text-black hover:bg-neutral-200'
                    : 'bg-black text-white hover:bg-neutral-800'
                }`}
              >
                Shop Combo Deals <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                onClick={openAtelier}
                className={`inline-flex items-center gap-2 rounded-full border px-6 py-3 text-xs font-bold uppercase tracking-wider transition ${
                  isDark
                    ? 'border-white/25 hover:bg-white/10'
                    : 'border-black/20 hover:bg-black/5'
                }`}
              >
                Preview in 3D Atelier
              </button>
            </div>
          </div>

          <div className="h-60 sm:h-72 lg:col-span-5 lg:h-full">
            <img
              src={COMBO_BANNER_URL}
              alt="Cocoberrys Super Saver Combos"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* OUR PROMISES (4-Column Frosted Glass Grid)                        */}
      {/* ================================================================= */}
      <section className="relative z-10 mx-auto w-full px-2.5 pb-4 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6">
        <div
          className={`mx-auto w-full max-w-[1680px] rounded-2xl border p-6 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-10 ${
            isDark
              ? 'border-white/20 bg-black/55 text-white shadow-black/70'
              : 'border-black/15 bg-white/70 text-[#0a0a0c] shadow-black/10'
          }`}
        >
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Our Promises</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Sparkles,
                title: 'Premium Quality',
                desc: '100% Super-Combed Cotton. Soft, breathable, and made to last.',
              },
              {
                icon: Truck,
                title: 'Fast Shipping',
                desc: 'Pan India delivery. We get your favorites to you as fast as possible!',
              },
              {
                icon: ShieldCheck,
                title: 'Secure Payments',
                desc: '100% Safe Checkout. We support UPI, Cards, and Netbanking.',
              },
              {
                icon: RefreshCw,
                title: 'Easy Exchanges',
                desc: 'Not the right fit? No worries! 7-day hassle-free exchange policy.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`rounded-2xl border p-5 ${
                    isDark
                      ? 'border-white/10 bg-white/[0.04]'
                      : 'border-black/10 bg-white/70'
                  }`}
                >
                  <Icon className="h-5 w-5 text-sky-500" />
                  <h3 className="mt-3 text-sm font-bold">{item.title}</h3>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isDark ? 'text-white/65' : 'text-black/65'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* ABOUT: WHY CHOOSE COCOBERRYS?                                     */}
      {/* ================================================================= */}
      <section
        id="about"
        className="relative z-10 mx-auto w-full px-2.5 pb-4 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6"
      >
        <div
          className={`mx-auto w-full max-w-[1680px] rounded-2xl border p-6 text-center shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-12 ${
            isDark
              ? 'border-white/20 bg-black/55 text-white shadow-black/70'
              : 'border-black/15 bg-white/70 text-[#0a0a0c] shadow-black/10'
          }`}
        >
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-sky-500">
            100% Made in India • 180 GSM Cotton
          </span>
          <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-4xl">
            Why Choose Cocoberrys?
          </h2>
          <p
            className={`mx-auto mt-4 max-w-3xl text-sm leading-relaxed sm:text-base ${
              isDark ? 'text-white/75' : 'text-black/75'
            }`}
          >
            “Authenticity is at our core. Every piece you see is an{' '}
            <strong className="font-bold">Original Design</strong>, created with passion
            and crafted from premium 180 GSM cotton. At Cocoberrys, we believe your
            clothes should speak your mind — we deliver quality that vibes with your
            personality. We are proud to be{' '}
            <strong className="font-bold">100% Made in India</strong>, supporting local
            artisans while delivering global-standard quality to your doorstep.”
          </p>
          <div className="mt-7">
            <a
              href="#products"
              className={`inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-bold uppercase tracking-wider transition ${
                isDark
                  ? 'bg-white text-black hover:bg-neutral-200'
                  : 'bg-black text-white hover:bg-neutral-800'
              }`}
            >
              Shop the Collection <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FOOTER: QUICK LINKS + SUBSCRIBE + POLICIES                        */}
      {/* ================================================================= */}
      <footer className="relative z-10 mx-auto w-full px-2.5 pb-4 sm:px-5 sm:pb-5 lg:px-8 lg:pb-6">
        <div
          className={`mx-auto w-full max-w-[1680px] rounded-2xl border p-6 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-10 ${
            isDark
              ? 'border-white/20 bg-black/65 text-white shadow-black/70'
              : 'border-black/15 bg-white/80 text-[#0a0a0c] shadow-black/10'
          }`}
        >
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <span
                className="text-3xl font-bold"
                style={{ fontFamily: '"Pacifico", cursive' }}
              >
                Cocoberrys
              </span>
              <p
                className={`mt-2 max-w-xs text-xs leading-relaxed ${
                  isDark ? 'text-white/60' : 'text-black/60'
                }`}
              >
                Aesthetic graphic t-shirts &amp; charming cat-themed apparel crafted in
                100% matte combed cotton.
              </p>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-bold uppercase tracking-wider">Quick Links</h3>
              <ul
                className={`mt-3 grid grid-cols-2 gap-y-2 text-xs ${
                  isDark ? 'text-white/70' : 'text-black/70'
                }`}
              >
                {[
                  ['About us', 'https://www.cocoberrys.com/pages/about-us'],
                  ['Contact us', 'https://www.cocoberrys.com/pages/contact'],
                  ['Exchange & Return', 'https://www.cocoberrys.com/policies/refund-policy'],
                  ['Shipping Policy', 'https://www.cocoberrys.com/policies/shipping-policy'],
                  ['Privacy Policy', 'https://www.cocoberrys.com/policies/privacy-policy'],
                  ['Terms of Service', 'https://www.cocoberrys.com/policies/terms-of-service'],
                ].map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-bold uppercase tracking-wider">
                Subscribe to our emails
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) {
                    setSubscribed(true);
                    setNewsletterEmail('');
                    setTimeout(() => setSubscribed(false), 3000);
                  }
                }}
                className="mt-3 flex gap-2"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Email address"
                  className={`flex-1 rounded-full border px-4 py-2 text-xs outline-none ${
                    isDark
                      ? 'border-white/20 bg-white/10 text-white placeholder-white/50'
                      : 'border-black/15 bg-white text-black placeholder-black/45'
                  }`}
                />
                <button
                  type="submit"
                  className={`inline-flex items-center gap-1 rounded-full px-5 py-2 text-xs font-bold transition ${
                    isDark
                      ? 'bg-white text-black hover:bg-neutral-200'
                      : 'bg-black text-white hover:bg-neutral-800'
                  }`}
                >
                  {subscribed ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Joined
                    </>
                  ) : (
                    'Join'
                  )}
                </button>
              </form>
            </div>
          </div>

          <div
            className={`mt-8 flex flex-col justify-between gap-2 border-t pt-5 text-xs sm:flex-row sm:items-center ${
              isDark ? 'border-white/10 text-white/50' : 'border-black/10 text-black/50'
            }`}
          >
            <span>© 2026, Cocoberrys • Powered by Shopify</span>
            <span>All rights reserved</span>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
      />
    </div>
  );
}
