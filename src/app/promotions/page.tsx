'use client';

import { ProductGrid } from '@/components/products/product-grid';
import { useLocale } from '@/i18n';

export default function PromotionsPage() {
  const { t } = useLocale();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{t.home.special_offers}</h1>
        <p className="text-muted-foreground mt-1">
          {t.home.hero_slides[2].subtitle}
        </p>
      </div>
      <ProductGrid initialFilters={{ discountOnly: true }} />
    </div>
  );
}
