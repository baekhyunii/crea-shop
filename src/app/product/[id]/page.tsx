'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ShoppingCart,
  Heart,
  Share2,
  Minus,
  Plus,
  Star,
  Copy,
  Check,
  ZoomIn,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { SmartImage } from '@/components/ui/smart-image';
import { ProductCard } from '@/components/products/product-card';
import { ProductDetailSkeleton } from '@/components/ui/skeleton';
import { useProduct } from '@/hooks/useProduct';
import { useCart } from '@/contexts/cart-context';
import { useWishlist } from '@/contexts/wishlist-context';
import { useAuth } from '@/contexts/auth-context';
import { useLocale } from '@/i18n';
import { getRelatedProducts, getProductReviews, addReview, addToRecentlyViewed } from '@/lib/firestore';
import { cn, formatPrice } from '@/lib/utils';
import type { Product, Review } from '@/types';

function ImageGallery({ product }: { product: Product }) {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [zoomOpen, setZoomOpen] = React.useState(false);

  const images = product.images?.length ? product.images : [{ url: '', alt: product.name }];

  return (
    <>
      <div className="space-y-4">
        {/* Main Image */}
        <div
          className="relative h-[420px] bg-secondary/20 rounded-2xl overflow-hidden cursor-zoom-in group border border-border"
          onClick={() => setZoomOpen(true)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIdx}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
            >
              {images[activeIdx]?.url ? (
                <SmartImage
                  src={images[activeIdx].url}
                  alt={images[activeIdx].alt ?? product.name}
                  fill
                  className="object-contain p-6"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="h-full flex items-center justify-center text-8xl text-muted-foreground">
                  🛋️
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="absolute bottom-3 right-3 bg-black/50 text-white text-xs rounded-full px-2 py-1">
            {activeIdx + 1} / {images.length}
          </div>
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-black/50 text-white rounded-full p-1.5">
              <ZoomIn className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveIdx(i)}
                className={cn(
                  'relative h-20 w-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all',
                  i === activeIdx ? 'border-accent' : 'border-border hover:border-accent/50'
                )}
              >
                {img.url ? (
                  <SmartImage src={img.url} alt={img.alt ?? ''} fill className="object-contain p-2" sizes="80px" />
                ) : (
                  <div className="h-full flex items-center justify-center text-2xl">🛋️</div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Zoom Modal */}
      <AnimatePresence>
        {zoomOpen && images[activeIdx]?.url && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
              onClick={() => setZoomOpen(false)}
            >
              <button
                className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
                onClick={() => setZoomOpen(false)}
              >
                <X className="h-8 w-8" />
              </button>
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="relative w-[80vw] h-[80vh]"
                onClick={(e) => e.stopPropagation()}
              >
                <SmartImage
                  src={images[activeIdx].url}
                  alt={images[activeIdx].alt ?? product.name}
                  fill
                  className="object-contain"
                  sizes="80vw"
                />
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function ReviewsTab({ productId, reviews, onRefresh }: { productId: string; reviews: Review[]; onRefresh: () => void }) {
  const { user } = useAuth();
  const { t } = useLocale();
  const [rating, setRating] = React.useState(0);
  const [title, setTitle] = React.useState('');
  const [body, setBody] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const starCounts = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    count: reviews.filter((r) => r.rating === s).length,
    pct: reviews.length ? (reviews.filter((r) => r.rating === s).length / reviews.length) * 100 : 0,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || rating === 0) return;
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
        verified: true,
      });
      setSubmitted(true);
      setRating(0);
      setTitle('');
      setBody('');
      onRefresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {reviews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center justify-center p-6 bg-secondary/30 rounded-2xl text-center">
            <span className="text-6xl font-bold">{avgRating.toFixed(1)}</span>
            <StarRating rating={avgRating} size="lg" className="mt-2" />
            <p className="text-muted-foreground text-sm mt-1">{reviews.length} reviews</p>
          </div>
          <div className="md:col-span-2 space-y-2">
            {starCounts.map(({ star, count, pct }) => (
              <div key={star} className="flex items-center gap-3">
                <span className="text-sm w-3">{star}</span>
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-5">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Review list */}
      <div className="space-y-6">
        {reviews.map((review) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 border border-border rounded-xl"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm">{review.userName}</p>
                  {review.verified && (
                    <Badge variant="success" className="text-[10px]">{t.product.verified_purchase}</Badge>
                  )}
                </div>
                <StarRating rating={review.rating} size="sm" className="mt-1" />
              </div>
              <p className="text-xs text-muted-foreground">
                {new Date(review.createdAt).toLocaleDateString()}
              </p>
            </div>
            {review.title && <p className="font-semibold mb-1">{review.title}</p>}
            <p className="text-sm text-muted-foreground">{review.body}</p>
          </motion.div>
        ))}
        {reviews.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            {t.product.no_reviews}
          </p>
        )}
      </div>

      {/* Add Review Form */}
      {user && !submitted && (
        <div className="p-6 border border-border rounded-xl">
          <h3 className="font-semibold mb-4">{t.product.write_review}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">{t.product.your_rating}</label>
              <StarRating rating={rating} size="lg" interactive onRate={setRating} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">{t.product.description}</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder="Summarize your review"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">{t.product.your_review}</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                placeholder={t.product.review_placeholder}
                required
              />
            </div>
            <Button type="submit" disabled={submitting || rating === 0}>
              {submitting ? t.common.loading : t.product.submit_review}
            </Button>
          </form>
        </div>
      )}
      {submitted && (
        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-green-600 text-sm flex items-center gap-2">
          <Check className="h-4 w-4" /> {t.product.review_submitted}
        </div>
      )}
      {!user && (
        <p className="text-center text-muted-foreground">
          <Link href="/account/login" className="text-accent hover:underline">{t.nav.login}</Link> to write a review.
        </p>
      )}
    </div>
  );
}

function ProductDetailClient({ id }: { id: string }) {
  const { t } = useLocale();
  const { product, loading, error } = useProduct(id);
  const { addItem } = useCart();
  const { toggle, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const [qty, setQty] = React.useState(1);
  const [addingToCart, setAddingToCart] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'description' | 'specs' | 'reviews'>('description');
  const [copied, setCopied] = React.useState(false);
  const [relatedProducts, setRelatedProducts] = React.useState<Product[]>([]);
  const [reviews, setReviews] = React.useState<Review[]>([]);

  const refreshReviews = React.useCallback(() => {
    if (!product) return;
    getProductReviews(product.id).then(setReviews).catch(() => {});
  }, [product?.id]);

  React.useEffect(() => {
    if (!product) return;
    if (user) addToRecentlyViewed(user.uid, product.id).catch(() => {});
    getRelatedProducts(product.categoryId, product.id, 4).then(setRelatedProducts).catch(() => {});
    refreshReviews();
  }, [product?.id, refreshReviews]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAddingToCart(true);
    try {
      await addItem(product, qty);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <ProductDetailSkeleton />;
  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">{t.product.not_found}</h1>
        <p className="text-muted-foreground mb-6">The product you&apos;re looking for doesn&apos;t exist.</p>
        <Button asChild><Link href="/products">{t.cart.browse_products}</Link></Button>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8 flex-wrap">
        <Link href="/" className="hover:text-foreground transition-colors">{t.nav.home}</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/products" className="hover:text-foreground transition-colors">{t.nav.products}</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/products/${product.categoryId}`} className="hover:text-foreground transition-colors">
          {product.category}
        </Link>
        {product.subcategoryId && (
          <>
            <ChevronRight className="h-4 w-4" />
            <Link href={`/products/${product.categoryId}/${product.subcategoryId}`} className="hover:text-foreground transition-colors">
              {product.subcategory}
            </Link>
          </>
        )}
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium line-clamp-1">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16"
      >
        {/* Gallery */}
        <ImageGallery product={product} />

        {/* Info */}
        <div className="space-y-5">
          <Link href={`/brands/${product.brandId}`} className="text-sm font-semibold text-accent uppercase tracking-widest hover:underline">
            {product.brand}
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight leading-tight">{product.name}</h1>

          <div className="flex items-center gap-3">
            <StarRating rating={product.rating} reviewCount={product.reviewCount} size="md" />
            <button
              onClick={() => setActiveTab('reviews')}
              className="text-sm text-accent hover:underline"
            >
              {t.product.reviews}
            </button>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-4xl font-extrabold text-accent">
              {formatPrice(product.price)}
            </span>
            {(product.originalPrice ?? 0) > 0 && (product.originalPrice ?? 0) > product.price && (
              <span className="text-lg text-muted-foreground line-through">
                {formatPrice(product.originalPrice!)}
              </span>
            )}
            {(product.discount ?? 0) > 0 ? (
              <Badge variant="destructive" className="text-sm">Save {product.discount}%</Badge>
            ) : null}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2">
            <Badge
              variant={
                product.stockStatus === 'in_stock' ? 'success'
                  : product.stockStatus === 'low_stock' ? 'warning'
                  : 'destructive'
              }
            >
              {product.stockStatus === 'in_stock' ? t.product.in_stock
                : product.stockStatus === 'low_stock' ? `${t.product.low_stock} – ${product.stock}`
                : t.product.out_of_stock}
            </Badge>
            {product.sku && (
              <span className="text-xs text-muted-foreground">{t.product.sku}: {product.sku}</span>
            )}
          </div>

          <p className="text-muted-foreground text-sm leading-relaxed">{product.shortDescription}</p>

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">{t.product.quantity}:</span>
            <div className="flex items-center border border-border rounded-xl overflow-hidden">
              <button
                className="h-11 w-11 flex items-center justify-center hover:bg-secondary transition-colors disabled:opacity-40"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="h-11 min-w-[3rem] flex items-center justify-center text-base font-semibold border-x border-border px-2">
                {qty}
              </span>
              <button
                className="h-11 w-11 flex items-center justify-center hover:bg-secondary transition-colors disabled:opacity-40"
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                disabled={qty >= product.stock}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* CTAs */}
          <div className="space-y-3">
            <Button
              size="lg"
              className="w-full h-14 text-base gap-2 rounded-xl"
              onClick={handleAddToCart}
              disabled={addingToCart || product.stockStatus === 'out_of_stock'}
            >
              {addingToCart ? (
                <span className="h-5 w-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <ShoppingCart className="h-5 w-5" />
              )}
              {addingToCart ? t.product.adding : t.product.add_to_cart}
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full h-12 gap-2 rounded-xl"
              onClick={() => toggle(product.id)}
            >
              <Heart className={cn('h-5 w-5', inWishlist && 'fill-red-500 text-red-500')} />
              {inWishlist ? t.product.saved_wishlist : t.product.add_to_wishlist}
            </Button>
          </div>

          {/* Share */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">{t.product.share}:</span>
            <button
              onClick={handleCopyLink}
              className="h-9 w-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition-colors"
              title="Copy link"
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(product.name)}&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 w-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition-colors"
              title="Share on X"
            >
              <Share2 className="h-4 w-4" />
            </a>
          </div>
        </div>
      </motion.div>

      {/* Tabs Section */}
      <div className="mb-16">
        <div className="flex gap-1 border-b border-border mb-8">
          {(['description', 'specs', 'reviews'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-6 py-3 text-sm font-semibold capitalize transition-colors relative',
                activeTab === tab ? 'text-accent' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab === 'specs' ? t.product.specifications : tab === 'reviews' ? `${t.product.reviews} (${reviews.length})` : t.product.description}
              {activeTab === tab && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full"
                />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'description' && (
              <div className="prose prose-invert max-w-none text-foreground">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{product.description}</p>
                {product.features?.length > 0 && (
                  <>
                    <h3 className="font-semibold text-lg mt-6 mb-3">{t.product.key_features}</h3>
                    <ul className="space-y-2">
                      {product.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-muted-foreground text-sm">
                          <Check className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
            {activeTab === 'specs' && (
              <div className="space-y-6">
                {product.specifications?.length > 0 ? (
                  product.specifications.map((group) => (
                    <div key={group.group}>
                      <h3 className="font-semibold mb-3 text-lg">{group.group}</h3>
                      <div className="rounded-xl border border-border overflow-hidden">
                        <table className="w-full text-sm">
                          <tbody>
                            {group.items.map((item, i) => (
                              <tr key={i} className={i % 2 === 0 ? 'bg-secondary/30' : ''}>
                                <td className="px-4 py-3 font-medium text-muted-foreground w-1/3">{item.label}</td>
                                <td className="px-4 py-3">{item.value}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">Specifications not available for this product.</p>
                )}
              </div>
            )}
            {activeTab === 'reviews' && (
              <ReviewsTab productId={product.id} reviews={reviews} onRefresh={refreshReviews} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-6">{t.product.related_products}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = React.useState('');
  React.useEffect(() => {
    params.then(({ id }) => setId(id));
  }, [params]);
  if (!id) return <ProductDetailSkeleton />;
  return <ProductDetailClient id={id} />;
}
