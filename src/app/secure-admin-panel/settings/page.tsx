'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getSiteSettings, updateSiteSettings } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { useLocale } from '@/i18n';
import { Save, Loader2 } from 'lucide-react';

const socialIcons: Record<string, string> = {
  Facebook: "M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z",
  Instagram: "M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 1.62c-3.15 0-3.52.01-4.76.07-.96.04-1.48.2-1.83.34-.46.18-.79.4-1.13.74-.34.34-.56.67-.74 1.13-.14.35-.3.87-.34 1.83-.06 1.24-.07 1.61-.07 4.76s.01 3.52.07 4.76c.04.96.2 1.48.34 1.83.18.46.4.79.74 1.13.34.34.67.56 1.13.74.35.14.87.3 1.83.34 1.24.06 1.61.07 4.76.07s3.52-.01 4.76-.07c.96-.04 1.48-.2 1.83-.34.46-.18.79-.4 1.13-.74.34-.34.56-.67.74-1.13.14-.35.3-.87.34-1.83.06-1.24.07-1.61.07-4.76s-.01-3.52-.07-4.76c-.04-.96-.2-1.48-.34-1.83a3.05 3.05 0 0 0-.74-1.13 3.05 3.05 0 0 0-1.13-.74c-.35-.14-.87-.3-1.83-.34-1.24-.06-1.61-.07-4.76-.07zm0 2.76a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6zm0 1.62a3.68 3.68 0 1 0 0 7.36 3.68 3.68 0 0 0 0-7.36zm5.48-2.9a1.24 1.24 0 1 1 0 2.48 1.24 1.24 0 0 1 0-2.48z",
  TikTok: "M16.6 5.82a4.28 4.28 0 0 1-1.06-2.82h-3.2v12.4a2.6 2.6 0 0 1-2.59 2.6 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 2.6-2.6c.16 0 .32.02.47.05v-3.23a5.8 5.8 0 0 0-.47-.02 5.81 5.81 0 1 0 5.81 5.81V9.06a7.4 7.4 0 0 0 4.34 1.4V7.26a4.29 4.29 0 0 1-3.3-1.44z",
};

const defaultSettings = {
  description: '',
  phone: '',
  email: '',
  address: '',
  socials: { facebook: '', instagram: '', tiktok: '' },
};

export default function AdminSettingsPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const [form, setForm] = React.useState(defaultSettings);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!isAdmin) return;
    getSiteSettings()
      .then((data) => {
        setForm({
          description: data.description || '',
          phone: data.phone || '',
          email: data.email || '',
          address: data.address || '',
          socials: {
            facebook: data.socials?.facebook || '',
            instagram: data.socials?.instagram || '',
            tiktok: data.socials?.tiktok || '',
          },
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSiteSettings({
        description: form.description,
        phone: form.phone,
        email: form.email,
        address: form.address,
        socials: {
          facebook: form.socials.facebook,
          instagram: form.socials.instagram,
          tiktok: form.socials.tiktok,
        },
      });
      toast({ title: 'Settings saved', type: 'success' });
    } catch (e: any) {
      toast({ title: 'Failed to save settings', message: e?.message || String(e), type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t.admin.settings}</h1>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {t.admin.save}
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> {t.admin.loading}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl p-6 max-w-2xl space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.description}</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl bg-secondary border border-border text-sm outline-none focus:ring-2 focus:ring-accent/50 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone</label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 (555) 123-4567" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="contact@creashop.com" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Address</label>
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="123 Rue Didouche Mourad, Alger" />
          </div>

          <div className="border-t border-border pt-6">
            <h2 className="text-sm font-semibold mb-4">Social Media</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-accent" fill="currentColor" aria-hidden="true"><path d={socialIcons.Facebook} /></svg>
                  Facebook URL
                </label>
                <Input value={form.socials.facebook} onChange={(e) => setForm({ ...form, socials: { ...form.socials, facebook: e.target.value } })} placeholder="https://facebook.com/creashop" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-accent" fill="currentColor" aria-hidden="true"><path d={socialIcons.Instagram} /></svg>
                  Instagram URL
                </label>
                <Input value={form.socials.instagram} onChange={(e) => setForm({ ...form, socials: { ...form.socials, instagram: e.target.value } })} placeholder="https://instagram.com/creashop" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-accent" fill="currentColor" aria-hidden="true"><path d={socialIcons.TikTok} /></svg>
                  TikTok URL
                </label>
                <Input value={form.socials.tiktok} onChange={(e) => setForm({ ...form, socials: { ...form.socials, tiktok: e.target.value } })} placeholder="https://tiktok.com/@creashop" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
