import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  ExternalLink,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Moon,
  Truck,
  Wind,
  X,
} from 'lucide-react';
import { STORE_PRODUCTS, StoreProduct } from '../data/catalog';
import { useDeviceCapability } from '../utils/deviceCapability';
import type { TeeAnimMode } from './TShirt3DShowcase';

const TShirt3DShowcase = lazy(() =>
  import('./TShirt3DShowcase').then((m) => ({ default: m.TShirt3DShowcase }))
);

interface ProductPageProps {
  product: StoreProduct;
  isDark: boolean;
  totalQty: number;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onOpenAtelier: () => void;
  onBackHome: () => void;
  onSelectProduct: (product: StoreProduct) => void;
  onAddToBag: (product: StoreProduct, size: string, qty?: number) => void;
}

type GalleryView = '3d' | 'front' | 'detail' | 'fit';

const SIZE_CHART = [
  { size: 'S', chest: '38"', length: '26.5"', shoulder: '17.5"' },
  { size: 'M', chest: '40"', length: '27.5"', shoulder: '18.5"' },
  { size: 'L', chest: '42"', length: '28.5"', shoulder: '19.5"' },
  { size: 'XL', chest: '44"', length: '29.5"', shoulder: '20.5"' },
  { size: '2XL', chest: '46"', length: '30.5"', shoulder: '21.5"' },
];

interface ProductReview {
  id: string;
  author: string;
  rating: number;
  sizeBought: string;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

const DEFAULT_REVIEWS: ProductReview[] = [
  {
    id: 'r1',
    author: 'Aarav M.',
    rating: 5,
    sizeBought: 'L',
    date: '2 days ago',
    title: 'Super soft 180 GSM cotton & sharp print',
    comment:
      'The matte combed cotton feels noticeably heavier and softer than regular tees. Washed twice already and the illustration still looks brand new.',
    verified: true,
  },
  {
    id: 'r2',
    author: 'Sneha K.',
    rating: 5,
    sizeBought: 'M',
    date: '1 week ago',
    title: 'Relaxed fit is spot on',
    comment:
      'Ordered in the Super Saver combo. The unisex crew fit drapes nicely without feeling boxy, and the cat artwork gets compliments everywhere.',
    verified: true,
  },
  {
    id: 'r3',
    author: 'Rohan D.',
    rating: 5,
    sizeBought: 'XL',
    date: '2 weeks ago',
    title: 'Zero shrinkage & fast delivery',
    comment:
      'Arrived within 3 days. Breathable for Indian weather and the colors match the 3D preview accurately.',
    verified: true,
  },
];

export const ProductPage: React.FC<ProductPageProps> = ({
  product,
  isDark,
  totalQty,
  onToggleTheme,
  onOpenCart,
  onOpenAtelier,
  onBackHome,
  onSelectProduct,
  onAddToBag,
}) => {
  const capability = useDeviceCapability();
  const isCapable = capability === 'capable';

  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[1] || product.sizes[0] || 'M'
  );
  const [qty, setQty] = useState<number>(1);
  const [added, setAdded] = useState(false);
  const [activeView, setActiveView] = useState<GalleryView>(
    isCapable ? '3d' : 'front'
  );
  const [knitKey, setKnitKey] = useState<number>(0);
  const [animMode, setAnimMode] = useState<TeeAnimMode>('auto');
  const [openAccordion, setOpenAccordion] = useState<
    'fabric' | 'care' | 'shipping' | null
  >('fabric');
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [reviews, setReviews] = useState<ProductReview[]>(DEFAULT_REVIEWS);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    setSelectedSize(product.sizes[1] || product.sizes[0] || 'M');
    setQty(1);
    setAdded(false);
    setActiveView(isCapable ? '3d' : 'front');
    setAnimMode('auto');
    setKnitKey((k) => k + 1);
    document.getElementById('product-page-root')?.scrollTo({
      top: 0,
      behavior: 'auto',
    });
  }, [product, isCapable]);

  const activeSize = product.sizes.includes(selectedSize)
    ? selectedSize
    : product.sizes[0];

  const discountPct = Math.round(
    ((product.compareAtInr - product.priceInr) / product.compareAtInr) * 100
  );

  const relatedProducts = useMemo(() => {
    const sameCategory = STORE_PRODUCTS.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = STORE_PRODUCTS.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [product.id, product.category]);

  const show3DTee = isCapable && activeView === '3d';

  const handleAdd = () => {
    onAddToBag(product, activeSize, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      id="product-page-root"
      className={`animate-modal-lite relative max-h-[92vh] w-full max-w-[1480px] overflow-y-auto rounded-2xl border shadow-2xl sm:rounded-3xl ${
        isDark
          ? 'border-white/20 bg-[#0d0f14] text-white'
          : 'border-black/15 bg-white text-[#0a0a0c]'
      }`}
    >
      {/* Popup Top Bar */}
      <header
        className={`sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 backdrop-blur-md sm:px-6 ${
          isDark
            ? 'border-white/10 bg-[#0d0f14]/90 text-white'
            : 'border-black/10 bg-white/90 text-[#0a0a0c]'
        }`}
      >
        <button
          type="button"
          onClick={onBackHome}
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Store</span>
        </button>

        <div className="hidden items-center gap-2 text-xs opacity-75 md:flex">
          <button type="button" onClick={onBackHome} className="hover:underline">
            Home
          </button>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="max-w-[260px] truncate font-semibold opacity-100">
            {product.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              isDark
                ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                : 'border-black/15 bg-black/5 text-[#0a0a0c] hover:bg-black/10'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Bag ({totalQty})
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
              isDark
                ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                : 'border-black/15 bg-black/5 text-[#0a0a0c] hover:bg-black/10'
            }`}
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onBackHome}
            aria-label="Close product popup"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
              isDark
                ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                : 'border-black/15 bg-black/5 text-[#0a0a0c] hover:bg-black/10'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Product Content */}
      <main className="mx-auto w-full p-3 sm:p-6 lg:p-8">
        <div
          key={product.id}
          className={`grid w-full overflow-hidden rounded-2xl border sm:rounded-3xl lg:grid-cols-12 ${
            isDark
              ? 'border-white/15 bg-[#12151c] text-white'
              : 'border-black/10 bg-[#fafafa] text-[#0a0a0c]'
          }`}
        >
          {/* Left 7 Columns: Classic Left Thumbnail Rail + Main 3D/2D Stage */}
          <div
            className={`relative flex flex-col-reverse gap-3 p-4 sm:flex-row sm:p-6 lg:col-span-7 ${
              isDark ? 'bg-[#0b0d12]/80' : 'bg-[#f4f4f6]/85'
            }`}
          >
            {/* Left Vertical Thumbnail Strip (classic website gallery) */}
            <div className="flex shrink-0 flex-row justify-center gap-2.5 sm:w-20 sm:flex-col sm:justify-start">
              {isCapable && (
                <button
                  type="button"
                  onClick={() => setActiveView('3d')}
                  className={`group relative flex aspect-[4/5] w-16 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border text-[10px] font-bold transition sm:w-full ${
                    activeView === '3d'
                      ? isDark
                        ? 'border-white bg-white/15 text-white'
                        : 'border-black bg-white text-black shadow-sm'
                      : isDark
                        ? 'border-white/15 bg-black/30 text-white/70 hover:border-white/40'
                        : 'border-black/10 bg-white/60 text-neutral-600 hover:border-black/35'
                  }`}
                  title="Interactive 3D Tee"
                >
                  <svg
                    viewBox="0 0 36 36"
                    fill="none"
                    className="h-8 w-8"
                    aria-hidden="true"
                  >
                    {/* 3D Orbital Ring */}
                    <ellipse
                      cx="18"
                      cy="26.5"
                      rx="13.5"
                      ry="3.6"
                      stroke="#0ea5e9"
                      strokeWidth="1.5"
                      strokeDasharray="3 2"
                    />
                    {/* Crewneck T-Shirt Silhouette */}
                    <path
                      d="M13 6.5C14.2 8.4 16 9.3 18 9.3C20 9.3 21.8 8.4 23 6.5L29.5 9.2L32 15.2L27.2 17.1L25.5 13.5V27.5H10.5V13.5L8.8 17.1L4 15.2L6.5 9.2L13 6.5Z"
                      fill="currentColor"
                      fillOpacity="0.1"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="rounded-full bg-sky-500/15 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-sky-500">
                    3D
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveView('front')}
                className={`aspect-[4/5] w-16 overflow-hidden rounded-xl border transition sm:w-full ${
                  activeView === 'front'
                    ? isDark
                      ? 'border-white ring-1 ring-white'
                      : 'border-black ring-1 ring-black'
                    : isDark
                      ? 'border-white/15 opacity-75 hover:opacity-100'
                      : 'border-black/10 opacity-80 hover:opacity-100'
                }`}
                title="Front Product View"
              >
                <img
                  src={product.imageUrl}
                  alt={`${product.title} front`}
                  className="h-full w-full object-cover"
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveView('detail')}
                className={`aspect-[4/5] w-16 overflow-hidden rounded-xl border transition sm:w-full ${
                  activeView === 'detail'
                    ? isDark
                      ? 'border-white ring-1 ring-white'
                      : 'border-black ring-1 ring-black'
                    : isDark
                      ? 'border-white/15 opacity-75 hover:opacity-100'
                      : 'border-black/10 opacity-80 hover:opacity-100'
                }`}
                title="Print Detail Close-Up"
              >
                <img
                  src={product.imageUrl}
                  alt={`${product.title} detail`}
                  className="h-full w-full scale-150 object-cover object-center"
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveView('fit')}
                className={`aspect-[4/5] w-16 overflow-hidden rounded-xl border transition sm:w-full ${
                  activeView === 'fit'
                    ? isDark
                      ? 'border-white ring-1 ring-white'
                      : 'border-black ring-1 ring-black'
                    : isDark
                      ? 'border-white/15 opacity-75 hover:opacity-100'
                      : 'border-black/10 opacity-80 hover:opacity-100'
                }`}
                title="Collar & Fabric Fit"
              >
                <img
                  src={product.imageUrl}
                  alt={`${product.title} fit`}
                  className="h-full w-full scale-125 object-cover object-top"
                />
              </button>
            </div>

            {/* Main 3D / Image Stage */}
            <div className="relative flex w-full min-w-0 flex-1 items-center justify-center overflow-hidden rounded-2xl">
              {/* Icon-Only Interactive 3D Controls with Hover Tooltips */}
              {show3DTee && (
                <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
                  <div className="group relative flex items-center justify-end">
                    <span
                      className={`pointer-events-none mr-2 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 ${
                        isDark
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-900 text-white'
                      }`}
                    >
                      Re-knit Reveal
                    </span>
                    <button
                      type="button"
                      onClick={() => setKnitKey((k) => k + 1)}
                      aria-label="Re-knit Reveal"
                      className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition ${
                        isDark
                          ? 'border-white/20 bg-black/55 text-white hover:bg-white/20'
                          : 'border-black/15 bg-white/85 text-neutral-800 hover:bg-white'
                      }`}
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="group relative flex items-center justify-end">
                    <span className="pointer-events-none mr-2 whitespace-nowrap rounded-full bg-neutral-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
                      360° Rotate
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAnimMode((m) => (m === 'turn' ? 'auto' : 'turn'))
                      }
                      aria-label="360° Rotate"
                      className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition ${
                        animMode === 'turn'
                          ? 'border-sky-500 bg-sky-500 text-white'
                          : isDark
                            ? 'border-white/20 bg-black/55 text-white hover:bg-white/20'
                            : 'border-black/15 bg-white/85 text-neutral-800 hover:bg-white'
                      }`}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="group relative flex items-center justify-end">
                    <span className="pointer-events-none mr-2 whitespace-nowrap rounded-full bg-neutral-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
                      Wind Breeze
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAnimMode((m) => (m === 'wave' ? 'auto' : 'wave'))
                      }
                      aria-label="Wind Breeze"
                      className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition ${
                        animMode === 'wave'
                          ? 'border-sky-500 bg-sky-500 text-white'
                          : isDark
                            ? 'border-white/20 bg-black/55 text-white hover:bg-white/20'
                            : 'border-black/15 bg-white/85 text-neutral-800 hover:bg-white'
                      }`}
                    >
                      <Wind className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {show3DTee ? (
                <Suspense
                  fallback={
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="max-h-[520px] w-full object-contain opacity-80"
                    />
                  }
                >
                  <TShirt3DShowcase
                    key={product.id}
                    imageUrl={product.imageUrl}
                    title={product.title}
                    isDark={isDark}
                    knitKey={knitKey}
                    animMode={animMode}
                  />
                </Suspense>
              ) : (
                <div className="flex h-[420px] w-full items-center justify-center overflow-hidden sm:h-[520px] lg:h-[620px]">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className={`max-h-full w-full object-contain transition-transform duration-500 ${
                      activeView === 'detail'
                        ? 'scale-150'
                        : activeView === 'fit'
                          ? 'scale-125 object-top'
                          : 'scale-100'
                    }`}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Columns: Full Shopify-Style Details & Buy Box */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold uppercase tracking-widest ${
                    isDark ? 'text-white/55' : 'text-neutral-500'
                  }`}
                >
                  Cocoberrys • {product.category}
                </span>
                <a
                  href="#product-reviews"
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold transition hover:opacity-80 ${
                    isDark
                      ? 'border-amber-400/35 bg-amber-400/15 text-amber-300'
                      : 'border-amber-500/30 bg-amber-50 text-amber-800'
                  }`}
                >
                  <span className="inline-flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </span>
                  <span>4.9 ({125 + reviews.length} Reviews)</span>
                </a>
              </div>

              <h1 className="mt-2 text-2xl font-bold leading-snug sm:text-3xl">
                {product.title}
              </h1>
              <p
                className={`mt-1.5 text-sm ${
                  isDark ? 'text-white/65' : 'text-neutral-600'
                }`}
              >
                {product.fabricNote}
              </p>

              {/* Pricing */}
              <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold">₹{product.priceInr}</span>
                <span
                  className={`text-base line-through ${
                    isDark ? 'text-white/40' : 'text-neutral-400'
                  }`}
                >
                  ₹{product.compareAtInr}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-500">
                  Save {discountPct}%
                </span>
              </div>
              <p
                className={`mt-1 text-xs ${
                  isDark ? 'text-white/55' : 'text-neutral-500'
                }`}
              >
                Inclusive of all taxes • Free India shipping on prepaid orders
              </p>

              {/* Combo Offer Callout */}
              <div
                className={`mt-5 rounded-xl border px-4 py-3 text-xs ${
                  isDark
                    ? 'border-amber-400/30 bg-amber-400/10 text-amber-200'
                    : 'border-amber-500/30 bg-amber-50 text-amber-900'
                }`}
              >
                <span className="font-bold">⚡ Super Saver Combo:</span> Any 2 Tees
                for <span className="font-bold">₹1,499</span> or Buy 3 starting at{' '}
                <span className="font-bold">₹1,599</span>.
              </div>

              {/* Size Picker + Size Guide */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Select Size: {activeSize}</span>
                  <button
                    type="button"
                    onClick={() => setShowSizeChart(true)}
                    className="inline-flex items-center gap-1 underline opacity-80 hover:opacity-100"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    Size Guide
                  </button>
                </div>
                <div className="mt-2.5 grid grid-cols-5 gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border py-3 text-xs font-bold transition ${
                        activeSize === size
                          ? isDark
                            ? 'border-white bg-white text-black'
                            : 'border-[#111111] bg-[#111111] text-white'
                          : isDark
                            ? 'border-white/20 bg-white/5 text-white hover:border-white'
                            : 'border-neutral-300 bg-white text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity + Add to Bag */}
              <div className="mt-6 flex items-center gap-3">
                <div
                  className={`inline-flex items-center rounded-full border px-2 py-1.5 ${
                    isDark ? 'border-white/20' : 'border-black/15'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="rounded-full p-2 hover:opacity-70"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="rounded-full p-2 hover:opacity-70"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition ${
                    isDark
                      ? 'bg-white text-black hover:bg-neutral-200'
                      : 'bg-[#111111] text-white hover:bg-neutral-800'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Bag
                    </>
                  ) : (
                    `Add to Bag — ₹${product.priceInr * qty}`
                  )}
                </button>
              </div>

              <a
                href={product.productUrl}
                target="_blank"
                rel="noreferrer"
                className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-full border py-3 text-xs font-semibold transition ${
                  isDark
                    ? 'border-white/20 text-white/85 hover:border-white hover:text-white'
                    : 'border-neutral-300 text-neutral-700 hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                Buy Direct on Cocoberrys Shopify{' '}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              {/* Product Details Accordions */}
              <div
                className={`mt-7 divide-y border-t border-b text-xs ${
                  isDark
                    ? 'divide-white/10 border-white/10'
                    : 'divide-black/10 border-black/10'
                }`}
              >
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion((v) => (v === 'fabric' ? null : 'fabric'))
                    }
                    className="flex w-full items-center justify-between py-3.5 font-semibold"
                  >
                    <span>Fabric &amp; Fit Specifications</span>
                    <ChevronDown
                      className={`h-4 w-4 transition ${
                        openAccordion === 'fabric' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'fabric' && (
                    <ul
                      className={`space-y-1.5 pb-4 leading-relaxed ${
                        isDark ? 'text-white/70' : 'text-neutral-600'
                      }`}
                    >
                      <li>• 100% Super Combed Matte Cotton (180 GSM)</li>
                      <li>• Bio-washed &amp; pre-shrunk for zero shrinkage</li>
                      <li>• Unisex relaxed crew neck silhouette</li>
                      <li>• High-definition crack-resistant graphic print</li>
                    </ul>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion((v) => (v === 'care' ? null : 'care'))
                    }
                    className="flex w-full items-center justify-between py-3.5 font-semibold"
                  >
                    <span>Wash &amp; Care Instructions</span>
                    <ChevronDown
                      className={`h-4 w-4 transition ${
                        openAccordion === 'care' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'care' && (
                    <p
                      className={`pb-4 leading-relaxed ${
                        isDark ? 'text-white/70' : 'text-neutral-600'
                      }`}
                    >
                      Machine wash cold inside-out with like colors. Do not bleach or
                      iron directly over the printed graphic. Tumble dry low or hang
                      dry in shade.
                    </p>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion((v) =>
                        v === 'shipping' ? null : 'shipping'
                      )
                    }
                    className="flex w-full items-center justify-between py-3.5 font-semibold"
                  >
                    <span>Shipping &amp; 7-Day Returns</span>
                    <ChevronDown
                      className={`h-4 w-4 transition ${
                        openAccordion === 'shipping' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'shipping' && (
                    <p
                      className={`pb-4 leading-relaxed ${
                        isDark ? 'text-white/70' : 'text-neutral-600'
                      }`}
                    >
                      Orders are processed within 1 business day and shipped across
                      India (3–6 business days delivery). Easy 7-day size exchange or
                      return on unused tees.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Trust Footer inside Buy Box */}
            <div
              className={`mt-6 flex flex-wrap items-center justify-between gap-2 text-[11px] ${
                isDark ? 'text-white/60' : 'text-neutral-500'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                100% Made in India
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-sky-500" />
                Fast Dispatch • Tracked Delivery
              </span>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section (Prominent Full-Width Card) */}
        <section
          id="product-reviews"
          className={`mx-auto mt-6 w-full max-w-[1680px] rounded-2xl border p-6 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-8 lg:p-10 ${
            isDark
              ? 'border-white/20 bg-black/60 text-white shadow-black/70'
              : 'border-black/15 bg-white/80 text-[#0a0a0c] shadow-black/10'
          }`}
        >
          <div className="flex flex-col justify-between gap-6 border-b border-current/10 pb-8 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black tracking-tight sm:text-6xl">
                    4.9
                  </span>
                  <span className="text-lg font-semibold opacity-55">/ 5</span>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className="h-5 w-5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs font-medium opacity-70">
                  Based on {125 + reviews.length} verified Cocoberrys buyers
                </p>
              </div>

              {/* Rating Distribution Bars */}
              <div className="w-full space-y-1.5 sm:w-64">
                {[
                  { stars: 5, pct: 88 },
                  { stars: 4, pct: 9 },
                  { stars: 3, pct: 3 },
                ].map((bar) => (
                  <div
                    key={bar.stars}
                    className="flex items-center gap-2 text-xs font-medium"
                  >
                    <span className="w-8 opacity-75">{bar.stars}★</span>
                    <div
                      className={`h-2 flex-1 overflow-hidden rounded-full ${
                        isDark ? 'bg-white/10' : 'bg-black/10'
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${bar.pct}%` }}
                      />
                    </div>
                    <span className="w-9 text-right opacity-65">{bar.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span
                  className={`rounded-full border px-3 py-1 ${
                    isDark ? 'border-white/15 bg-white/5' : 'border-black/10 bg-black/5'
                  }`}
                >
                  98% Recommend
                </span>
                <span
                  className={`rounded-full border px-3 py-1 ${
                    isDark ? 'border-white/15 bg-white/5' : 'border-black/10 bg-black/5'
                  }`}
                >
                  True to Size Fit
                </span>
                <span
                  className={`rounded-full border px-3 py-1 ${
                    isDark ? 'border-white/15 bg-white/5' : 'border-black/10 bg-black/5'
                  }`}
                >
                  180 GSM Soft Cotton
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewForm((v) => !v)}
                className={`mt-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  isDark
                    ? 'bg-white text-black hover:bg-neutral-200'
                    : 'bg-[#111111] text-white hover:bg-neutral-800'
                }`}
              >
                {showReviewForm ? 'Cancel' : 'Write a Review'}
              </button>
            </div>
          </div>

          {showReviewForm && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reviewName.trim() || !reviewComment.trim()) return;
                setReviews((prev) => [
                  {
                    id: `r-${Date.now()}`,
                    author: reviewName.trim(),
                    rating: reviewRating,
                    sizeBought: activeSize,
                    date: 'Just now',
                    title: reviewTitle.trim() || 'Great quality tee!',
                    comment: reviewComment.trim(),
                    verified: false,
                  },
                  ...prev,
                ]);
                setReviewName('');
                setReviewTitle('');
                setReviewComment('');
                setReviewRating(5);
                setShowReviewForm(false);
              }}
              className={`mt-6 grid gap-4 rounded-2xl border p-5 sm:grid-cols-2 ${
                isDark
                  ? 'border-white/15 bg-white/[0.04]'
                  : 'border-black/10 bg-black/[0.03]'
              }`}
            >
              <input
                type="text"
                required
                placeholder="Your name"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                className={`rounded-xl border px-3.5 py-2.5 text-xs outline-none ${
                  isDark
                    ? 'border-white/20 bg-black/40 text-white placeholder-white/45'
                    : 'border-black/15 bg-white text-black placeholder-black/45'
                }`}
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold">Rating:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewRating(n)}
                      className="p-1"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          n <= reviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'opacity-30'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                placeholder="Review headline"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                className={`rounded-xl border px-3.5 py-2.5 text-xs outline-none sm:col-span-2 ${
                  isDark
                    ? 'border-white/20 bg-black/40 text-white placeholder-white/45'
                    : 'border-black/15 bg-white text-black placeholder-black/45'
                }`}
              />
              <textarea
                rows={3}
                required
                placeholder="Share your thoughts on fabric, print, and fit..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className={`rounded-xl border px-3.5 py-2.5 text-xs outline-none sm:col-span-2 ${
                  isDark
                    ? 'border-white/20 bg-black/40 text-white placeholder-white/45'
                    : 'border-black/15 bg-white text-black placeholder-black/45'
                }`}
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className={`rounded-full px-6 py-2.5 text-xs font-bold transition ${
                    isDark
                      ? 'bg-white text-black hover:bg-neutral-200'
                      : 'bg-black text-white hover:bg-neutral-800'
                  }`}
                >
                  Submit Review
                </button>
              </div>
            </form>
          )}

          {/* Review Cards Grid */}
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  isDark
                    ? 'border-white/10 bg-white/[0.04]'
                    : 'border-black/10 bg-white/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'opacity-25'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] opacity-55">{rev.date}</span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold">{rev.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-75">
                    {rev.comment}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-3 text-[11px]">
                  <span className="font-semibold">
                    {rev.author}{' '}
                    <span className="opacity-55">• Size {rev.sizeBought}</span>
                  </span>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                      <Check className="h-3 w-3" /> Verified Buyer
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Related Products Grid */}
        <section
          className={`mx-auto mt-6 w-full max-w-[1680px] rounded-2xl border p-5 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-8 ${
            isDark
              ? 'border-white/20 bg-black/55 text-white shadow-black/70'
              : 'border-black/15 bg-white/75 text-[#0a0a0c] shadow-black/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight sm:text-xl">
              You May Also Like
            </h2>
            <button
              type="button"
              onClick={onBackHome}
              className="text-xs font-semibold underline opacity-75 hover:opacity-100"
            >
              View All Tees
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectProduct(item)}
                className="group cursor-pointer"
              >
                <div
                  className={`aspect-[4/5] overflow-hidden rounded-xl border sm:rounded-2xl ${
                    isDark
                      ? 'border-white/15 bg-white/[0.06]'
                      : 'border-black/10 bg-white/80'
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="line-clamp-1 text-xs font-semibold group-hover:underline sm:text-sm">
                      {item.title}
                    </h3>
                    <p
                      className={`text-[11px] ${
                        isDark ? 'text-white/55' : 'text-black/55'
                      }`}
                    >
                      {item.category}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold sm:text-sm">
                    ₹{item.priceInr}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Size Chart Modal */}
      {showSizeChart && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSizeChart(false);
          }}
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
              isDark
                ? 'border-white/20 bg-[#111318] text-white'
                : 'border-black/15 bg-white text-[#111111]'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Unisex Crew Tee Size Chart</h3>
              <button
                type="button"
                onClick={() => setShowSizeChart(false)}
                className="rounded-full p-1.5 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs opacity-65">
              Measurements in inches (180 GSM relaxed unisex fit).
            </p>
            <table className="mt-4 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-current/15 opacity-70">
                  <th className="py-2">Size</th>
                  <th className="py-2">Chest</th>
                  <th className="py-2">Length</th>
                  <th className="py-2">Shoulder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-current/10">
                {SIZE_CHART.map((row) => (
                  <tr key={row.size}>
                    <td className="py-2.5 font-bold">{row.size}</td>
                    <td className="py-2.5">{row.chest}</td>
                    <td className="py-2.5">{row.length}</td>
                    <td className="py-2.5">{row.shoulder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
