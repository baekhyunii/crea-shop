'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Star, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useLocale } from '@/i18n';
import { getBrands } from '@/lib/firestore';
import type { ProductFilters } from '@/types';
import type { Category, Brand } from '@/types';
import { useCategories } from '@/contexts/categories-context';

interface ProductFiltersProps {
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
  className?: string;
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="border-b border-border pb-4">
      <button
        className="flex w-full items-center justify-between py-3 font-semibold text-sm"
        onClick={() => setOpen(!open)}
      >
        {title}
        <ChevronDown
          className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ProductFilters({ filters, onChange, className }: ProductFiltersProps) {
  const { categories } = useCategories();
  const { t, dir } = useLocale();
  const [brands, setBrands] = React.useState<Brand[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    async function load() {
      try {
        const brnds = await getBrands();
        setBrands(brnds);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const toggleCategory = (id: string) => {
    const current = filters.categories ?? [];
    const updated = current.includes(id)
      ? current.filter((c) => c !== id)
      : [...current, id];
    onChange({ ...filters, categories: updated });
  };

  const toggleBrand = (id: string) => {
    const current = filters.brands ?? [];
    const updated = current.includes(id)
      ? current.filter((b) => b !== id)
      : [...current, id];
    onChange({ ...filters, brands: updated });
  };

  const clearAll = () => onChange({});

  const hasActiveFilters = Object.values(filters).some((v) =>
    Array.isArray(v) ? v.length > 0 : v !== undefined
  );

  const filterContent = (
    <div className="space-y-1">
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearAll}
          className="mb-2 w-full text-red-500 hover:text-red-600 hover:bg-red-50 gap-2"
        >
          <X className="h-4 w-4" /> {t.common.clear_all}
        </Button>
      )}

      <FilterSection title="Category">
        {loading ? (
          <div className="space-y-2 py-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-4 bg-secondary animate-pulse rounded" />
            ))}
          </div>
        ) : (
          <div className="space-y-2 py-1">
            {categories.filter((c) => !c.isSubcategory).map((parent) => {
              const subs = categories.filter((s) => s.parentId === parent.id && s.isSubcategory);
              return (
                <div key={parent.id}>
                  <label className="flex items-center gap-2 cursor-pointer group py-0.5">
                    <input
                      type="checkbox"
                      checked={(filters.categories ?? []).includes(parent.id)}
                      onChange={() => toggleCategory(parent.id)}
                      className="h-4 w-4 rounded border-border accent-accent"
                    />
                    <span className="text-sm font-semibold group-hover:text-accent transition-colors">
                      {parent.name}
                    </span>
                    <span className="ms-auto text-xs text-muted-foreground">
                      {parent.productCount}
                    </span>
                  </label>
                  {subs.length > 0 && (
                    <div className="ms-5 space-y-1 mt-0.5 mb-1.5">
                      {subs.map((sub) => (
                        <label key={sub.id} className="flex items-center gap-2 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={(filters.subcategories ?? []).includes(sub.id)}
                            onChange={() => {
                              const current = filters.subcategories ?? [];
                              const updated = current.includes(sub.id)
                                ? current.filter((s) => s !== sub.id)
                                : [...current, sub.id];
                              onChange({ ...filters, subcategories: updated });
                            }}
                            className="h-3.5 w-3.5 rounded border-border accent-accent"
                          />
                          <span className="text-xs group-hover:text-accent transition-colors">
                            {sub.name}
                          </span>
                           <span className="ms-auto text-[10px] text-muted-foreground">
                            {sub.productCount}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </FilterSection>

      <FilterSection title="Brand">
        {loading ? (
          <div className="space-y-2 py-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-4 bg-secondary animate-pulse rounded" />
            ))}
          </div>
        ) : (
          <div className="space-y-2 py-1 max-h-48 overflow-y-auto">
            {brands.map((brand) => (
              <label key={brand.id} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={(filters.brands ?? []).includes(brand.id)}
                  onChange={() => toggleBrand(brand.id)}
                  className="h-4 w-4 rounded border-border accent-accent"
                />
                <span className="text-sm group-hover:text-accent transition-colors">
                  {brand.name}
                </span>
              </label>
            ))}
          </div>
        )}
      </FilterSection>

      <FilterSection title="Price Range">
        <div className="flex gap-2 py-2">
          <Input
            type="number"
            placeholder="Min"
            value={filters.minPrice ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                minPrice: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            className="h-8 text-sm"
          />
          <span className="self-center text-muted-foreground">—</span>
          <Input
            type="number"
            placeholder="Max"
            value={filters.maxPrice ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                maxPrice: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            className="h-8 text-sm"
          />
        </div>
      </FilterSection>

      <FilterSection title="Availability">
        <div className="py-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.inStockOnly ?? false}
              onChange={(e) =>
                onChange({ ...filters, inStockOnly: e.target.checked || undefined })
              }
              className="h-4 w-4 rounded border-border accent-accent"
            />
            <span className="text-sm">In Stock Only</span>
          </label>
        </div>
      </FilterSection>

      <FilterSection title="Minimum Rating">
        <div className="flex gap-2 py-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() =>
                onChange({
                  ...filters,
                  minRating: filters.minRating === star ? undefined : star,
                })
              }
              className={cn(
                'h-8 w-8 rounded-md border transition-colors',
                filters.minRating === star
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border hover:border-accent/50'
              )}
            >
              <Star
                className={cn(
                  'h-3.5 w-3.5 mx-auto',
                  filters.minRating === star ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'
                )}
              />
            </button>
          ))}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <>
      {/* Mobile filter toggle */}
      <Button
        variant="outline"
        size="sm"
        className="lg:hidden mb-4 gap-2"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <SlidersHorizontal className="h-4 w-4" />
        {t.common.filter} {hasActiveFilters && `(active)`}
      </Button>

      {/* Mobile slide-in */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: dir === 'rtl' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: dir === 'rtl' ? '100%' : '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed start-0 top-0 h-full w-80 bg-background border-s border-border z-50 p-6 overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold">{t.common.filter}</h2>
                <button onClick={() => setMobileOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className={cn('hidden lg:block w-64 shrink-0', className)}>
        <h2 className="font-bold text-lg mb-4">{t.common.filter}</h2>
        {filterContent}
      </div>
    </>
  );
}
