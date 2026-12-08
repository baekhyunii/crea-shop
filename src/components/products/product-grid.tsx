'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProductCard } from '@/components/products/product-card';
import { ProductFilters } from '@/components/products/product-filters';
import { SortSelect } from '@/components/products/sort-select';
import { ProductGridSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { QuickViewModal } from '@/components/products/quick-view-modal';
import { useProducts } from '@/hooks/useProducts';
import { useLocale } from '@/i18n';
import type { Product, ProductFilters as PF, SortOption } from '@/types';
import { Package, RefreshCw, AlertCircle } from 'lucide-react';

interface ProductGridProps {
  initialFilters?: PF;
  initialSort?: SortOption;
  title?: string;
}

export function ProductGrid({ initialFilters = {}, initialSort = 'newest', title }: ProductGridProps) {
  const [filters, setFilters] = React.useState<PF>(initialFilters);
  const [sort, setSort] = React.useState<SortOption>(initialSort);
  const [quickViewProduct, setQuickViewProduct] = React.useState<Product | null>(null);
  const { products, loading, error, loadMore, hasMore, refresh } = useProducts(filters, sort);
  const { t } = useLocale();

  return (
    <div className="flex gap-8">
      <ProductFilters filters={filters} onChange={setFilters} />

      <div className="flex-1 min-w-0">
        {title && (
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold mb-6"
          >
            {title}
          </motion.h1>
        )}

        {/* Sort Bar */}
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <p className="text-sm text-muted-foreground">
            {loading ? t.common.loading : `${products.length} ${t.common.products_found}`}
          </p>
          <SortSelect value={sort} onChange={setSort} />
        </div>

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center gap-4"
          >
            <AlertCircle className="h-12 w-12 text-red-400" />
            <h3 className="text-lg font-semibold">{t.common.error}</h3>
            <p className="text-muted-foreground text-sm">{error}</p>
            <Button variant="outline" onClick={refresh} className="gap-2">
              <RefreshCw className="h-4 w-4" /> {t.common.try_again}
            </Button>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && products.length === 0 && <ProductGridSkeleton count={8} />}

        {/* Product Grid */}
        {!loading && !error && products.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center gap-4"
          >
            <Package className="h-16 w-16 text-muted-foreground" />
            <h3 className="text-xl font-semibold">{t.common.no_results}</h3>
            <p className="text-muted-foreground max-w-sm">
              We couldn&apos;t find any products matching your current filters. Try adjusting or clearing your filters.
            </p>
            <Button
              variant="outline"
              onClick={() => setFilters({})}
              className="gap-2"
            >
              {t.common.clear_filters}
            </Button>
          </motion.div>
        )}

        {products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
            {/* Skeleton cards while loading more */}
            {loading && products.length > 0 &&
              Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={`skel-${i}`}
                  className="rounded-xl border bg-card overflow-hidden animate-pulse"
                >
                  <div className="h-56 bg-secondary" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 bg-secondary rounded w-1/4" />
                    <div className="h-4 bg-secondary rounded w-3/4" />
                    <div className="h-4 bg-secondary rounded w-1/2" />
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Load More */}
        {hasMore && products.length > 0 && !loading && (
          <div className="mt-12 flex justify-center">
            <Button
              variant="outline"
              size="lg"
              onClick={loadMore}
              className="min-w-[180px]"
            >
              {t.common.load_more}
            </Button>
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
