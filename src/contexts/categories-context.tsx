"use client";

import { createContext, useContext, useEffect, useState, useRef } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { rebuildCategoryProductCounts } from "@/lib/firestore";
import type { Category } from "@/types";

interface CategoriesContextValue {
  categories: Category[];
  loading: boolean;
}

const CategoriesContext = createContext<CategoriesContextValue>({
  categories: [],
  loading: true,
});

let countsRebuilt = false;

export function CategoriesProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!countsRebuilt) {
      countsRebuilt = true;
      rebuildCategoryProductCounts().catch(() => {});
    }

    const q = query(collection(db, "categories"));
    const unsubscribe = onSnapshot(q, (snap) => {
      const cats = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category));
      cats.sort((a, b) => (a.order || 0) - (b.order || 0));
      setCategories(cats);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <CategoriesContext.Provider value={{ categories, loading }}>
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories() {
  return useContext(CategoriesContext);
}
