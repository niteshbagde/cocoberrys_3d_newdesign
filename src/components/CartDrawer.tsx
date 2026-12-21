import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { StoreProduct } from '../data/catalog';

export interface CartItem {
  product: StoreProduct;
  size: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemove: (productId: string, size: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
}) => {
  if (!open) return null;

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (acc, item) => acc + item.product.priceInr * item.quantity,
    0
  );
  // Any 2 adult tees for ₹1,499 combo perk
  const comboPairs = Math.floor(totalItems / 2);
  const comboSavings = comboPairs * (899 * 2 - 1499);
  const finalTotal = Math.max(0, subtotal - comboSavings);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-white text-[#111111] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="text-lg font-bold tracking-tight">
              Bag ({totalItems})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-[#111111]"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Combo Progress Banner */}
        <div className="bg-neutral-100 px-6 py-3 text-xs font-medium text-neutral-700">
          {totalItems === 0 && 'Add 2 tees to unlock the Any 2 for ₹1,499 Combo Deal ⚡'}
          {totalItems === 1 && 'Add 1 more tee to unlock ₹299 off with Any 2 for ₹1,499 ⚡'}
          {totalItems >= 2 &&
            `Combo Deal Applied! You save ₹${comboSavings.toLocaleString('en-IN')} ⚡`}
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-neutral-300" />
              <p className="mt-4 text-base font-semibold text-neutral-800">
                Your bag is empty.
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                Explore Paws &amp; Puns or our 3D Atelier to add tees.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200">
              {items.map(({ product, size, quantity }) => (
                <div key={`${product.id}-${size}`} className="flex gap-4 py-5">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="h-24 w-24 shrink-0 rounded-xl bg-neutral-100 object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold leading-snug text-[#111111]">
                          {product.title}
                        </h3>
                        <span className="text-sm font-bold">
                          ₹{(product.priceInr * quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {product.category} • Size {size}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-neutral-300">
                        <button
                          onClick={() => onUpdateQty(product.id, size, -1)}
                          className="p-1.5 text-neutral-600 hover:text-[#111111]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">{quantity}</span>
                        <button
                          onClick={() => onUpdateQty(product.id, size, 1)}
                          className="p-1.5 text-neutral-600 hover:text-[#111111]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => onRemove(product.id, size)}
                        className="text-neutral-400 transition hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-neutral-200 px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {comboSavings > 0 && (
                <div className="flex justify-between font-medium text-emerald-700">
                  <span>Combo Discount</span>
                  <span>-₹{comboSavings.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold text-[#111111]">
                <span>Total</span>
                <span>₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <a
              href="https://www.cocoberrys.com/cart"
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] py-4 text-sm font-bold text-white transition hover:bg-neutral-800"
            >
              Checkout on Shopify <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

