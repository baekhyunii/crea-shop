'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getAllOrders, updateOrderStatus } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { useLocale } from "@/i18n";
import { Search, Eye } from 'lucide-react';
import { formatPrice, cn } from '@/lib/utils';
import type { Order, OrderStatus } from '@/types';

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

const statusColors: Record<string, 'warning' | 'success' | 'destructive' | 'default' | 'new' | 'secondary'> = {
  pending: 'warning',
  confirmed: 'default',
  processing: 'warning',
  shipped: 'new',
  delivered: 'success',
  cancelled: 'destructive',
  refunded: 'destructive',
};

const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
  refunded: [],
};

export default function AdminOrdersPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [selectedStatus, setSelectedStatus] = React.useState<string>('all');
  const [viewing, setViewing] = React.useState<Order | null>(null);

  React.useEffect(() => {
    if (isAdmin) {
      getAllOrders().then(setOrders).finally(() => setLoading(false));
    }
  }, [isAdmin]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status } : o));
      if (viewing?.id === orderId) setViewing({ ...viewing, status });
      toast({ title: `${t.admin.order} ${statusLabels[status].toLowerCase()}`, type: 'success' });
    } catch {
      toast({ title: t.admin.failed_update_order, type: 'error' });
    }
  };

  if (!isAdmin) return null;

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.shippingAddress?.fullName?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || o.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getCountForStatus = (status: string) => {
    if (status === 'all') return orders.length;
    return orders.filter((o) => o.status === status).length;
  };

  const statusesToFilter = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t.admin.orders}</h1>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.admin.search_orders} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <p className="text-sm text-muted-foreground">{loading ? '...' : filtered.length} {t.admin.orders_count}</p>
        </div>

        <div className="px-4 py-3 bg-secondary/10 border-b border-border flex flex-wrap gap-2">
          {statusesToFilter.map((status) => {
            const count = getCountForStatus(status);
            const label = status === 'all' ? 'All' : (statusLabels[status] || status);
            const isActive = selectedStatus === status;
            return (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 border",
                  isActive
                    ? "bg-primary border-primary text-primary-foreground shadow-sm"
                    : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
              >
                {label}
                <span className={cn(
                  "px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                  isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-secondary text-muted-foreground"
                )}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">{t.admin.order_id}</th>
                <th className="px-6 py-4 font-medium">{t.admin.customer}</th>
                <th className="px-6 py-4 font-medium">{t.admin.items}</th>
                <th className="px-6 py-4 font-medium">{t.admin.total}</th>
                <th className="px-6 py-4 font-medium">{t.admin.payment_method}</th>
                <th className="px-6 py-4 font-medium">{t.admin.status}</th>
                <th className="px-6 py-4 font-medium">{t.admin.date}</th>
                <th className="px-6 py-4 font-medium text-right">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-muted-foreground">{t.admin.loading_orders}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-muted-foreground">{search ? t.admin.no_orders_match : t.admin.no_orders}</td></tr>
              ) : filtered.map((order) => (
                <tr key={order.id} className={cn(
                  "hover:bg-secondary/20 transition-colors",
                  order.status === 'processing' && "bg-amber-500/5 hover:bg-amber-500/10",
                  order.status === 'shipped' && "bg-blue-500/5 hover:bg-blue-500/10"
                )}>
                  <td className="px-6 py-4 font-mono font-bold text-xs">#{order.id.slice(-8).toUpperCase()}</td>
                  <td className="px-6 py-4">
                    <p className="font-medium">{order.shippingAddress?.fullName || 'N/A'}</p>
                    <p className="text-xs text-muted-foreground">{order.userId?.slice(0, 8) || ''}</p>
                  </td>
                  <td className="px-6 py-4">{order.items?.length || 0}</td>
                  <td className="px-6 py-4 font-medium">{formatPrice(order.total || 0)}</td>
                  <td className="px-6 py-4">
                    <Badge variant={order.paymentStatus === 'paid' ? 'success' : order.paymentStatus === 'failed' ? 'destructive' : 'warning'}>
                      {order.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={statusColors[order.status] || 'default'}>{statusLabels[order.status] || order.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setViewing(order)}><Eye className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!viewing} onClose={() => setViewing(null)} title={`${t.admin.order} #${viewing?.id?.slice(-8).toUpperCase() || ''}`} size="lg">
        {viewing && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">{t.admin.customer}</h3>
                <p className="font-medium">{viewing.shippingAddress?.fullName}</p>
                <p className="text-sm text-muted-foreground">ID: {viewing.userId?.slice(0, 16)}</p>
                <p className="text-sm text-muted-foreground">{viewing.shippingAddress?.phone}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">{t.admin.shipping_address}</h3>
                <p className="text-sm">{viewing.shippingAddress?.addressLine1}</p>
                {viewing.shippingAddress?.addressLine2 && <p className="text-sm">{viewing.shippingAddress.addressLine2}</p>}
                <p className="text-sm">{viewing.shippingAddress?.city}, {viewing.shippingAddress?.state} {viewing.shippingAddress?.postalCode}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">{t.admin.items}</h3>
              <div className="space-y-2">
                {viewing.items?.map((item, i) => (
                  <div key={i} className="flex items-center justify-between bg-secondary/30 rounded-lg px-4 py-2">
                    <div>
                      <p className="font-medium text-sm">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity} x {formatPrice(item.price)}</p>
                    </div>
                    <p className="font-medium text-sm">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between border-t border-border pt-4">
              <div>
                <p className="text-sm text-muted-foreground">Subtotal: {formatPrice(viewing.subtotal || 0)}</p>
                <p className="text-sm text-muted-foreground">Shipping: {formatPrice(viewing.shippingCost || 0)}</p>
                {viewing.discount > 0 && <p className="text-sm text-muted-foreground">Discount: -{formatPrice(viewing.discount || 0)}</p>}
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">{formatPrice(viewing.total || 0)}</p>
                <p className="text-xs text-muted-foreground">via {viewing.paymentMethod || 'N/A'}</p>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">{t.admin.update_status}</h3>
              <div className="flex gap-2 flex-wrap">
                {nextStatuses[viewing.status]?.map((status) => (
                  <Button key={status} size="sm" variant="outline" onClick={() => handleStatusChange(viewing.id, status)}>
                    {t.admin.mark_as} {statusLabels[status]}
                  </Button>
                ))}
                {nextStatuses[viewing.status]?.length === 0 && (
                  <p className="text-sm text-muted-foreground">{t.admin.no_further_updates}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
