'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getDeliveryPrices, updateDeliveryPrice, seedDeliveryPrices, getWhatsAppNumber, setWhatsAppNumber } from '@/lib/firestore';
import { ALGERIAN_WILAYAS } from '@/lib/algeria';
import type { DeliveryPrice } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Search, Edit, Database } from 'lucide-react';
import { useLocale } from "@/i18n";

export default function AdminDeliveryPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const [prices, setPrices] = React.useState<DeliveryPrice[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<DeliveryPrice | null>(null);
  const [form, setForm] = React.useState({
    domicilPrice: 800, domicilDays: 3,
    bureauPrice: 500, bureauDays: 2,
    isActive: true,
  });
  const [saving, setSaving] = React.useState(false);
  const [whatsappNumber, setWhatsappNumber] = React.useState('+213');
  const [whatsappSaving, setWhatsappSaving] = React.useState(false);

  const loadPrices = () => {
    getDeliveryPrices().then((data) => {
      setPrices(data);
      setLoading(false);
    });
  };

  React.useEffect(() => {
    if (isAdmin) {
      loadPrices();
      getWhatsAppNumber().then(setWhatsappNumber).catch(() => {});
    }
  }, [isAdmin]);

  const handleSaveWhatsApp = async () => {
    setWhatsappSaving(true);
    try {
      await setWhatsAppNumber(whatsappNumber);
      toast({ title: t.admin.whatsapp_saved, type: 'success' });
    } catch {
      toast({ title: t.admin.whatsapp_save_failed, type: 'error' });
    } finally {
      setWhatsappSaving(false);
    }
  };

  const openEdit = (p: DeliveryPrice) => {
    setEditing(p);
    setForm({
      domicilPrice: p.domicilPrice,
      domicilDays: p.domicilDays,
      bureauPrice: p.bureauPrice,
      bureauDays: p.bureauDays,
      isActive: p.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await updateDeliveryPrice(editing.wilaya, form);
      toast({ title: t.admin.price_updated, type: 'success' });
      loadPrices();
      setModalOpen(false);
    } catch {
      toast({ title: t.admin.update_failed, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    if (!confirm(t.admin.seed_confirm)) return;
    setSaving(true);
    try {
      await seedDeliveryPrices(800, 3, 500, 2);
      toast({ title: t.admin.prices_seeded, type: 'success' });
      loadPrices();
    } catch {
      toast({ title: t.admin.seed_failed, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) return null;

  const priceMap = new Map(prices.map((p) => [p.wilaya, p]));
  const allWilayas = ALGERIAN_WILAYAS.map((wilaya, index) => {
    const existing = priceMap.get(wilaya);
    return existing || {
      wilaya,
      wilayaNumber: index + 1,
      domicilPrice: 800,
      domicilDays: 3,
      bureauPrice: 500,
      bureauDays: 2,
      isActive: true,
    } as DeliveryPrice;
  });

  const q = search.toLowerCase();
  const filtered = allWilayas.filter((p) =>
    p.wilaya.toLowerCase().includes(q)
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t.admin.delivery}</h1>
        <div className="flex gap-3">
          <Button onClick={handleSeed} disabled={saving} variant="outline" className="gap-2 border-amber-500/30 text-amber-500 hover:bg-amber-500/10">
            <Database className="h-4 w-4" />
            {saving ? t.admin.seeding : t.admin.seed_prices}
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden mb-6">
        <div className="p-5">
          <div className="flex items-center gap-3 mb-1">
            <MessageCircle className="h-5 w-5 text-green-500" />
            <h2 className="font-semibold">{t.admin.whatsapp_number}</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            {t.admin.whatsapp_desc}
          </p>
          <div className="flex gap-3 max-w-md">
            <Input
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+213XXXXXXXXX"
              className="flex-1"
            />
            <Button onClick={handleSaveWhatsApp} disabled={whatsappSaving} variant="outline" className="shrink-0 gap-2">
              <MessageCircle className="h-4 w-4 text-green-500" />
              {whatsappSaving ? t.admin.saving : t.admin.save}
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.admin.search_delivery} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="text-sm text-muted-foreground">
            {filtered.length} / 58 {t.admin.wilayas}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium w-12">#</th>
                <th className="px-6 py-4 font-medium">{t.admin.wilaya}</th>
                <th className="px-6 py-4 font-medium">{t.admin.domicil_price}</th>
                <th className="px-6 py-4 font-medium">{t.admin.days}</th>
                <th className="px-6 py-4 font-medium">{t.admin.bureau_price}</th>
                <th className="px-6 py-4 font-medium">{t.admin.days}</th>
                <th className="px-6 py-4 font-medium">{t.admin.status}</th>
                <th className="px-6 py-4 font-medium text-right">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-muted-foreground">{t.admin.loading}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-muted-foreground">{t.admin.no_matching}</td></tr>
              ) : (
                filtered.map((p) => {
                  const isSeeded = priceMap.has(p.wilaya);
                  return (
                    <tr key={p.wilaya} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-6 py-4 text-muted-foreground">{p.wilayaNumber}</td>
                      <td className="px-6 py-4 font-medium">{p.wilaya}</td>
                      <td className="px-6 py-4">{p.domicilPrice} DA</td>
                      <td className="px-6 py-4">{p.domicilDays}</td>
                      <td className="px-6 py-4">{p.bureauPrice} DA</td>
                      <td className="px-6 py-4">{p.bureauDays}</td>
                      <td className="px-6 py-4">
                        <Badge variant={p.isActive ? 'success' : 'secondary'}>{p.isActive ? t.admin.active : t.admin.inactive}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEdit(p)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {!loading && prices.length === 0 && (
          <div className="p-4 text-center text-sm text-muted-foreground border-t border-border">
            {t.admin.no_wilayas_saved}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`${t.admin.edit} - ${editing?.wilaya}`} size="md">
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-semibold mb-3 text-accent">{t.admin.domicil_home}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.admin.price_dzd}</label>
                <Input type="number" value={form.domicilPrice} onChange={(e) => setForm({ ...form, domicilPrice: Number(e.target.value) })} min={0} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.admin.est_days}</label>
                <Input type="number" value={form.domicilDays} onChange={(e) => setForm({ ...form, domicilDays: Number(e.target.value) })} min={1} required />
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-3 text-accent">{t.admin.bureau_office}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.admin.price_dzd}</label>
                <Input type="number" value={form.bureauPrice} onChange={(e) => setForm({ ...form, bureauPrice: Number(e.target.value) })} min={0} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.admin.est_days}</label>
                <Input type="number" value={form.bureauDays} onChange={(e) => setForm({ ...form, bureauDays: Number(e.target.value) })} min={1} required />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-accent" />
              <span className="text-sm font-medium">{t.admin.active}</span>
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? t.admin.saving : t.admin.update}</Button>
            <Button variant="outline" onClick={() => setModalOpen(false)}>{t.admin.cancel}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
