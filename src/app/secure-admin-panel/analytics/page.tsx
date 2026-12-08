'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getAdminStats } from '@/lib/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, ShoppingCart, Package, Users } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useLocale } from "@/i18n";

export default function AdminAnalyticsPage() {
  const { isAdmin } = useAuth();
  const { t } = useLocale();
  const [stats, setStats] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (isAdmin) {
      getAdminStats().then(setStats).finally(() => setLoading(false));
    }
  }, [isAdmin]);

  if (!isAdmin) return null;

  const cards = [
    { label: t.admin.total_revenue, value: stats ? formatPrice(stats.totalRevenue) : '-', icon: DollarSign, color: 'text-green-500' },
    { label: t.admin.total_orders, value: stats?.totalOrders ?? '-', icon: ShoppingCart, color: 'text-blue-500' },
    { label: t.admin.total_products, value: stats?.totalProducts ?? '-', icon: Package, color: 'text-purple-500' },
    { label: t.admin.total_users, value: stats?.totalUsers ?? '-', icon: Users, color: 'text-orange-500' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">{t.admin.analytics}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="p-6 rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-3xl font-bold">{card.value}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 rounded-xl border border-border bg-card">
          <h2 className="text-xl font-bold mb-4">{t.admin.revenue_overview}</h2>
          {loading ? (
            <Skeleton className="h-48 w-full" />
          ) : (
            <div className="flex items-center justify-center h-48 text-muted-foreground">
              <p className="text-sm">{t.admin.revenue_chart_coming_soon}</p>
            </div>
          )}
        </div>
        <div className="p-6 rounded-xl border border-border bg-card">
          <h2 className="text-xl font-bold mb-4">{t.admin.top_products}</h2>
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            <p className="text-sm">{t.admin.top_products_coming_soon}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
