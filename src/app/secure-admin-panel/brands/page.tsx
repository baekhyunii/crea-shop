'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getBrands, addBrand, updateBrand, deleteBrand } from '@/lib/firestore';
import { compressImageToDataURL, removeBackground } from '@/lib/image-utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Edit, Trash2, Image, Loader2, Check, WandSparkles, X } from 'lucide-react';
import { useLocale } from "@/i18n";

const emptyBrand = { slug: '', name: '', logo: '', description: '', websiteUrl: '', productCount: 0, featured: false };

export default function AdminBrandsPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const [brands, setBrands] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<any | null>(null);
  const [form, setForm] = React.useState(emptyBrand);
  const [saving, setSaving] = React.useState(false);
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [processedLogo, setProcessedLogo] = React.useState<string | null>(null);
  const [processingLogo, setProcessingLogo] = React.useState(false);
  const [bgError, setBgError] = React.useState<string | null>(null);

  const loadBrands = React.useCallback(async () => {
    try { setBrands(await getBrands()); } catch { /* ignore */ }
  }, []);

  React.useEffect(() => {
    if (isAdmin) loadBrands().finally(() => setLoading(false));
  }, [isAdmin, loadBrands]);

  const openAdd = () => { setEditing(null); setForm(emptyBrand); setLogoFile(null); setProcessedLogo(null); setProcessingLogo(false); setBgError(null); setModalOpen(true); };
  const openEdit = (b: any) => { setEditing(b); setForm(b); setLogoFile(null); setProcessedLogo(null); setProcessingLogo(false); setBgError(null); setModalOpen(true); };

  const handleKeepBackground = async () => {
    if (!logoFile) return;
    setBgError(null);
    setProcessingLogo(true);
    try {
      const dataUrl = await compressImageToDataURL(logoFile, 400, 0.85);
      setProcessedLogo(dataUrl);
    } catch (e) {
      setBgError(`Failed to process image: ${e}`);
    } finally {
      setProcessingLogo(false);
    }
  };

  const handleRemoveBackground = async () => {
    if (!logoFile) return;
    setBgError(null);
    setProcessingLogo(true);
    try {
      const dataUrl = await removeBackground(logoFile);
      setProcessedLogo(dataUrl);
    } catch (e) {
      setBgError(`Background removal failed: ${e}`);
    } finally {
      setProcessingLogo(false);
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setProcessedLogo(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data: any = {
        slug: form.slug,
        name: form.name,
        logo: form.logo || '',
        description: form.description || '',
        websiteUrl: form.websiteUrl || '',
        productCount: Number(form.productCount) || 0,
        featured: !!form.featured,
      };

      if (processedLogo) {
        data.logo = processedLogo;
      } else if (logoFile) {
        try {
          data.logo = await compressImageToDataURL(logoFile, 400, 0.85);
        } catch (uploadErr) {
          console.error('logo compress failed', uploadErr);
        }
      }

      let savedId: string;
      if (editing) {
        await updateBrand(editing.id, data);
        savedId = editing.id;
        toast({ title: t.admin.brand_updated, type: 'success' });
      } else {
        savedId = await addBrand(data);
        toast({ title: t.admin.brand_created, type: 'success' });
      }

      setBrands((prev) => {
        const updated = { ...data, id: savedId };
        if (editing) return prev.map((b: any) => (b.id === savedId ? updated : b));
        return [...prev, updated];
      });
      setModalOpen(false);
    } catch (e: any) {
      console.error('save brand error', e);
      toast({ title: t.admin.brand_save_failed, message: e?.message || String(e), type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t.admin.confirm_delete_brand)) return;
    try {
      await deleteBrand(id);
      setBrands((prev) => prev.filter((b: any) => b.id !== id));
      toast({ title: t.admin.brand_deleted, type: 'success' });
    } catch { toast({ title: t.admin.delete_failed, type: 'error' }); }
  };

  if (!isAdmin) return null;
  const filtered = brands.filter((b: any) => b.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t.admin.brands}</h1>
        <Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t.admin.add_brand}</Button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.admin.search_brands} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">{t.admin.name}</th>
                <th className="px-6 py-4 font-medium">{t.admin.slug}</th>
                <th className="px-6 py-4 font-medium">{t.admin.products}</th>
                <th className="px-6 py-4 font-medium">{t.admin.featured_brand}</th>
                <th className="px-6 py-4 font-medium text-right">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">{t.admin.loading}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">{t.admin.no_brands}</td></tr>
              ) : filtered.map((brand: any) => (
                <tr key={brand.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-secondary overflow-hidden flex items-center justify-center text-xs font-bold">
                        {brand.logo ? <img src={brand.logo} alt="" className="h-full w-full object-contain" /> : brand.name.charAt(0)}
                      </div>
                      <span className="font-medium">{brand.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{brand.slug}</td>
                  <td className="px-6 py-4">{brand.productCount}</td>
                  <td className="px-6 py-4">
                    <Badge variant={brand.featured ? 'success' : 'secondary'}>{brand.featured ? t.admin.featured_brand : t.admin.no}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEdit(brand)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" onClick={() => handleDelete(brand.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t.admin.edit_brand : t.admin.add_brand} size="md">
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.name}</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.slug}</label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="brand-name" required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.description}</label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.website_url}</label>
            <Input value={form.websiteUrl || ''} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} placeholder="https://..." />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.logo}</label>
            <div className="flex items-center gap-4">
              {logoFile ? (
                <div className="flex flex-col items-center gap-1">
                  <div className="relative h-16 w-16 rounded-lg border border-dashed border-accent overflow-hidden">
                    {processingLogo ? (
                      <div className="h-full w-full flex items-center justify-center bg-secondary/50">
                        <Loader2 className="h-5 w-5 animate-spin text-accent" />
                      </div>
                    ) : (
                      <img
                        src={processedLogo || URL.createObjectURL(logoFile)}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    )}
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="absolute top-1 right-1 h-5 w-5 bg-black/60 rounded-full flex items-center justify-center"
                    >
                      <X className="h-3 w-3 text-white" />
                    </button>
                    {processedLogo && (
                      <div className="absolute bottom-1 left-1 h-4 w-4 bg-green-500 rounded-full flex items-center justify-center">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                  {!processedLogo && !processingLogo && (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={handleKeepBackground}
                        className="px-2 py-0.5 text-[10px] rounded bg-secondary hover:bg-secondary/80 transition-colors"
                      >
                        Keep
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveBackground}
                        className="px-2 py-0.5 text-[10px] rounded bg-accent text-accent-foreground hover:bg-accent/80 transition-colors flex items-center gap-0.5"
                      >
                        <WandSparkles className="h-2.5 w-2.5" />
                        Remove BG
                      </button>
                    </div>
                  )}
                  {processedLogo && (
                    <span className="text-[10px] text-green-600 font-medium">Ready</span>
                  )}
                </div>
              ) : form.logo ? (
                <img src={form.logo} alt="" className="h-12 w-12 object-contain rounded-lg border border-border" />
              ) : null}
              <label htmlFor="brand-logo-upload" className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border cursor-pointer hover:bg-secondary transition-colors">
                <Image className="h-4 w-4" />
                <span className="text-sm">{logoFile ? logoFile.name : t.admin.upload_logo}</span>
              </label>
              <input id="brand-logo-upload" type="file" accept="image/*" onChange={(e) => { setLogoFile(e.target.files?.[0] || null); setProcessedLogo(null); setBgError(null); }} className="sr-only" />
            </div>
            {bgError && (
              <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs">
                {bgError}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="h-4 w-4 accent-accent" />
              <span className="text-sm font-medium">{t.admin.featured_brand}</span>
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? t.admin.saving : editing ? t.admin.update : t.admin.create}</Button>
            <Button variant="outline" onClick={() => setModalOpen(false)}>{t.admin.cancel}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
