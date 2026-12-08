'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import {
  getTestimonials,
  addTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Plus, Search, Edit, Trash2, Star } from 'lucide-react';
import { useLocale } from '@/i18n';
import type { Testimonial } from '@/types';

const emptyTestimonial = {
  name: '',
  role: '',
  avatar: '⭐',
  rating: 5,
  title: '',
  body: '',
  product: '',
  date: '',
};

export default function AdminTestimonialsPage() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { t } = useLocale();
  const [items, setItems] = React.useState<Testimonial[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Testimonial | null>(null);
  const [form, setForm] = React.useState(emptyTestimonial);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    try { setItems(await getTestimonials()); } catch { /* ignore */ }
  }, []);

  React.useEffect(() => {
    if (isAdmin) load().finally(() => setLoading(false));
  }, [isAdmin, load]);

  const openAdd = () => { setEditing(null); setForm(emptyTestimonial); setModalOpen(true); };
  const openEdit = (item: Testimonial) => {
    setEditing(item);
    setForm({
      name: item.name,
      role: item.role,
      avatar: item.avatar || '⭐',
      rating: item.rating,
      title: item.title,
      body: item.body,
      product: item.product || '',
      date: item.date || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = {
        name: form.name,
        role: form.role,
        avatar: form.avatar || '⭐',
        rating: Number(form.rating) || 5,
        title: form.title,
        body: form.body,
        product: form.product || '',
        date: form.date || '',
      };
      let savedId: string;
      if (editing) {
        await updateTestimonial(editing.id, data);
        savedId = editing.id;
        toast({ title: 'Testimonial updated', type: 'success' });
      } else {
        savedId = await addTestimonial(data);
        toast({ title: 'Testimonial created', type: 'success' });
      }
      setItems((prev) => {
        const updated = { ...data, id: savedId } as Testimonial;
        return editing ? prev.map((b) => (b.id === savedId ? updated : b)) : [updated, ...prev];
      });
      setModalOpen(false);
    } catch (e: any) {
      toast({ title: 'Failed to save', message: e?.message || String(e), type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    try {
      await deleteTestimonial(id);
      setItems((prev) => prev.filter((b) => b.id !== id));
      toast({ title: 'Testimonial deleted', type: 'success' });
    } catch {
      toast({ title: 'Failed to delete', type: 'error' });
    }
  };

  if (!isAdmin) return null;
  const filtered = items.filter((b) =>
    (b.name + ' ' + b.title + ' ' + b.role).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t.admin.testimonials}</h1>
        <Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t.admin.add_testimonial}</Button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search testimonials..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Title</th>
                <th className="px-6 py-4 font-medium">Rating</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">{t.admin.loading}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No testimonials found</td></tr>
              ) : filtered.map((item) => (
                <tr key={item.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 font-medium">{item.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{item.role}</td>
                  <td className="px-6 py-4 max-w-xs truncate">{item.title}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                      <span>{item.rating}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEdit(item)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t.admin.edit_testimonial : t.admin.add_testimonial} size="md">
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Professional Gamer" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Avatar Emoji</label>
              <Input value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} placeholder="🎮" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Rating (1-5)</label>
              <Input type="number" min={1} max={5} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Review</label>
            <Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Product</label>
              <Input value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} placeholder="Custom Gaming PC — RTX 4090" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Date Label</label>
              <Input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="2 weeks ago" />
            </div>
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
