'use client';

import * as React from 'react';
import { AccountLayout } from '@/components/layout/account-layout';
import { useAuth } from '@/contexts/auth-context';
import { getAllProducts, addReview } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { StarRating } from '@/components/ui/star-rating';
import { useToast } from '@/components/ui/toast';
import { useLocale } from '@/i18n';
import { Star, Loader2, CheckCircle2 } from 'lucide-react';

export default function AccountReviewsPage() {
  const { user } = useAuth();
  const { t } = useLocale();
  const { toast } = useToast();

  const [products, setProducts] = React.useState<{ id: string; name: string }[]>([]);
  const [productId, setProductId] = React.useState('');
  const [rating, setRating] = React.useState(0);
  const [title, setTitle] = React.useState('');
  const [body, setBody] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  React.useEffect(() => {
    getAllProducts()
      .then((list) => setProducts(list.map((p) => ({ id: p.id, name: p.name }))))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !productId || rating === 0) return;
    setSubmitting(true);
    try {
      await addReview({
        productId,
        userId: user.uid,
        userName: user.displayName ?? 'Anonymous',
        userAvatar: user.photoURL ?? undefined,
        rating,
        title,
        body,
        verified: false,
      });
      setSubmitted(true);
      setProductId('');
      setRating(0);
      setTitle('');
      setBody('');
      toast({ title: t.product.review_submitted, type: 'success' });
    } catch (err: any) {
      toast({ title: 'Failed to submit review', message: err?.message || String(err), type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AccountLayout>
      <div className="max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Star className="h-6 w-6 text-accent" />
          <h1 className="text-2xl font-bold">{t.account.my_reviews}</h1>
        </div>

        {submitted && (
          <div className="flex items-center gap-3 p-4 mb-6 rounded-xl border border-green-500/30 bg-green-500/10 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
            <span className="text-sm font-medium">{t.product.review_submitted}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 p-6 border border-border rounded-xl bg-card">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.product.product_label}</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-secondary border border-border text-sm outline-none focus:ring-2 focus:ring-accent/50"
            >
              <option value="">{t.product.select_product}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium block">{t.product.your_rating}</label>
            <StarRating rating={rating} size="lg" interactive onRate={setRating} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t.product.review_title}</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.product.review_title} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t.product.your_review}</label>
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} placeholder={t.product.review_placeholder} />
          </div>

          <Button type="submit" disabled={submitting || !productId || rating === 0} className="gap-2">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" />}
            {t.product.submit_review}
          </Button>
        </form>
      </div>
    </AccountLayout>
  );
}
