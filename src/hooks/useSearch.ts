'use client';
import { useState, useEffect, useCallback } from 'react';
import { searchProducts } from '@/lib/firestore';
import type { Product } from '@/types';

const HISTORY_KEY = 'creashop_search_history';
const MAX_HISTORY = 5;

export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      setHistory(Array.isArray(stored) ? stored : []);
    } catch {}
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await searchProducts(query.trim(), 8);
        setResults(r);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const saveToHistory = useCallback(
    (term: string) => {
      const updated = [term, ...history.filter((h) => h !== term)].slice(0, MAX_HISTORY);
      setHistory(updated);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      } catch {}
    },
    [history]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {}
  }, []);

  return { query, setQuery, results, loading, history, saveToHistory, clearHistory };
}
