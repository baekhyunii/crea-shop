'use client';
import { useState, useEffect } from 'react';
import { getProductById } from '@/lib/firestore';
import type { Product } from '@/types';

export function useProduct(id: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    async function fetch() {
      setLoading(true);
      setError(null);
      try {
        const p = await getProductById(id);
        if (!cancelled) {
          setProduct(p);
          if (!p) setError('Product not found.');
        }
      } catch {
        if (!cancelled) setError('Failed to load product.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetch();
    return () => { cancelled = true; };
  }, [id]);

  return { product, loading, error };
}
