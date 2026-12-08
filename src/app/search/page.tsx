'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ProductGrid } from '@/components/products/product-grid';
import { useLocale } from '@/i18n';

function SearchContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const query = q.trim();
  const { t } = useLocale();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          {query ? (
            <>
              {t.pages.search.results_for} <span className="text-accent">&ldquo;{query}&rdquo;</span>
            </>
          ) : (
            t.pages.search.title
          )}
        </h1>
        {!query && (
          <p className="text-muted-foreground mt-2">
            {t.pages.search.empty_desc}
          </p>
        )}
      </div>
      {query ? (
        <ProductGrid />
      ) : (
        <div className="py-24 text-center text-muted-foreground">
          <p className="text-lg">{t.pages.search.start}</p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchContent />
    </Suspense>
  );
}
