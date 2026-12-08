'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getAllUsers, suspendUser } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { useLocale } from "@/i18n";
import { Search, Ban, CheckCircle } from 'lucide-react';
import type { UserProfile } from '@/types';

export default function AdminUsersPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const [users, setUsers] = React.useState<UserProfile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    if (isAdmin) {
      getAllUsers().then(setUsers).finally(() => setLoading(false));
    }
  }, [isAdmin]);

  const handleToggleSuspend = async (uid: string, currentlySuspended: boolean) => {
    try {
      await suspendUser(uid, !currentlySuspended);
      setUsers((prev) => prev.map((u) => u.uid === uid ? { ...u, suspended: !currentlySuspended } : u));
      toast({ title: currentlySuspended ? t.admin.user_unsuspended : t.admin.user_suspended, type: 'success' });
    } catch {
      toast({ title: t.admin.failed_update_user, type: 'error' });
    }
  };

  if (!isAdmin) return null;

  const filtered = users.filter((u) =>
    u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t.admin.users}</h1>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.admin.search_users} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <p className="text-sm text-muted-foreground">{loading ? '...' : filtered.length} {t.admin.users_count}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">{t.admin.user}</th>
                <th className="px-6 py-4 font-medium">{t.admin.email}</th>
                <th className="px-6 py-4 font-medium">{t.admin.role}</th>
                <th className="px-6 py-4 font-medium">{t.admin.status}</th>
                <th className="px-6 py-4 font-medium">{t.admin.joined}</th>
                <th className="px-6 py-4 font-medium text-right">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">{t.admin.loading_users}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">{search ? t.admin.no_users_match : t.admin.no_users}</td></tr>
              ) : filtered.map((u) => (
                <tr key={u.uid} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold overflow-hidden">
                        {u.photoURL ? <img src={u.photoURL} alt="" className="h-full w-full object-cover" /> : u.displayName?.charAt(0) || '?'}
                      </div>
                      <span className="font-medium">{u.displayName || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{u.email}</td>
                  <td className="px-6 py-4">
                    <Badge variant={u.admin ? 'new' : 'secondary'}>{u.admin ? t.admin.admin_role : t.admin.user_role}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={u.suspended ? 'destructive' : 'success'}>{u.suspended ? t.admin.suspended : t.admin.active}</Badge>
                  </td>
                  <td className="px-6 py-4 text-xs text-muted-foreground">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}</td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleToggleSuspend(u.uid, !!u.suspended)} title={u.suspended ? t.admin.unsuspend : t.admin.suspend}>
                      {u.suspended ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Ban className="h-4 w-4 text-red-500" />}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
