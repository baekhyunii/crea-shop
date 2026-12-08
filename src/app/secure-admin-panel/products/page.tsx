'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useLocale } from '@/i18n';
import { getAllProducts, addProduct, updateProduct, deleteProduct, getBrands } from '@/lib/firestore';
import { removeBackground, uploadImageToStorage, uploadDataUrlToStorage } from '@/lib/image-utils';
import { useCategories } from '@/contexts/categories-context';
import type { Product, ProductImage, Brand } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { SmartImage } from '@/components/ui/smart-image';
import { useToast } from '@/components/ui/toast';
import { Plus, Search, Edit, Trash2, Upload, X, Loader2, Check, WandSparkles } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

const emptyProduct = {
  name: '', shortDescription: '', description: '',
  features: [], brand: '', brandId: '', category: '', categoryId: '',
  subcategory: '', subcategoryId: '', images: [{ url: '', alt: '', isPrimary: true }],
  specifications: [], price: 0, originalPrice: 0, discount: 0, currency: 'DZD',
  stock: 0, stockStatus: 'in_stock' as const, rating: 0, reviewCount: 0, salesCount: 0,
  isFeatured: false, isNew: false, isBestSeller: false, tags: [], sku: '',
};

export default function AdminProductsPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { categories } = useCategories();
  const { t } = useLocale();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [form, setForm] = React.useState<any>(emptyProduct);
  const [saving, setSaving] = React.useState(false);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const [processedImages, setProcessedImages] = React.useState<Record<number, string>>({});
  const [processingIndex, setProcessingIndex] = React.useState<number | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [bgError, setBgError] = React.useState<string | null>(null);
  const [brands, setBrands] = React.useState<Brand[]>([]);

  const [error, setError] = React.useState('');
  const [saveError, setSaveError] = React.useState('');

  const loadProducts = () => {
    setError('');
    getAllProducts().then((res) => {
      setProducts(res);
      setLoading(false);
    }).catch((e) => {
      setError(String(e));
      setLoading(false);
    });
  };

  React.useEffect(() => {
    if (isAdmin) {
      loadProducts();
      getBrands().then(setBrands).catch(() => {});
    }
  }, [isAdmin]);

  const openAdd = () => { setEditing(null); setForm({ ...emptyProduct }); setSelectedFiles([]); setProcessedImages({}); setProcessingIndex(null); setBgError(null); setSaveError(''); setModalOpen(true); };
  const openEdit = (p: Product) => { setEditing(p); setForm({ ...p }); setSelectedFiles([]); setProcessedImages({}); setProcessingIndex(null); setBgError(null); setSaveError(''); setModalOpen(true); };

  const handleKeepBackground = async (idx: number) => {
    setBgError(null);
    setProcessingIndex(idx);
    try {
      const url = await uploadImageToStorage(selectedFiles[idx], 'products');
      setProcessedImages((prev) => ({ ...prev, [idx]: url }));
    } catch (e) {
      setBgError(`Failed to process image: ${e}`);
    } finally {
      setProcessingIndex(null);
    }
  };

  const handleRemoveBackground = async (idx: number) => {
    setBgError(null);
    setProcessingIndex(idx);
    try {
      const dataUrl = await removeBackground(selectedFiles[idx]);
      const url = await uploadDataUrlToStorage(dataUrl, 'products');
      setProcessedImages((prev) => ({ ...prev, [idx]: url }));
    } catch (e) {
      setBgError(`Background removal failed: ${e}`);
    } finally {
      setProcessingIndex(null);
    }
  };

  const handleRemoveFile = (idx: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));
    setProcessedImages((prev) => {
      const next: Record<number, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        const key = Number(k);
        if (key < idx) next[key] = v;
        else if (key > idx) next[key - 1] = v;
      }
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const data = { ...form };
      if (!data.discount || data.discount <= 0) delete data.discount;
      if (!data.originalPrice || data.originalPrice <= 0) delete data.originalPrice;

      if (selectedFiles.length > 0) {
        setUploading(true);
        const uploadedImages: ProductImage[] = [];

        for (let i = 0; i < selectedFiles.length; i++) {
          const url = processedImages[i] || await uploadImageToStorage(selectedFiles[i], 'products');
          uploadedImages.push({ url, alt: data.name || '', isPrimary: i === 0 && data.images.filter((img: any) => img.url).length === 0 });
        }

        data.images = [...uploadedImages, ...data.images.filter((img: any) => img.url)];
      }

      if (editing) {
        await updateProduct(editing.id, data);
        toast({ title: t.admin.product_updated, type: 'success' });
      } else {
        await addProduct(data);
        toast({ title: t.admin.product_created, type: 'success' });
      }
      loadProducts();
      setModalOpen(false);
    } catch (e) { setSaveError(String(e)); toast({ title: t.admin.failed_save, message: String(e), type: 'error' }); }
    finally { setSaving(false); setUploading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast({ title: t.admin.product_deleted, type: 'success' });
    } catch { toast({ title: t.admin.failed_delete, type: 'error' }); }
  };

  if (!isAdmin) return null;

  const q = search.toLowerCase();
  const filtered = products.filter((p) =>
    (p.name || '').toLowerCase().includes(q) ||
    (p.sku || '').toLowerCase().includes(q) ||
    (p.brand || '').toLowerCase().includes(q) ||
    (p.category || '').toLowerCase().includes(q)
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">{t.admin.products}</h1>
        <Button onClick={openAdd} className="gap-2 w-full sm:w-auto"><Plus className="h-4 w-4" /> {t.admin.add_product}</Button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-3 md:p-4 border-b border-border">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.admin.search_products} className="pl-9 w-full" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-xs md:text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium">{t.admin.name}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium hidden sm:table-cell">{t.admin.sku}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium">{t.admin.price}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium hidden xs:table-cell">{t.admin.stock}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium">{t.admin.status}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium text-right">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {error ? (
                <tr><td colSpan={6} className="px-3 md:px-6 py-6 md:py-8 text-center text-red-500 text-sm">Error: {error}</td></tr>
              ) : loading ? (
                <tr><td colSpan={6} className="px-3 md:px-6 py-6 md:py-8 text-center text-muted-foreground text-sm">{t.common.loading}</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="px-3 md:px-6 py-6 md:py-8 text-center text-muted-foreground text-sm">{t.admin.no_products}</td></tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-3 md:px-6 py-3 md:py-4">
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="h-8 w-8 md:h-10 md:w-10 bg-secondary rounded overflow-hidden relative shrink-0">
                          {p.images?.[0]?.url && <SmartImage src={p.images[0].url} alt="" fill className="object-contain p-1" sizes="40px" />}
                        </div>
                        <div className="font-medium line-clamp-1 max-w-[120px] md:max-w-[200px]">{p.name}</div>
                      </div>
                    </td>
                    <td className="px-3 md:px-6 py-3 md:py-4 text-muted-foreground hidden sm:table-cell">{p.sku || '-'}</td>
                    <td className="px-3 md:px-6 py-3 md:py-4 font-medium whitespace-nowrap">{formatPrice(p.price)}</td>
                    <td className="px-3 md:px-6 py-3 md:py-4 hidden xs:table-cell">{p.stock}</td>
                    <td className="px-3 md:px-6 py-3 md:py-4">
                      <Badge variant={p.stockStatus === 'in_stock' ? 'success' : p.stockStatus === 'low_stock' ? 'warning' : 'destructive'} className="text-[10px] md:text-xs">
                        {(p.stockStatus || 'in_stock').replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="px-3 md:px-6 py-3 md:py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1 md:gap-2">
                        <Button variant="ghost" size="sm" className="h-7 w-7 md:h-8 md:w-8 p-0" onClick={() => openEdit(p)}><Edit className="h-3.5 w-3.5 md:h-4 md:w-4" /></Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 md:h-8 md:w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => handleDelete(p.id)}><Trash2 className="h-3.5 w-3.5 md:h-4 md:w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t.admin.update_product : t.admin.add_product} size="lg">
        <div className="p-4 md:p-6 space-y-3 md:space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.name}</label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.sku}</label>
              <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.brand_label}</label>
              <select value={form.brandId} onChange={(e) => {
                const brand = brands.find((b) => b.id === e.target.value);
                setForm({ ...form, brandId: e.target.value, brand: brand?.name || '' });
              }} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                <option value="">{t.admin.brand_label}...</option>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.category_label}</label>
              <select key={categories.length} value={form.categoryId} onChange={(e) => {
                const cat = categories.find((c) => c.id === e.target.value);
                const isSub = cat?.isSubcategory;
                const parentId = isSub ? cat?.parentId : e.target.value;
                const parentName = isSub ? categories.find((c) => c.id === parentId)?.name : cat?.name;
                setForm({
                  ...form,
                  categoryId: parentId || e.target.value,
                  category: parentName || cat?.name || '',
                  subcategoryId: isSub ? e.target.value : '',
                  subcategory: isSub ? cat?.name || '' : '',
                });
              }} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                <option value="">{t.admin.category_label}...</option>
                {categories.filter((c) => !c.isSubcategory).map((c) => (
                  <optgroup key={c.id} label={c.name}>
                    <option value={c.id}>{c.name}</option>
                    {categories.filter((s) => s.isSubcategory && s.parentId === c.id).map((s) => (
                      <option key={s.id} value={s.id}>— {s.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.subcategory}</label>
              <select key={form.categoryId || 'no-cat'} value={form.subcategoryId} onChange={(e) => {
                const sub = categories.find((c) => c.id === e.target.value);
                setForm({ ...form, subcategoryId: e.target.value, subcategory: sub?.name || '' });
              }} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                <option value="">{form.categoryId ? t.admin.subcategory + '...' : t.admin.category_label + '...'}</option>
                {categories.filter((c) => c.isSubcategory && c.parentId === form.categoryId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.short_description}</label>
            <Input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.description}</label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.images}</label>
            <div className="flex flex-wrap gap-2 md:gap-3 mb-3">
              {form.images.filter((img: any) => img.url).map((img: any, idx: number) => (
                <div key={idx} className="relative h-16 w-16 md:h-20 md:w-20 rounded-lg border border-border overflow-hidden group">
                  <img src={img.url} alt="" className="h-full w-full object-contain" />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, images: form.images.filter((_: any, i: number) => i !== idx) })}
                    className="absolute top-1 right-1 h-4 w-4 md:h-5 md:w-5 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-2.5 w-2.5 md:h-3 md:w-3 text-white" />
                  </button>
                </div>
              ))}
              {selectedFiles.map((file, idx) => {
                const isProcessed = !!processedImages[idx];
                const isProcessing = processingIndex === idx;
                return (
                  <div key={`new-${idx}`} className="flex flex-col items-center gap-1">
                    <div className="relative h-16 w-16 md:h-20 md:w-20 rounded-lg border border-dashed border-accent overflow-hidden">
                      {isProcessing ? (
                        <div className="h-full w-full flex items-center justify-center bg-secondary/50">
                          <Loader2 className="h-5 w-5 animate-spin text-accent" />
                        </div>
                      ) : (
                        <img
                          src={isProcessed ? processedImages[idx] : URL.createObjectURL(file)}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        className="absolute top-1 right-1 h-4 w-4 md:h-5 md:w-5 bg-black/60 rounded-full flex items-center justify-center"
                      >
                        <X className="h-2.5 w-2.5 md:h-3 md:w-3 text-white" />
                      </button>
                      {isProcessed && (
                        <div className="absolute bottom-1 left-1 h-3 w-3 md:h-4 md:w-4 bg-green-500 rounded-full flex items-center justify-center">
                          <Check className="h-2 w-2 md:h-3 md:w-3 text-white" />
                        </div>
                      )}
                    </div>
                    {!isProcessed && !isProcessing && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleKeepBackground(idx)}
                          className="px-1.5 md:px-2 py-0.5 text-[9px] md:text-[10px] rounded bg-secondary hover:bg-secondary/80 transition-colors"
                        >
                          Keep
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveBackground(idx)}
                          className="px-1.5 md:px-2 py-0.5 text-[9px] md:text-[10px] rounded bg-accent text-accent-foreground hover:bg-accent/80 transition-colors flex items-center gap-0.5"
                        >
                          <WandSparkles className="h-2 w-2 md:h-2.5 md:w-2.5" />
                          Remove BG
                        </button>
                      </div>
                    )}
                    {isProcessed && (
                      <span className="text-[9px] md:text-[10px] text-green-600 font-medium">Ready</span>
                    )}
                  </div>
                );
              })}
              {form.images.filter((img: any) => img.url).length === 0 && selectedFiles.length === 0 && (
                <div className="h-16 w-16 md:h-20 md:w-20 rounded-lg border border-dashed border-border flex items-center justify-center text-muted-foreground">
                  <span className="text-[10px] md:text-xs">{t.admin.no_data}</span>
                </div>
              )}
            </div>
            {bgError && (
              <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs">
                {bgError}
              </div>
            )}
            {saveError && (
              <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs break-words">
                {t.admin.failed_save}: {saveError}
              </div>
            )}
            <label htmlFor="product-image-upload" className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg border border-border cursor-pointer hover:bg-secondary transition-colors w-fit">
              <Upload className="h-4 w-4" />
              <span className="text-xs md:text-sm">{selectedFiles.length > 0 ? `${selectedFiles.length} file(s) selected` : 'Select Images'}</span>
            </label>
            <input id="product-image-upload" type="file" accept="image/*" multiple onChange={(e) => { setSelectedFiles(Array.from(e.target.files || [])); setProcessedImages({}); setBgError(null); }} className="sr-only" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.price} (DZD)</label>
              <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} min={0} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.price}</label>
              <Input type="number" value={form.originalPrice || ''} onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) || 0 })} min={0} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.discount} %</label>
              <Input type="number" value={form.discount || ''} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) || 0 })} min={0} max={100} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.stock}</label>
              <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} min={0} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.status}</label>
              <select value={form.stockStatus} onChange={(e) => setForm({ ...form, stockStatus: e.target.value })} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                <option value="in_stock">{t.product.in_stock}</option>
                <option value="low_stock">{t.product.low_stock}</option>
                <option value="out_of_stock">{t.product.out_of_stock}</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 md:gap-4 items-center">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="h-4 w-4 accent-accent" />
              <span className="text-sm font-medium">{t.admin.featured_label}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isNew} onChange={(e) => setForm({ ...form, isNew: e.target.checked })} className="h-4 w-4 accent-accent" />
              <span className="text-sm font-medium">{t.admin.new_arrival_label}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} className="h-4 w-4 accent-accent" />
              <span className="text-sm font-medium">{t.admin.best_seller_label}</span>
            </label>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 md:gap-3 pt-2">
            <Button onClick={handleSave} disabled={saving || uploading} className="w-full sm:flex-1">{uploading ? t.common.loading : saving ? t.common.loading : editing ? t.admin.update_product : t.admin.create_product}</Button>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="w-full sm:w-auto">{t.admin.cancel}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
