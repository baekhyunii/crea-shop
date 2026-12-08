'use client';

import * as React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Package, Heart, Settings, LogOut, ShieldAlert, MapPin, Bell, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { useLocale } from '@/i18n';

export function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, signOut } = useAuth();
  const pathname = usePathname();
  const { t } = useLocale();

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">{t.account.sign_in_btn}</h1>
        <p className="text-muted-foreground mb-6">{t.account.sign_in}</p>
        <Button asChild><Link href="/account/login">{t.account.sign_in_btn}</Link></Button>
      </div>
    );
  }

  const navItems = [
    { href: '/account/profile', label: t.account.account_settings, icon: Settings },
    { href: '/account/orders', label: t.account.orders, icon: Package },
    { href: '/account/addresses', label: t.account.addresses, icon: MapPin },
    { href: '/account/wishlist', label: t.nav.wishlist, icon: Heart },
    { href: '/account/notifications', label: t.account.notifications, icon: Bell },
    { href: '/account/reviews', label: t.account.my_reviews, icon: Star },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 shrink-0">
          <div className="sticky top-24 space-y-6">
            <div className="flex items-center gap-4 px-2">
              <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-xl uppercase">
                {user.email?.[0] ?? 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="font-semibold truncate">{user.displayName ?? 'User'}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      isActive ? 'bg-accent text-accent-foreground' : 'hover:bg-secondary text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              
              {isAdmin && (
                <Link
                  href="/secure-admin-panel"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-amber-500 hover:bg-amber-500/10 transition-colors mt-4 border border-amber-500/20"
                >
                  <ShieldAlert className="h-4 w-4" />
                  {t.nav.admin}
                </Link>
              )}

              <button
                onClick={() => signOut()}
                className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors w-full mt-4"
              >
                <LogOut className="h-4 w-4" />
                {t.nav.logout}
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
