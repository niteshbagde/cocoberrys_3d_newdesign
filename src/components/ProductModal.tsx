import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowLeft,
  X,
  ExternalLink,
  Check,
  ShieldCheck,
  RotateCcw,
  Box,
  Image as ImageIcon,
  Sparkles,
  Wind,
  RefreshCw,
} from 'lucide-react';
import { StoreProduct } from '../data/catalog';
import { useDeviceCapability } from '../utils/deviceCapability';
import type { TeeAnimMode } from './TShirt3DShowcase';

const TShirt3DShowcase = lazy(() =>
  import('./TShirt3DShowcase').then((m) => ({ default: m.TShirt3DShowcase }))
);

interface ProductModalProps {
  product: StoreProduct | null;
  isDark?: boolean;
  onClose: () => void;
  onAddToBag: (product: StoreProduct, size: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  isDark = false,
  onClose,
  onAddToBag,
}) => {
  const capability = useDeviceCapability();
  const isCapable = capability === 'capable';

  const [selectedSize, setSelectedSize] = useState<string>(
    product?.sizes[1] || product?.sizes[0] || 'M'
  );
  const [added, setAdded] = useState(false);
  const [use3D, setUse3D] = useState(true);
  const [knitKey, setKnitKey] = useState(0);
  const [animMode, setAnimMode] = useState<TeeAnimMode>('auto');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[1] || product.sizes[0] || 'M');
      setAdded(false);
      setUse3D(isCapable);
      setAnimMode('auto');
      setKnitKey((k) => k + 1);
    }
  }, [product, isCapable]);

  if (!product) return null;

  const activeSize = product.sizes.includes(selectedSize)
    ? selectedSize
    : product.sizes[0];

  const handleAdd = () => {
    onAddToBag(product, activeSize);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 650);
  };

  const discountPct = Math.round(
    ((product.compareAtInr - product.priceInr) / product.compareAtInr) * 100
  );

  const show3DTee = isCapable && use3D;

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto px-2.5 py-4 backdrop-blur-xl sm:px-5 sm:py-6 lg:px-8 ${
        isDark ? 'bg-black/75' : 'bg-white/75'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mx-auto flex min-h-full w-full max-w-[1560px] flex-col justify-center">
        {/* Top Bar inside Product Showcase Page */}
        <div
          className={`mb-4 flex items-center justify-between rounded-full border px-4 py-2.5 shadow-lg backdrop-blur-lg ${
            isDark
              ? 'border-white/20 bg-black/40 text-white'
              : 'border-black/15 bg-white/60 text-[#0a0a0c]'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Catalogue
          </button>

          <span className="hidden truncate px-4 text-xs font-semibold uppercase tracking-widest opacity-70 sm:inline">
            {product.category} • {product.title}
          </span>

          <button
            type="button"
            onClick={onClose}
            className={`rounded-full p-2 transition ${
              isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'
            }`}
            aria-label="Close product view"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Spacious Full-Stage Product Card */}
        <div
          key={product.id}
          className={`relative grid w-full overflow-hidden rounded-2xl border shadow-2xl sm:rounded-3xl lg:min-h-[76vh] lg:grid-cols-12 ${
            isCapable ? 'animate-card-flip' : 'animate-modal-lite'
          } ${
            isDark
              ? 'border-white/20 bg-[#111318]/95 text-white'
              : 'border-black/15 bg-white/95 text-[#111111]'
          }`}
        >
          {/* Left 7 Columns: Spacious 3D T-Shirt Playground */}
          <div
            className={`relative flex min-h-[440px] flex-col items-center justify-center overflow-hidden p-4 sm:min-h-[540px] sm:p-6 lg:col-span-7 lg:min-h-[74vh] ${
              isDark ? 'bg-[#0b0d12]' : 'bg-[#f4f4f6]'
            }`}
          >
            {/* Top-left Mode & Animation Controls */}
            <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm ${
                  isDark
                    ? 'border-white/15 bg-black/50 text-white/90'
                    : 'border-black/10 bg-white/85 text-neutral-800'
                }`}
              >
                {show3DTee ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-sky-500" />
                    3D Interactive Tee
                  </>
                ) : (
                  '2D View'
                )}
              </span>

              {show3DTee && (
                <>
                  <button
                    type="button"
                    onClick={() => setKnitKey((k) => k + 1)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                      isDark
                        ? 'border-white/15 bg-black/50 text-white/85 hover:bg-white/15'
                        : 'border-black/10 bg-white/85 text-neutral-700 hover:bg-white'
                    }`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Re-knit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setAnimMode((m) => (m === 'turn' ? 'auto' : 'turn'))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                      animMode === 'turn'
                        ? isDark
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-sky-600 bg-sky-50 text-sky-700'
                        : isDark
                          ? 'border-white/15 bg-black/50 text-white/85 hover:bg-white/15'
                          : 'border-black/10 bg-white/85 text-neutral-700 hover:bg-white'
                    }`}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    360° Turn
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setAnimMode((m) => (m === 'wave' ? 'auto' : 'wave'))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                      animMode === 'wave'
                        ? isDark
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-sky-600 bg-sky-50 text-sky-700'
                        : isDark
                          ? 'border-white/15 bg-black/50 text-white/85 hover:bg-white/15'
                          : 'border-black/10 bg-white/85 text-neutral-700 hover:bg-white'
                    }`}
                  >
                    <Wind className="h-3.5 w-3.5" />
                    Breeze
                  </button>
                </>
              )}

              {isCapable && (
                <button
                  type="button"
                  onClick={() => setUse3D((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                    isDark
                      ? 'border-white/15 bg-black/50 text-white/85 hover:bg-white/15'
                      : 'border-black/10 bg-white/85 text-neutral-700 hover:bg-white'
                  }`}
                >
                  {use3D ? (
                    <>
                      <ImageIcon className="h-3.5 w-3.5" />
                      2D Mockup
                    </>
                  ) : (
                    <>
                      <Box className="h-3.5 w-3.5" />
                      3D View
                    </>
                  )}
                </button>
              )}
            </div>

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
                  imageUrl={product.imageUrl}
                  title={product.title}
                  isDark={isDark}
                  knitKey={knitKey}
                  animMode={animMode}
                />
              </Suspense>
            ) : (
              <img
                src={product.imageUrl}
                alt={product.title}
                className="max-h-[540px] w-full object-contain"
              />
            )}
          </div>

          {/* Right 5 Columns: Details & Purchase */}
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5 lg:p-12">
            <div>
              <span
                className={`text-xs font-bold uppercase tracking-widest ${
                  isDark ? 'text-white/55' : 'text-neutral-500'
                }`}
              >
                {product.category}
              </span>
              <h2 className="mt-2 text-2xl font-bold leading-snug sm:text-3xl">
                {product.title}
              </h2>
              <p
                className={`mt-2 text-sm ${
                  isDark ? 'text-white/65' : 'text-neutral-600'
                }`}
              >
                {product.fabricNote}
              </p>

              <div className="mt-6 flex items-baseline gap-3">
                <span className="text-3xl font-bold">₹{product.priceInr}</span>
                <span
                  className={`text-base line-through ${
                    isDark ? 'text-white/40' : 'text-neutral-400'
                  }`}
                >
                  ₹{product.compareAtInr}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-500">
                  {discountPct}% off
                </span>
              </div>

              {/* Size Picker */}
              <div className="mt-8">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Select Size</span>
                  <span className={isDark ? 'text-white/55' : 'text-neutral-500'}>
                    Unisex Relaxed Fit
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-2.5">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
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
            </div>

            <div className="mt-10 space-y-3">
              <button
                onClick={handleAdd}
                className={`flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-bold transition ${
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
                  `Add to Bag — ₹${product.priceInr}`
                )}
              </button>
              <a
                href={product.productUrl}
                target="_blank"
                rel="noreferrer"
                className={`flex w-full items-center justify-center gap-1.5 rounded-full border py-3.5 text-xs font-semibold transition ${
                  isDark
                    ? 'border-white/20 text-white/85 hover:border-white hover:text-white'
                    : 'border-neutral-300 text-neutral-700 hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                Open on Cocoberrys Shopify <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <div
                className={`flex items-center justify-center gap-1.5 pt-2 text-xs ${
                  isDark ? 'text-white/55' : 'text-neutral-500'
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                100% Matte Cotton • Pre-Shrunk • Free India Shipping
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
