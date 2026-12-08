'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getCategoryById } from '@/lib/firestore';
import { ProductGrid } from '@/components/products/product-grid';
import type { Category } from '@/types';

export function SubcategoryContent({ params }: { params: Promise<{ category: string; subcategory: string }> }) {
  const [category, setCategory] = useState<Category | null>(null);
  const [subcategory, setSubcategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(async (p) => {
      const [cat, sub] = await Promise.all([
        getCategoryById(p.category),
        getCategoryById(p.subcategory)
      ]);
      setCategory(cat);
      setSubcategory(sub);
      setLoading(false);
    });
  }, [params]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="h-8 bg-secondary/50 rounded w-64 mb-8 animate-pulse" />
        <div className="h-8 bg-secondary/50 rounded w-48 mb-4 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-secondary/30 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!category || !subcategory) {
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
        <Link href={`/products/${category.id}`} className="hover:text-foreground transition-colors">
          {category.name}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">{subcategory.name}</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{subcategory.name}</h1>
        {subcategory.description && (
          <p className="text-muted-foreground mt-2 max-w-2xl">{subcategory.description}</p>
        )}
      </div>

      <ProductGrid initialFilters={{ subcategories: [subcategory.id] }} />
    </div>
  );
}
