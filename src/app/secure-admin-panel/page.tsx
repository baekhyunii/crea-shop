'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { useLocale } from '@/i18n';
import { Package, Users, ShoppingCart, DollarSign, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { seedFirestore } from '@/lib/seed';
import { getAdminStats, getAllOrders, clearAllContent } from '@/lib/firestore';
import { formatPrice } from '@/lib/utils';
import type { Order } from '@/types';

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

const orderStatusVariant: Record<string, 'warning' | 'success' | 'destructive' | 'default' | 'new' | 'secondary'> = {
  pending: 'warning',
  confirmed: 'default',
  processing: 'default',
  shipped: 'new',
  delivered: 'success',
  cancelled: 'destructive',
  refunded: 'destructive',
};

export default function AdminDashboardPage() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const { t } = useLocale();
  
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.replace('/');
    }
  }, [user, isAdmin, loading, router]);

  const loadData = async () => {
    setStatsLoading(true);
    try {
      const [adminStats, orders] = await Promise.all([
        getAdminStats(),
        getAllOrders(),
      ]);
      setStats(adminStats);
      setRecentOrders(orders.slice(0, 5));
    } catch {
      // Data will stay as zeros
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin]);

  if (loading || !isAdmin) {
    return <div className="p-8">{t.common.loading}</div>;
  }

  const statCards = [
    { label: t.admin.total_revenue, value: formatPrice(stats.totalRevenue), icon: DollarSign, color: 'text-green-500' },
    { label: t.admin.total_orders, value: stats.totalOrders, icon: ShoppingCart, color: 'text-blue-500' },
    { label: t.admin.total_products, value: stats.totalProducts, icon: Package, color: 'text-purple-500' },
    { label: t.admin.total_users, value: stats.totalUsers, icon: Users, color: 'text-orange-500' },
  ];

  const handleSeed = async () => {
    if (confirm('This will write test data to your Firestore database. Proceed?')) {
      setSeeding(true);
      try {
        await seedFirestore();
        alert('Data seeded successfully!');
        loadData();
      } catch {
        alert('Failed to seed data.');
      } finally {
        setSeeding(false);
      }
    }
  };

  const handleClear = async () => {
    if (confirm('This will delete ALL products, brands, categories, testimonials and reviews. This cannot be undone. Proceed?')) {
      setClearing(true);
      try {
        await clearAllContent();
        alert('All content cleared successfully!');
        loadData();
      } catch {
        alert('Failed to clear data.');
      } finally {
        setClearing(false);
      }
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">{t.admin.dashboard}</h1>
        <div className="flex flex-col xs:flex-row gap-2">
          <Button onClick={handleSeed} disabled={seeding} variant="outline" className="gap-2 border-amber-500/30 text-amber-500 hover:bg-amber-500/10 w-full xs:w-auto">
            <Database className="h-4 w-4" />
            {seeding ? t.common.loading : t.admin.seed_data}
          </Button>
          <Button onClick={handleClear} disabled={clearing} variant="outline" className="gap-2 border-red-500/30 text-red-500 hover:bg-red-500/10 w-full xs:w-auto">
            {clearing ? t.common.loading : t.admin.clear_all}
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, i) => (
          <div key={i} className="p-6 rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <p className="text-3xl font-bold">{statsLoading ? '...' : stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="p-6 rounded-xl border border-border bg-card">
          <h2 className="text-xl font-bold mb-4">{t.admin.recent_orders}</h2>
          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t.admin.no_data}</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium text-sm">#{order.id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm">{formatPrice(order.total)}</p>
                    <Badge variant={orderStatusVariant[order.status] || 'default'} className="text-[10px]">{statusLabels[order.status] || order.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
