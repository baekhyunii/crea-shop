'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { addCategory, updateCategory, deleteCategory } from '@/lib/firestore';
import { removeBackground, uploadImageToStorage, uploadDataUrlToStorage } from '@/lib/image-utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { useLocale } from "@/i18n";
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Edit, Trash2, Loader2, Check, WandSparkles, X } from 'lucide-react';
import type { Category } from '@/types';
import { useCategories } from '@/contexts/categories-context';

const emptyCategory: Omit<Category, 'id'> = { name: '', description: '', image: '', parentId: '', isSubcategory: false, productCount: 0, order: 0 };

export default function AdminCategoriesPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const { categories, loading } = useCategories();
  const [search, setSearch] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Category | null>(null);
  const [form, setForm] = React.useState<Omit<Category, 'id'>>(emptyCategory);
  const [saving, setSaving] = React.useState(false);
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [processingImage, setProcessingImage] = React.useState(false);
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [bgError, setBgError] = React.useState<string | null>(null);

  const openAdd = () => { setEditing(null); setForm(emptyCategory); setImageFile(null); setProcessingImage(false); setUploadingImage(false); setBgError(null); setModalOpen(true); };
  const openEdit = (c: Category) => { setEditing(c); setForm({ ...emptyCategory, ...c }); setImageFile(null); setProcessingImage(false); setUploadingImage(false); setBgError(null); setModalOpen(true); };

  const handleKeepBackground = async () => {
    if (!imageFile) return;
    setBgError(null);
    setProcessingImage(true);
    try {
      const url = await uploadImageToStorage(imageFile, 'categories');
      setForm((prev) => ({ ...prev, image: url }));
    } catch (e) {
      setBgError(`Failed to process image: ${e}`);
    } finally {
      setProcessingImage(false);
    }
  };

  const handleRemoveBackground = async () => {
    if (!imageFile) return;
    setBgError(null);
    setProcessingImage(true);
    setUploadingImage(true);
    try {
      const dataUrl = await removeBackground(imageFile);
      const url = await uploadDataUrlToStorage(dataUrl, 'categories');
      setForm((prev) => ({ ...prev, image: url }));
    } catch (e) {
      setBgError(`Background removal failed: ${e}`);
    } finally {
      setProcessingImage(false);
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setForm((prev) => ({ ...prev, image: '' }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: 'Name is required.', type: 'error' });
      return;
    }
    setSaving(true);
    try {
      let data = { ...form };
      if (imageFile && !data.image) {
        data.image = await uploadImageToStorage(imageFile, 'categories');
      }
      if (editing) {
        await updateCategory(editing.id, data);
        toast({ title: t.admin.category_updated, type: 'success' });
      } else {
        await addCategory(data);
        toast({ title: t.admin.category_created, type: 'success' });
      }
      setModalOpen(false);
    } catch { toast({ title: t.admin.failed_save, type: 'error' }); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t.admin.delete_category_confirm)) return;
    try {
      await deleteCategory(id);
      toast({ title: t.admin.category_deleted, type: 'success' });
    } catch { toast({ title: t.admin.failed_delete, type: 'error' }); }
  };

  if (!isAdmin) return null;
  const parents = categories.filter((c) => !c.isSubcategory);
  const filtered = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">{t.admin.categories}</h1>
        <Button onClick={openAdd} className="gap-2 w-full sm:w-auto"><Plus className="h-4 w-4" /> {t.admin.add_category}</Button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-3 md:p-4 border-b border-border">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.admin.search_categories} className="pl-9 w-full" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs md:text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium">{t.admin.name}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium">{t.admin.type}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium hidden sm:table-cell">{t.admin.parent}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium">{t.admin.products}</th>
                <th className="px-3 md:px-6 py-3 md:py-4 font-medium text-right">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={5} className="px-3 md:px-6 py-6 md:py-8 text-center text-muted-foreground text-sm">{t.admin.loading}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-3 md:px-6 py-6 md:py-8 text-center text-muted-foreground text-sm">{t.admin.no_categories}</td></tr>
              ) : filtered.map((cat) => (
                <tr key={cat.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-3 md:px-6 py-3 md:py-4 font-medium">{cat.name}</td>
                  <td className="px-3 md:px-6 py-3 md:py-4">
                    <Badge variant={cat.isSubcategory ? 'default' : 'new'} className="text-[10px] md:text-xs">{cat.isSubcategory ? t.admin.subcategory : t.admin.category_type}</Badge>
                  </td>
                  <td className="px-3 md:px-6 py-3 md:py-4 text-muted-foreground hidden sm:table-cell">
                    {cat.parentId ? parents.find((p) => p.id === cat.parentId)?.name || '-' : '-'}
                  </td>
                  <td className="px-3 md:px-6 py-3 md:py-4">{cat.productCount}</td>
                  <td className="px-3 md:px-6 py-3 md:py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1 md:gap-2">
                      <Button variant="ghost" size="sm" className="h-7 w-7 md:h-8 md:w-8 p-0" onClick={() => openEdit(cat)}><Edit className="h-3.5 w-3.5 md:h-4 md:w-4" /></Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 md:h-8 md:w-8 p-0 text-red-500 hover:text-red-600" onClick={() => handleDelete(cat.id)}><Trash2 className="h-3.5 w-3.5 md:h-4 md:w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t.admin.edit_category : t.admin.add_category} size="md">
        <div className="p-4 md:p-6 space-y-3 md:space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.name}</label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.admin.description}</label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.is_subcategory}</label>
              <label className="flex items-center gap-2 cursor-pointer mt-2">
                <input type="checkbox" checked={form.isSubcategory} onChange={(e) => setForm({ ...form, isSubcategory: e.target.checked })} className="h-4 w-4 accent-accent" />
                <span className="text-sm">{t.admin.subcategory}</span>
              </label>
            </div>
            {form.isSubcategory && (
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.admin.parent_category}</label>
                <select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                  <option value="">{t.admin.select_parent}</option>
                  {parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.image_upload}</label>
              <div className="flex flex-col gap-3">
                {(imageFile || form.image) ? (
                  <div className="flex flex-col items-center gap-1 w-fit">
                    <div className="relative h-16 w-16 rounded-lg border border-dashed border-accent overflow-hidden">
                      {processingImage ? (
                        <div className="h-full w-full flex items-center justify-center bg-secondary/50">
                          <Loader2 className="h-5 w-5 animate-spin text-accent" />
                        </div>
                      ) : (
                        <img
                          src={form.image || (imageFile ? URL.createObjectURL(imageFile) : '')}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      )}
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute top-1 right-1 h-4 w-4 md:h-5 md:w-5 bg-black/60 rounded-full flex items-center justify-center"
                      >
                        <X className="h-2.5 w-2.5 md:h-3 md:w-3 text-white" />
                      </button>
                      {form.image && !imageFile && (
                        <div className="absolute bottom-1 left-1 h-3 w-3 md:h-4 md:w-4 bg-green-500 rounded-full flex items-center justify-center">
                          <Check className="h-2 w-2 md:h-3 md:w-3 text-white" />
                        </div>
                      )}
                    </div>
                    {imageFile && !form.image && !processingImage && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={handleKeepBackground}
                          className="px-1.5 md:px-2 py-0.5 text-[9px] md:text-[10px] rounded bg-secondary hover:bg-secondary/80 transition-colors"
                        >
                          Keep
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveBackground}
                          className="px-1.5 md:px-2 py-0.5 text-[9px] md:text-[10px] rounded bg-accent text-accent-foreground hover:bg-accent/80 transition-colors flex items-center gap-0.5"
                        >
                          <WandSparkles className="h-2 w-2 md:h-2.5 md:w-2.5" />
                          Remove BG
                        </button>
                      </div>
                    )}
                    {form.image && !imageFile && (
                      <span className="text-[9px] md:text-[10px] text-green-600 font-medium">Ready</span>
                    )}
                  </div>
                ) : null}
                <label htmlFor="category-image-upload" className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg border border-border cursor-pointer hover:bg-secondary transition-colors w-fit">
                  <span className="text-xs md:text-sm">{imageFile ? imageFile.name : t.admin.upload_logo}</span>
                </label>
                <input id="category-image-upload" type="file" accept="image/*" onChange={(e) => { setImageFile(e.target.files?.[0] || null); setForm((prev) => ({ ...prev, image: '' })); setBgError(null); }} className="sr-only" />
              </div>
              {bgError && (
                <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs">
                  {bgError}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t.admin.order}</label>
              <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 md:gap-3 pt-2">
            <Button onClick={handleSave} disabled={saving || processingImage} className="w-full sm:flex-1">{saving ? t.admin.saving : processingImage ? t.admin.uploading_image : editing ? t.admin.update : t.admin.create}</Button>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="w-full sm:w-auto">{t.admin.cancel}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
