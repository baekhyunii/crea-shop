'use client';

import { ProductGrid } from '@/components/products/product-grid';
import { useLocale } from '@/i18n';

export default function ProductsPage() {
  const { t } = useLocale();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{t.pages.products.title}</h1>
        <p className="text-muted-foreground mt-1">
          {t.pages.products.description}
        </p>
      </div>
      <ProductGrid />
    </div>
  );
}
