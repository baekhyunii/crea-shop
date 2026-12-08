'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getAllCoupons, addCoupon, updateCoupon, deleteCoupon } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Edit, Trash2, Tag } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import type { Coupon } from '@/types';
import { useLocale } from "@/i18n";

const emptyCoupon: Omit<Coupon, 'id'> = { code: '', discountType: 'percentage', discountValue: 0, minimumOrder: 0, isActive: true, usageLimit: 0, usageCount: 0, description: '' };

export default function AdminCouponsPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const [coupons, setCoupons] = React.useState<Coupon[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Coupon | null>(null);
  const [form, setForm] = React.useState<Omit<Coupon, 'id'>>(emptyCoupon);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (isAdmin) getAllCoupons().then(setCoupons).finally(() => setLoading(false));
  }, [isAdmin]);

  const openAdd = () => { setEditing(null); setForm(emptyCoupon); setModalOpen(true); };
  const openEdit = (c: Coupon) => { setEditing(c); setForm({ ...emptyCoupon, ...c, minimumOrder: c.minimumOrder || 0 }); setModalOpen(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) {
        await updateCoupon(editing.id, form);
        toast({ title: t.admin.coupon_updated, type: 'success' });
      } else {
        await addCoupon(form);
        toast({ title: t.admin.coupon_created, type: 'success' });
      }
      setCoupons(await getAllCoupons());
      setModalOpen(false);
    } catch { toast({ title: t.admin.coupon_save_failed, type: 'error' }); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t.admin.confirm_delete_coupon)) return;
    try {
      await deleteCoupon(id);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      toast({ title: t.admin.coupon_deleted, type: 'success' });
    } catch { toast({ title: t.admin.delete_failed, type: 'error' }); }
  };

  if (!isAdmin) return null;
  const filtered = coupons.filter((c) => c.code.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t.admin.coupons}</h1>
        <Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t.admin.add_coupon}</Button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.admin.search_coupons} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">{t.admin.code}</th>
                <th className="px-6 py-4 font-medium">{t.admin.discount}</th>
                <th className="px-6 py-4 font-medium">{t.admin.min_order}</th>
                <th className="px-6 py-4 font-medium">{t.admin.used}</th>
                <th className="px-6 py-4 font-medium">{t.admin.status}</th>
                <th className="px-6 py-4 font-medium text-right">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">{t.admin.loading}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">{t.admin.no_coupons}</td></tr>
              ) : filtered.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4"><span className="font-mono font-bold text-accent">{coupon.code}</span></td>
                  <td className="px-6 py-4">{coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : formatPrice(coupon.discountValue)}</td>
                  <td className="px-6 py-4">{coupon.minimumOrder ? formatPrice(coupon.minimumOrder) : '-'}</td>
                  <td className="px-6 py-4">{coupon.usageCount}{coupon.usageLimit ? ` / ${coupon.usageLimit}` : ''}</td>
                  <td className="px-6 py-4">
                    <Badge variant={coupon.isActive ? 'success' : 'destructive'}>{coupon.isActive ? t.admin.active_label : t.admin.inactive_label}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEdit(coupon)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" onClick={() => handleDelete(coupon.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t.admin.edit_coupon : t.admin.add_coupon} size="md">
        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.coupon_code}</label>
            <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="SAVE20" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.discount_type}</label>
              <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as any })} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                <option value="percentage">{t.admin.percentage}</option>
                <option value="fixed">{t.admin.fixed_amount}</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.discount_value}</label>
              <Input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} min={0} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.minimum_order}</label>
              <Input type="number" value={form.minimumOrder} onChange={(e) => setForm({ ...form, minimumOrder: Number(e.target.value) })} min={0} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.usage_limit}</label>
              <Input type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })} min={0} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-accent" />
              <span className="text-sm font-medium">{t.admin.active_label}</span>
            </label>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.description_optional}</label>
            <Input value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Summer Sale 2024" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? t.admin.saving : editing ? t.admin.update_coupon : t.admin.create_coupon}</Button>
            <Button variant="outline" onClick={() => setModalOpen(false)}>{t.admin.cancel}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
