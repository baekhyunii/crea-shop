'use client';

import * as React from 'react';
import { AccountLayout } from '@/components/layout/account-layout';
import { useAuth } from '@/contexts/auth-context';
import { getUserProfile, addUserAddress, updateUserAddress, deleteUserAddress } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Plus, MapPin, Pencil, Trash2, Star } from 'lucide-react';
import { ALGERIAN_WILAYAS, COUNTRY, ALGERIAN_POSTAL_CODES } from '@/lib/algeria';
import { useLocale } from '@/i18n';
import type { Address } from '@/types';

const emptyAddress: Omit<Address, 'id'> = {
  label: 'Home',
  fullName: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: COUNTRY,
  phone: '',
  isDefault: false,
};

export default function AddressesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const [addresses, setAddresses] = React.useState<Address[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(emptyAddress);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      getUserProfile(user.uid).then(p => {
        setAddresses(p?.addresses || []);
        setLoading(false);
      });
    }
  }, [user]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyAddress);
    setModalOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditingId(addr.id);
    setForm(addr);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateUserAddress(user.uid, editingId, form);
      } else {
        await addUserAddress(user.uid, { ...form, id: crypto.randomUUID() });
      }
      const p = await getUserProfile(user.uid);
      setAddresses(p?.addresses || []);
      setModalOpen(false);
      toast({ title: editingId ? t.account.address_updated : t.account.address_added, type: 'success' });
    } catch {
      toast({ title: t.account.failed_save_address, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm(t.account.delete_address_confirm)) return;
    try {
      await deleteUserAddress(user.uid, id);
      const p = await getUserProfile(user.uid);
      setAddresses(p?.addresses || []);
      toast({ title: t.account.address_deleted, type: 'success' });
    } catch {
      toast({ title: t.account.failed_delete_address, type: 'error' });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value, ...(name === 'state' ? { postalCode: ALGERIAN_POSTAL_CODES[value] || '' } : {}) });
  };

  return (
    <AccountLayout>
      <div className="max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">{t.account.saved_addresses}</h1>
          <Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t.account.add_address}</Button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-32 bg-secondary/30 animate-pulse rounded-xl border border-border" />
            ))}
          </div>
        ) : addresses.length === 0 ? (
          <div className="text-center py-16 border border-border rounded-xl bg-card">
            <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t.account.no_addresses_saved}</h3>
            <p className="text-muted-foreground mb-6">{t.account.add_address_desc}</p>
            <Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t.account.add_address}</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div key={addr.id} className="relative p-5 rounded-xl border border-border bg-card hover:shadow-premium transition-all">
                {addr.isDefault && (
                  <span className="absolute top-3 right-3 text-amber-500"><Star className="h-4 w-4 fill-amber-500" /></span>
                )}
                <div className="flex items-start gap-2 mb-3">
                  <MapPin className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">{addr.label}</p>
                    {addr.isDefault && <p className="text-xs text-amber-500 font-medium">{t.account.default_label}</p>}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground space-y-1 mb-4">
                  <p>{addr.fullName}</p>
                  <p>{addr.addressLine1}</p>
                  {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                  <p>{addr.city}, {addr.state} {addr.postalCode}</p>
                  <p>{addr.phone}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5" onClick={() => openEdit(addr)}>
                    <Pencil className="h-3.5 w-3.5" /> {t.common.edit}
                  </Button>
                  <Button variant="ghost" size="sm" className="gap-1.5 text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => handleDelete(addr.id)}>
                    <Trash2 className="h-3.5 w-3.5" /> {t.common.delete}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? t.account.edit_address : t.account.add_address} size="md">
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.account.label_field}</label>
                <select name="label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                  <option>{t.account.home_label}</option>
                  <option>{t.account.work_label}</option>
                  <option>{t.account.other_label}</option>
                </select>
              </div>
              <div className="space-y-2 flex items-end">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="h-4 w-4 accent-accent" />
                  {t.account.set_as_default}
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.account.full_name}</label>
              <Input name="fullName" value={form.fullName} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.account.address_line_1}</label>
              <Input name="addressLine1" value={form.addressLine1} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.account.address_line_2_optional}</label>
              <Input name="addressLine2" value={form.addressLine2} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.account.city_label}</label>
                <Input name="city" value={form.city} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.account.state_label}</label>
                <select name="state" required value={form.state} onChange={handleChange} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                  <option value="">{t.account.select_wilaya}</option>
                  {ALGERIAN_WILAYAS.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.account.zip_code}</label>
                <Input name="postalCode" value={form.postalCode} onChange={handleChange} readOnly />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.account.phone_label}</label>
              <Input name="phone" value={form.phone} onChange={handleChange} required placeholder="+213 XXX XX XX XX" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={handleSave} disabled={saving} className="flex-1">
                {saving ? t.account.saving : editingId ? t.account.update_address : t.account.add_address}
              </Button>
              <Button variant="outline" onClick={() => setModalOpen(false)}>{t.account.cancel}</Button>
            </div>
          </div>
        </Modal>
      </div>
    </AccountLayout>
  );
}
