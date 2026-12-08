'use client';

import * as React from 'react';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { addToWishlist, removeFromWishlist } from '@/lib/firestore';
import { useAuth } from '@/contexts/auth-context';

const GUEST_WISHLIST_KEY = 'creashop_wishlist';

interface WishlistContextValue {
  items: string[];
  loading: boolean;
  toggle: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, userProfile } = useAuth();
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && userProfile) {
      setItems(userProfile.wishlist ?? []);
    } else if (!user) {
      try {
        const stored = JSON.parse(localStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
        setItems(Array.isArray(stored) ? stored : []);
      } catch { setItems([]); }
    }
  }, [user?.uid, userProfile?.wishlist]);

  const toggle = useCallback(async (productId: string) => {
    const isIn = items.includes(productId);
    const updated = isIn ? items.filter((id) => id !== productId) : [...items, productId];
    setItems(updated);
    if (user) {
      if (isIn) {
        await removeFromWishlist(user.uid, productId);
      } else {
        await addToWishlist(user.uid, productId);
      }
    } else {
      try { localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(updated)); } catch {}
    }
  }, [user, items]);

  const isInWishlist = useCallback((productId: string) => items.includes(productId), [items]);

  return (
    <WishlistContext.Provider value={{ items, loading, toggle, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
