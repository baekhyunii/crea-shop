"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { getFeaturedProducts } from "@/lib/firestore";
import { useCart } from "@/contexts/cart-context";
import { useWishlist } from "@/contexts/wishlist-context";
import { useLocale } from "@/i18n";
import type { Product } from "@/types";
import { ShoppingBag, Heart, Star, ArrowRight } from "lucide-react";
import { formatPrice, productHref, cn } from "@/lib/utils";

function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl bg-card overflow-hidden">
      <div className="aspect-[4/4.2] rounded-2xl animate-shimmer" />
      <div className="pt-3.5 space-y-2.5">
        <div className="h-3 rounded animate-shimmer w-1/3" />
        <div className="h-4 rounded animate-shimmer w-3/4" />
        <div className="h-5 rounded animate-shimmer w-1/3" />
      </div>
    </div>
  );
}

function FeaturedProductCard({ product, index }: { product: Product; index: number }) {
  const { addItem } = useCart();
  const { toggle, isInWishlist } = useWishlist();
  const { t } = useLocale();
  const [adding, setAdding] = useState(false);
  const inWishlist = isInWishlist(product.id);
  const primaryImage = product.images?.find((i) => i.isPrimary) || product.images?.[0];
  const discountPct =
    product.discount ||
    (product.originalPrice && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    await addItem(product, 1);
    setTimeout(() => setAdding(false), 900);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggle(product.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group flex flex-col"
    >
      <Link
        href={productHref(product)}
        className="block relative aspect-[4/4.2] rounded-2xl bg-secondary overflow-hidden"
      >
        {primaryImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={primaryImage.url}
            alt={primaryImage.alt || product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-5xl">
            🛋️
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="bg-accent text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
              -{discountPct}%
            </span>
          )}
          {product.isNew && (
            <span className="bg-zinc-900 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
              {t.product.new_arrival}
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          aria-label={t.product.add_to_wishlist}
          className="absolute top-3 end-3 w-9 h-9 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center shadow-xs hover:scale-105 transition-all cursor-pointer"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-colors",
              inWishlist ? "fill-accent text-accent" : "text-foreground/75"
            )}
          />
        </button>

        {product.stockStatus === "out_of_stock" && (
          <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-card border border-border text-muted-foreground">
              {t.product.out_of_stock}
            </span>
          </div>
        )}
      </Link>

      <div className="pt-3 flex-1 flex flex-col">
        <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider mb-0.5">
          {product.brand}
        </p>
        <Link href={productHref(product)}>
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 hover:text-accent transition-colors mb-1.5">
            {product.name}
          </h3>
        </Link>

        {product.rating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
            <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({product.reviewCount || 0})</span>
          </div>
        )}

        <div className="mt-auto pt-1 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-base font-bold text-foreground">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={adding || product.stockStatus === "out_of_stock"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-all disabled:opacity-50 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{adding ? t.home.added : t.home.add}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLocale();

  useEffect(() => {
    getFeaturedProducts(8)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-14 bg-background">
      <div className="container mx-auto px-4">
        <div className="flex items-baseline gap-4 mb-7">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            {t.home.featured}
          </h2>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-foreground hover:text-accent transition-colors"
          >
            <span>{t.home.view_all}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
          ) : products.length === 0 ? (
            <div className="col-span-full text-center py-14 rounded-2xl bg-secondary/50 border border-border text-muted-foreground">
              <p className="text-4xl mb-3">🏺</p>
              <p className="text-sm font-medium">{t.home.no_featured}</p>
            </div>
          ) : (
            products.map((p, i) => <FeaturedProductCard key={p.id} product={p} index={i} />)
          )}
        </div>
      </div>
    </section>
  );
}
