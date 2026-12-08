'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { useLocale } from '@/i18n';
import { LayoutDashboard, Package, Users, Tag, ListTree, LogOut, BarChart3, Percent, Truck, Settings, Quote, Menu, X, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { signOut } = useAuth();
  const pathname = usePathname();
  const { t } = useLocale();
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const navItems = [
    { href: '/secure-admin-panel', label: t.admin.dashboard_nav, icon: LayoutDashboard },
    { href: '/secure-admin-panel/orders', label: t.admin.orders, icon: ShoppingCart },
    { href: '/secure-admin-panel/products', label: t.admin.products, icon: Package },
    { href: '/secure-admin-panel/users', label: t.admin.users, icon: Users },
    { href: '/secure-admin-panel/categories', label: t.admin.categories, icon: ListTree },
    { href: '/secure-admin-panel/brands', label: t.admin.brands, icon: Tag },
    { href: '/secure-admin-panel/coupons', label: t.admin.coupons, icon: Percent },
    { href: '/secure-admin-panel/delivery', label: t.admin.delivery, icon: Truck },
    { href: '/secure-admin-panel/settings', label: t.admin.settings, icon: Settings },
    { href: '/secure-admin-panel/testimonials', label: t.admin.testimonials, icon: Quote },
    { href: '/secure-admin-panel/analytics', label: t.admin.analytics, icon: BarChart3 },
  ];

  React.useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 h-14 bg-card border-b border-border">
        <Link href="/" className="font-extrabold text-lg tracking-tighter" dir="ltr">
          CREA <span className="text-accent">SHOP</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => signOut()}
            className="flex items-center justify-center h-9 w-9 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="flex items-center justify-center h-9 w-9 rounded-lg text-muted-foreground hover:bg-secondary transition-colors"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav overlay */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)}>
          <nav className="fixed top-14 left-0 right-0 bottom-0 bg-card border-t border-border overflow-y-auto p-4" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors',
                      isActive ? 'bg-accent/10 text-accent' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card shrink-0 hidden md:block">
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-border">
            <Link href="/" className="font-extrabold text-2xl tracking-tighter block text-center" dir="ltr">
              CREA <span className="text-accent">SHOP</span>
              <span className="block text-xs font-normal text-amber-500 uppercase tracking-widest mt-1">{t.admin.panel_title}</span>
            </Link>
          </div>
          
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive ? 'bg-accent/10 text-accent' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-border">
            <button
              onClick={() => signOut()}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              {t.admin.exit_admin}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="p-4 md:p-8 pt-16 md:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}
