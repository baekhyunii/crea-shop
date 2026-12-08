'use client';

import * as React from 'react';
import { AccountLayout } from '@/components/layout/account-layout';
import { useAuth } from '@/contexts/auth-context';
import { getUserNotifications, markNotificationRead, markAllNotificationsRead } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Bell, CheckCheck, Package, Info, Megaphone, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocale } from '@/i18n';
import Link from 'next/link';
import type { Notification, NotificationType } from '@/types';

const iconMap: Record<NotificationType, React.ReactNode> = {
  repair_status: <Info className="h-5 w-5 text-blue-500" />,
  repair_quotation: <Info className="h-5 w-5 text-amber-500" />,
  order_status: <Package className="h-5 w-5 text-purple-500" />,
  order_shipped: <Package className="h-5 w-5 text-green-500" />,
  promotion: <Megaphone className="h-5 w-5 text-red-500" />,
  system: <Info className="h-5 w-5 text-accent" />,
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const { t } = useLocale();
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const n = await getUserNotifications(user.uid);
      setNotifications(n);
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => { load(); }, [load]);

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    await markAllNotificationsRead(user.uid);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AccountLayout>
      <div className="max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{t.account.notifications}</h1>
            {unreadCount > 0 && <p className="text-sm text-muted-foreground mt-1">{unreadCount} {t.account.unread}</p>}
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="gap-2">
              <CheckCheck className="h-4 w-4" /> {t.account.mark_all_read}
            </Button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 bg-secondary/30 animate-pulse rounded-xl border border-border" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 border border-border rounded-xl bg-card">
            <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t.account.no_notifications}</h3>
            <p className="text-muted-foreground">{t.account.no_notifications_desc}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  'flex items-start gap-4 p-4 rounded-xl border transition-colors cursor-pointer hover:bg-secondary/30',
                  n.read ? 'border-border bg-card' : 'border-accent/30 bg-accent/[0.02]'
                )}
                onClick={() => !n.read && handleMarkRead(n.id)}
              >
                <div className="shrink-0 mt-1">{iconMap[n.type] || <Info className="h-5 w-5 text-accent" />}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn('text-sm', !n.read && 'font-semibold')}>{n.title}</p>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-accent shrink-0 mt-1.5" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{n.message}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] text-muted-foreground">{new Date(n.createdAt).toLocaleDateString()}</span>
                    {n.link && (
                      <Link href={n.link} className="text-xs text-accent hover:underline flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        {t.account.view_details} <CheckCircle2 className="h-3 w-3" />
                      </Link>
                    )}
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
