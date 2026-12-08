'use client';
import { useState, useEffect, useCallback } from 'react';
import type { DocumentSnapshot } from 'firebase/firestore';
import { getProducts } from '@/lib/firestore';
import type { Product, ProductFilters, SortOption } from '@/types';

export function useProducts(
  filters: ProductFilters = {},
  sort: SortOption = 'newest',
  pageSize = 20
) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const filtersKey = JSON.stringify(filters);

  const fetchProducts = useCallback(
    async (reset = false) => {
      setLoading(true);
      setError(null);
      try {
        const { products: newProducts, lastDoc: newLastDoc } = await getProducts(
          filters,
          sort,
          pageSize,
          reset ? undefined : lastDoc ?? undefined
        );
        setProducts((prev) => (reset ? newProducts : [...prev, ...newProducts]));
        setLastDoc(newLastDoc);
        setHasMore(newProducts.length === pageSize);
      } catch {
        setError('Failed to load products. Please try again.');
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtersKey, sort, pageSize]
  );

  useEffect(() => {
    setLastDoc(null);
    fetchProducts(true);
  }, [fetchProducts]);

  const loadMore = useCallback(() => fetchProducts(false), [fetchProducts]);
  const refresh = useCallback(() => fetchProducts(true), [fetchProducts]);

  return { products, loading, error, loadMore, hasMore, refresh };
}
