'use client';

import * as React from 'react';
import Link from 'next/link';
import { AccountLayout } from '@/components/layout/account-layout';
import { useAuth } from '@/contexts/auth-context';
import { getUserOrders } from '@/lib/firestore';
import { Badge } from '@/components/ui/badge';
import { SmartImage } from '@/components/ui/smart-image';
import type { Order } from '@/types';
import { PackageOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { useLocale } from '@/i18n';

export default function OrdersPage() {
  const { user } = useAuth();
  const { t } = useLocale();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (user) {
      getUserOrders(user.uid)
        .then(setOrders)
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <AccountLayout>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold mb-6">{t.account.orders}</h1>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-40 bg-secondary/30 animate-pulse rounded-xl border border-border" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24 border border-border rounded-xl bg-card">
            <PackageOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t.account.no_orders}</h3>
            <p className="text-muted-foreground mb-6">{t.account.no_orders_desc}</p>
            <Button asChild><Link href="/products">{t.cart.start_shopping}</Link></Button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="border border-border rounded-xl bg-card overflow-hidden">
                <div className="bg-secondary/30 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-border text-sm">
                  <div>
                    <p className="text-muted-foreground">{t.account.order_number}</p>
                    <p className="font-semibold">#{order.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">{t.account.place_date}</p>
                    <p className="font-semibold">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">{t.account.total_amount}</p>
                    <p className="font-semibold">{formatPrice(order.total)}</p>
                  </div>
                  <div>
                    <Badge
                      variant={
                        order.status === 'delivered' ? 'success' :
                        order.status === 'cancelled' ? 'destructive' :
                        order.status === 'shipped' ? 'new' : 'default'
                      }
                      className="capitalize"
                    >
                      {order.status}
                    </Badge>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="h-16 w-16 bg-secondary rounded-lg shrink-0 overflow-hidden relative border border-border">
                          {item.productImage ? (
                            <SmartImage src={item.productImage} alt={item.productName} fill className="object-contain p-1" sizes="64px" />
                          ) : (
                            <div className="h-full flex items-center justify-center text-xl">🛋️</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium line-clamp-1">{item.productName}</p>
                          <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                            <span>{t.product.quantity}: {item.quantity}</span>
                            <span>{formatPrice(item.price)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  );
}
