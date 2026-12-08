'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getCategoryById, getSubcategories } from '@/lib/firestore';
import { ProductGrid } from '@/components/products/product-grid';
import type { Category } from '@/types';

export function CategoryContent({ params }: { params: Promise<{ category: string }> }) {
  const [category, setCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(async (p) => {
      const cat = await getCategoryById(p.category);
      if (cat) {
        setCategory(cat);
        const subs = await getSubcategories(cat.id);
        setSubcategories(subs);
      }
      setLoading(false);
    });
  }, [params]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="h-8 bg-secondary/50 rounded w-48 mb-8 animate-pulse" />
        <div className="h-8 bg-secondary/50 rounded w-64 mb-4 animate-pulse" />
        <div className="h-4 bg-secondary/50 rounded w-96 mb-8 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-secondary/30 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">Category Not Found</h1>
        <p className="text-muted-foreground mb-6">We couldn't find this category.</p>
        <Link href="/products" className="text-accent hover:underline">View all products</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">{category.name}</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
        {category.description && (
          <p className="text-muted-foreground mt-2 max-w-2xl">{category.description}</p>
        )}
        <p className="text-sm text-muted-foreground mt-1">{category.productCount} products</p>
      </div>

      {subcategories.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-8">
          <Link
            href={`/products/${category.id}`}
            className="px-4 py-2 rounded-full border border-accent bg-accent text-accent-foreground text-sm font-medium"
          >
            All
          </Link>
          {subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/products/${category.id}/${sub.id}`}
              className="px-4 py-2 rounded-full border border-border hover:border-accent hover:text-accent text-sm font-medium transition-colors"
            >
              {sub.name}
            </Link>
          ))}
        </div>
      )}

      <ProductGrid initialFilters={{ categories: [category.id] }} />
    </div>
  );
}
