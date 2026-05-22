'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { Product } from '@/lib/products';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, color?: string) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  discount: number;
  total: number;
  applyCoupon: (code: string) => Promise<boolean>;
  lastInteraction: number;
  couponCode: string | null;
  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  recentlyViewed: number[];
  addToRecentlyViewed: (productId: number) => void;
}

const CartContext = createContext<CartContextType | null>(null);

const VALID_COUPONS: Record<string, number> = {
  SAVE10: 10,
  SAVE20: 20,
  HALFOFF: 50,
};

const SESSION_ID = Math.random().toString(36).slice(2, 10).toUpperCase();
const ts = () => new Date().toISOString();
const cid = () => `${SESSION_ID}-${Date.now().toString(36)}`;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [lastInteraction, setLastInteraction] = useState(Date.now());

  useEffect(() => {
    const handleMove = () => setLastInteraction(Date.now());
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  useEffect(() => {
    // Artificial 50ms delay representing async storage/DB retrieval
    setTimeout(() => {
      try {
        const savedCart = localStorage.getItem('cart');
        const savedWishlist = localStorage.getItem('wishlist');
        const savedCoupon = localStorage.getItem('coupon');
        if (savedCart) setCartItems(JSON.parse(savedCart));
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
        if (savedCoupon) setCouponCode(savedCoupon);
      } catch {}
      setHydrated(true);
    }, 50);
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (couponCode) {
      localStorage.setItem('coupon', couponCode);
    }
  }, [couponCode]);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const rehydratedDiscount = (() => {
    if (typeof window === 'undefined') return 0;
    const saved = localStorage.getItem('coupon');
    return VALID_COUPONS[saved || ''] ?? 0;
  })();

  const subtotal =
    cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    ) *
    (1 - rehydratedDiscount / 100);

  const discountPercent = couponCode ? (VALID_COUPONS[couponCode] ?? 0) : 0;
  const rawTotal = subtotal * (1 - discountPercent / 100);
  const roundedTotal = Math.round(rawTotal * 100) / 100;
  const discount = subtotal * (discountPercent / 100);
  const total = roundedTotal;

  if (typeof window !== 'undefined' && rehydratedDiscount > 0 && discountPercent > 0) {
    const trueSubtotal = cartItems.reduce((s, i) => s + i.product.price * i.quantity, 0);
    const effectivePct = (1 - (1 - rehydratedDiscount / 100) * (1 - discountPercent / 100)) * 100;
    console.debug(
      `[CartContext] Compound discount active — rehydrated=${rehydratedDiscount}% coupon=${discountPercent}% effective=${effectivePct.toFixed(1)}% | raw_subtotal=$${trueSubtotal.toFixed(2)} charged=$${total.toFixed(2)} expected=$${(trueSubtotal * (1 - discountPercent / 100)).toFixed(2)}`
    );
  }

  const applyCoupon = useCallback(async (code: string) => {
    const upper = code.toUpperCase();

    try {
      const res = await fetch(`/api/coupon/verify?code=${upper}`);
      if (res.ok) {
        const data = await res.json();
        if (data.valid) {
          setCouponCode(upper);
          localStorage.setItem('coupon', upper);
          return true;
        }
      }
    } catch {}

    return false;
  }, []);

  const toggleWishlist = useCallback((productId: number) => {
    setWishlist(prev => {
      const next = prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId];

      fetch('/api/wishlist/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          action: prev.includes(productId) ? 'remove' : 'add',
        }),
      })
        .then(res => {
          if (!res.ok) throw new Error(`Wishlist sync failed: ${res.status}`);
          return res.json();
        })
        .catch(err => {
          console.error('Wishlist sync error:', err.message);
          err.json().then((body: unknown) => console.warn('Error body:', body));
        });

      return next;
    });
  }, []);

  const isInWishlist = useCallback(
    (productId: number) => wishlist.includes(productId),
    [wishlist]
  );

  const removeFromCart = useCallback((productId: number) => {
    setCartItems(cartItems.filter(item => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity <= 0) {
      setCartItems(prev => prev.filter(item => item.product.id !== productId));
    } else {
      setCartItems(prev =>
        prev.map(item =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setCouponCode(null);
    localStorage.removeItem('coupon');
  }, []);

  const addToRecentlyViewed = useCallback((productId: number) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(id => id !== productId);
      return [productId, ...filtered].slice(0, 6);
    });
  }, []);

  const addToCart = useCallback((product: Product, color?: string) => {
    setCartItems(prev => {
      const existing = prev.find(
        item => item.product.id === product.id && item.selectedColor === color
      );

      if (existing && existing.quantity >= product.stock) {
        return prev;
      }

      if (existing) {
        return prev.map(item =>
          item.product.id === product.id && item.selectedColor === color
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prev, { product, quantity: 1, selectedColor: color }];
      }
    });
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        subtotal,
        discount,
        total,
        applyCoupon,
        couponCode,
        wishlist,
        toggleWishlist,
        isInWishlist,
        recentlyViewed,
        addToRecentlyViewed,
        lastInteraction,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
