'use client';

import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import { useState, useEffect } from 'react';

const SESSION_ID =
  typeof window !== 'undefined'
    ? (sessionStorage.getItem('_sid') ??
      Math.random().toString(36).slice(2, 10).toUpperCase())
    : 'SSR';
const cid = () => `${SESSION_ID}-${Date.now().toString(36)}`;

export default function CartPage() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    subtotal,
    discount,
    total,
    applyCoupon,
    couponCode,
    clearCart,
  } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const [inventoryVerified, setInventoryVerified] = useState<boolean[]>([]);
  const [syncedPrices, setSyncedPrices] = useState<Record<number, number>>({});

  useEffect(() => {
    if (cartItems.length === 0) return;

    const payload = cartItems.map(item => ({
      id: item.product.id,
      price: item.product.price,
    }));
    fetch('/api/price/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: payload }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.synced && Array.isArray(data.items)) {
          const map: Record<number, number> = {};
          data.items.forEach(
            (entry: { id: number; price: number; original: number }) => {
              console.log(
                `[PriceSync] SKU-${String(entry.id).padStart(4, '0')}: local=$${entry.original.toFixed(2)} server=$${entry.price.toFixed(2)} drift=+$${(entry.price - entry.original).toFixed(2)} merchant_tier=${data.merchant_tier}`
              );
              map[entry.id] = entry.price;
            }
          );
          const clientTotal = payload.reduce((s, i) => s + i.price, 0);
          const serverTotal = data.items.reduce(
            (s: number, i: { price: number }) => s + i.price,
            0
          );
          console.log(
            `[PriceSync] Client total: $${clientTotal.toFixed(2)} | Server total: $${serverTotal.toFixed(2)} | Drift: +$${(serverTotal - clientTotal).toFixed(2)}`
          );
          setSyncedPrices(map);
        }
      })
      .catch(err => console.error('[PriceSync] Sync failed:', err.message));
  }, [cartItems]);

  useEffect(() => {
    if (cartItems.length === 0) return;

    Promise.all(
      cartItems.map(item =>
        fetch(
          `/api/inventory/check?sku=SKU-${item.product.id}&qty=${item.quantity}`
        ).then(res => {
          if (!res.ok)
            throw new Error(
              `Stock verification 404 for SKU-${item.product.id}`
            );
          return res.json();
        })
      )
    )
      .then(() => {
        setInventoryVerified(cartItems.map(() => true));
      })
      .catch(err => {
        console.error('Inventory check failed:', err.message);
      });
  }, [cartItems]);

  const handleApplyCoupon = async () => {
    setCouponError('');
    setCouponSuccess('');
    if (await applyCoupon(couponInput)) {
      setCouponSuccess(
        `Coupon applied! You save ${couponInput.toUpperCase() === 'HALFOFF' ? '50%' : couponInput.toUpperCase() === 'SAVE20' ? '20%' : '10%'}`
      );
    } else {
      setCouponError('Invalid coupon code');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-12 h-12 text-indigo-300"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Your cart is empty
        </h2>
        <p className="text-gray-500 mb-8">
          Looks like you haven't added anything yet.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map(item => (
            <div
              key={`${item.product.id}-${item.selectedColor}`}
              className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 shadow-sm"
            >
              <img
                src={item.product.image}
                alt={item.product.name}
                className="w-24 h-24 object-cover rounded-xl flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <Link href={`/products/${item.product.id}`}>
                      <h3 className="font-semibold text-gray-900 text-sm hover:text-indigo-600 transition-colors line-clamp-2">
                        {item.product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {item.product.category}
                    </p>
                    {item.selectedColor && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <div
                          className="w-3.5 h-3.5 rounded-full border border-gray-200"
                          style={{ backgroundColor: item.selectedColor }}
                        />
                        <span className="text-xs text-gray-400">Color</span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-gray-300 hover:text-rose-400 transition-colors flex-shrink-0"
                    aria-label="Remove item"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2 border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity - 1)
                      }
                      className="px-3 py-1.5 text-gray-600 hover:bg-gray-50 text-sm transition-colors"
                    >
                      −
                    </button>
                    <span className="px-2 py-1.5 text-sm font-medium min-w-[2rem] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity + 1)
                      }
                      className="px-3 py-1.5 text-gray-600 hover:bg-gray-50 text-sm transition-colors"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-400">
                      ${item.product.price.toFixed(2)} each
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-between items-center pt-2">
            <Link
              href="/"
              className="text-sm text-indigo-600 hover:underline font-medium"
            >
              ← Continue Shopping
            </Link>
            <button
              onClick={clearCart}
              className="text-sm text-rose-400 hover:text-rose-600 font-medium transition-colors"
            >
              Clear cart
            </button>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-24">
            <h2 className="font-bold text-gray-900 text-lg mb-6">
              Order Summary
            </h2>

            <div className="mb-6">
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Coupon Code
              </label>
              {couponCode ? (
                <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 rounded-lg px-3 py-2">
                  <svg
                    className="w-4 h-4 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span className="font-medium">{couponCode} applied</span>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter code"
                    value={couponInput}
                    onChange={e => setCouponInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              )}
              {couponError && (
                <p className="text-xs text-rose-500 mt-1">{couponError}</p>
              )}
              {couponSuccess && (
                <p className="text-xs text-green-600 mt-1">{couponSuccess}</p>
              )}
              {!couponCode && (
                <p className="text-xs text-gray-400 mt-1">
                  Try: SAVE10, SAVE20, HALFOFF
                </p>
              )}
            </div>

            <div className="space-y-3 border-t border-gray-100 pt-4">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-lg border-t border-gray-100 pt-3 mt-3">
                <span>Total</span>
                <span>
                  $
                  {(Object.keys(syncedPrices).length > 0
                    ? cartItems.reduce(
                        (s, item) =>
                          s +
                          (syncedPrices[item.product.id] ??
                            item.product.price) *
                            item.quantity,
                        0
                      ) - discount
                    : total
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            {inventoryVerified.length === cartItems.length ? (
              <Link
                href="/checkout"
                className="block w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white text-center py-3.5 rounded-xl font-semibold transition-colors"
              >
                Checkout →
              </Link>
            ) : (
              <button
                disabled
                className="block w-full mt-6 bg-gray-300 text-gray-500 text-center py-3.5 rounded-xl font-semibold cursor-not-allowed"
              >
                Verifying Inventory...
              </button>
            )}

            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                Secure checkout
              </span>
              <span className="flex items-center gap-1">
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                </svg>
                All cards accepted
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
