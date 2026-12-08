'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Search, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useLocale } from '@/i18n';
import type { Brand } from '@/types';

interface BrandsClientPageProps {
  brands: Brand[];
}

export function BrandsClientPage({ brands }: BrandsClientPageProps) {
  const [query, setQuery] = React.useState('');
  const { t } = useLocale();

  const filtered = brands.filter((b) =>
    b.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-extrabold tracking-tight mb-3">{t.pages.brands.title}</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          {t.pages.brands.description}
        </p>
      </motion.div>

      {/* Search */}
      <div className="relative max-w-md mx-auto mb-10">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t.pages.brands.search_placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 rounded-full"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-16">{t.pages.brands.no_results}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filtered.map((brand, idx) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
            >
              <Link
                href={`/brands/${brand.slug}`}
                className="flex flex-col items-center gap-3 p-5 rounded-xl border border-border bg-card hover:border-accent hover:shadow-md hover:-translate-y-1 transition-all duration-200 group"
              >
                <div className="h-16 w-16 relative flex items-center justify-center">
                  {brand.logo ? (
                    <Image
                      src={brand.logo}
                      alt={brand.name}
                      fill
                      className="object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                      sizes="64px"
                    />
                  ) : (
                    <span className="text-3xl font-bold text-muted-foreground group-hover:text-accent">
                      {brand.name.charAt(0)}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-center">{brand.name}</p>
                <p className="text-xs text-muted-foreground">{brand.productCount} {t.pages.brands.products_count}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
