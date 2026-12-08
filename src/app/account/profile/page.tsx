'use client';

import * as React from 'react';
import { AccountLayout } from '@/components/layout/account-layout';
import { useAuth } from '@/contexts/auth-context';
import { useLocale } from "@/i18n";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { updateUserProfile, getUserProfile } from '@/lib/firestore';

export default function ProfilePage() {
  const { user } = useAuth();
  const { t } = useLocale();
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [formData, setFormData] = React.useState({
    displayName: '',
    phone: '',
  });

  React.useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, displayName: user.displayName ?? '' }));
      getUserProfile(user.uid).then(p => {
        if (p?.phone) setFormData(prev => ({ ...prev, phone: p.phone ?? '' }));
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setSuccess(false);
    try {
      await updateUserProfile(user.uid, {
        displayName: formData.displayName,
        phone: formData.phone,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      alert(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AccountLayout>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">{t.account.profile}</h1>
        
        <div className="p-6 rounded-xl border border-border bg-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.account.email}</label>
              <Input value={user?.email ?? ''} disabled className="bg-secondary/50" />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.account.display_name}</label>
              <Input 
                value={formData.displayName} 
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })} 
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t.account.phone}</label>
              <Input 
                value={formData.phone} 
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full mt-4">
              {loading ? t.common.loading : t.account.update_profile}
            </Button>

            {success && (
              <p className="text-sm text-green-500 text-center mt-4">{t.account.profile_updated}</p>
            )}
          </form>
        </div>
      </div>
    </AccountLayout>
  );
}
