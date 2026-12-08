'use client';

import * as React from 'react';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { validateCoupon, useCoupon } from '@/lib/firestore';
import { useAuth } from '@/contexts/auth-context';
import { formatPrice } from '@/lib/utils';
import type { CartItem, Product, Coupon } from '@/types';

const GUEST_CART_KEY = 'creashop_cart';

interface CartContextValue {
  items: CartItem[];
  coupon: Coupon | null;
  loading: boolean;
  addItem: (product: Product, qty?: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, qty: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  clearCart: () => Promise<void>;
  saveForLater: (productId: string) => void;
  savedItems: CartItem[];
  moveToCart: (productId: string) => void;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [savedItems, setSavedItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [loading, setLoading] = useState(false);

  // Load cart from localStorage (guest) or Firestore (user)
  useEffect(() => {
    async function loadCart() {
      setLoading(true);
      try {
        if (user) {
          // Try Firestore first
          const ref = doc(db, 'carts', user.uid);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            const data = snap.data();
            setItems((data.items ?? []).map(deserializeCartItem));
            setSavedItems((data.savedItems ?? []).map(deserializeCartItem));
            setCoupon(data.coupon ?? null);
          } else {
            // Merge guest cart
            const guestCart = loadGuestCart();
            setItems(guestCart);
            if (guestCart.length > 0) {
              await setDoc(ref, { items: guestCart.map(serializeCartItem), savedItems: [], coupon: null, updatedAt: serverTimestamp() });
              clearGuestCart();
            }
          }
        } else {
          setItems(loadGuestCart());
        }
      } finally {
        setLoading(false);
      }
    }
    loadCart();
  }, [user?.uid]);

  const loadGuestCart = (): CartItem[] => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]').map(deserializeCartItem);
    } catch { return []; }
  };

  const clearGuestCart = () => {
    try { localStorage.removeItem(GUEST_CART_KEY); } catch {}
  };

  function serializeCartItem(item: CartItem): any {
    function stripUndefined(obj: any): any {
      if (obj === null || obj === undefined) return null;
      if (typeof obj !== 'object') return obj;
      if (obj instanceof Date) return obj.toISOString();
      if (Array.isArray(obj)) return obj.map(stripUndefined);
      const result: any = {};
      for (const [k, v] of Object.entries(obj)) {
        if (v !== undefined) result[k] = stripUndefined(v);
      }
      return result;
    }
    return stripUndefined({
      ...item,
      addedAt: item.addedAt instanceof Date ? item.addedAt.toISOString() : item.addedAt,
      product: {
        ...item.product,
        createdAt: item.product.createdAt instanceof Date ? item.product.createdAt.toISOString() : item.product.createdAt,
        updatedAt: item.product.updatedAt instanceof Date ? item.product.updatedAt.toISOString() : item.product.updatedAt,
      },
    });
  }

  function deserializeCartItem(item: any): CartItem {
    return {
      ...item,
      addedAt: item.addedAt ? new Date(item.addedAt) : new Date(),
      product: {
        ...item.product,
        createdAt: item.product.createdAt ? new Date(item.product.createdAt) : new Date(),
        updatedAt: item.product.updatedAt ? new Date(item.product.updatedAt) : new Date(),
      },
    };
  }

  const persist = useCallback(async (newItems: CartItem[], newSaved?: CartItem[], newCoupon?: Coupon | null) => {
    const finalSaved = newSaved ?? savedItems;
    const finalCoupon = newCoupon !== undefined ? newCoupon : coupon;
    const safeItems = newItems.map(serializeCartItem);
    const safeSaved = finalSaved.map(serializeCartItem);
    if (user) {
      const ref = doc(db, 'carts', user.uid);
      await setDoc(ref, { items: safeItems, savedItems: safeSaved, coupon: finalCoupon, updatedAt: serverTimestamp() }, { merge: true });
    } else {
      try { localStorage.setItem(GUEST_CART_KEY, JSON.stringify(safeItems)); } catch {}
    }
  }, [user, savedItems, coupon]);

  const addItem = useCallback(async (product: Product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      let updated: CartItem[];
      if (existing) {
        updated = prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: Math.min(i.quantity + qty, product.stock) }
            : i
        );
      } else {
        updated = [...prev, { productId: product.id, product, quantity: qty, addedAt: new Date() }];
      }
      persist(updated);
      return updated;
    });
  }, [persist]);

  const removeItem = useCallback(async (productId: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.productId !== productId);
      persist(updated);
      return updated;
    });
  }, [persist]);

  const updateQuantity = useCallback(async (productId: string, qty: number) => {
    if (qty <= 0) { removeItem(productId); return; }
    setItems((prev) => {
      const updated = prev.map((i) => i.productId === productId ? { ...i, quantity: qty } : i);
      persist(updated);
      return updated;
    });
  }, [persist, removeItem]);

  const applyCoupon = useCallback(async (code: string): Promise<{ success: boolean; message: string }> => {
    try {
      const c = await validateCoupon(code);
      if (!c) return { success: false, message: 'Invalid or expired coupon code.' };
      setCoupon(c);
      await persist(items, savedItems, c);
      return { success: true, message: `Coupon applied! You save ${c.discountType === 'percentage' ? c.discountValue + '%' : formatPrice(c.discountValue)}.` };
    } catch {
      return { success: false, message: 'Failed to validate coupon.' };
    }
  }, [items, savedItems, persist]);

  const removeCoupon = useCallback(() => {
    setCoupon(null);
    persist(items, savedItems, null);
  }, [items, savedItems, persist]);

  const clearCart = useCallback(async () => {
    setItems([]);
    setCoupon(null);
    await persist([]);
  }, [persist]);

  const saveForLater = useCallback((productId: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.productId === productId);
      if (!item) return prev;
      const newItems = prev.filter((i) => i.productId !== productId);
      const newSaved = [...savedItems, item];
      setSavedItems(newSaved);
      persist(newItems, newSaved);
      return newItems;
    });
  }, [savedItems, persist]);

  const moveToCart = useCallback((productId: string) => {
    setSavedItems((prev) => {
      const item = prev.find((i) => i.productId === productId);
      if (!item) return prev;
      const newSaved = prev.filter((i) => i.productId !== productId);
      setItems((prevItems) => {
        const updated = [...prevItems, { ...item, addedAt: new Date() }];
        persist(updated, newSaved);
        return updated;
      });
      return newSaved;
    });
  }, [persist]);

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const discount = coupon
    ? coupon.discountType === 'percentage'
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue
    : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  // Shipping is determined at checkout based on the selected Wilaya and
  // delivery method, so the cart does not assume a default cost.
  const shippingCost = 0;
  const total = afterDiscount;
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, coupon, loading, addItem, removeItem, updateQuantity,
      applyCoupon, removeCoupon, clearCart, saveForLater, savedItems, moveToCart,
      subtotal, discount, shippingCost, total, itemCount,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
