'use client';

import * as React from 'react';
import Link from 'next/link';
import { AccountLayout } from '@/components/layout/account-layout';
import { useWishlist } from '@/contexts/wishlist-context';
import { getProductById } from '@/lib/firestore';
import { ProductCard } from '@/components/products/product-card';
import { ProductGridSkeleton } from '@/components/ui/skeleton';
import { HeartCrack } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Product } from '@/types';
import { useLocale } from '@/i18n';

export default function WishlistPage() {
  const { items, loading: contextLoading } = useWishlist();
  const { t } = useLocale();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function load() {
      if (contextLoading) return;
      if (items.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      try {
        const promises = items.map((id) => getProductById(id));
        const results = await Promise.all(promises);
        setProducts(results.filter((p): p is Product => p !== null));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [items, contextLoading]);

  return (
    <AccountLayout>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold mb-6">{t.nav.wishlist}</h1>

        {loading || contextLoading ? (
          <ProductGridSkeleton count={4} />
        ) : products.length === 0 ? (
          <div className="text-center py-24 border border-border rounded-xl bg-card">
            <HeartCrack className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t.account.no_wishlist}</h3>
            <p className="text-muted-foreground mb-6">{t.account.no_wishlist_desc}</p>
            <Button asChild><Link href="/products">{t.cart.browse_products}</Link></Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  );
}
