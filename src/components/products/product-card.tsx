'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye, GitCompareArrows } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { Button } from '@/components/ui/button';
import { SmartImage } from '@/components/ui/smart-image';
import { cn, formatPrice, productHref } from '@/lib/utils';
import { useCart } from '@/contexts/cart-context';
import { useWishlist } from '@/contexts/wishlist-context';
import { useLocale } from '@/i18n';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  onCompare?: (product: Product) => void;
  className?: string;
}

export function ProductCard({ product, onQuickView, onCompare, className }: ProductCardProps) {
  const { addItem } = useCart();
  const { toggle, isInWishlist } = useWishlist();
  const { t } = useLocale();
  const [isHovered, setIsHovered] = React.useState(false);
  const [addingToCart, setAddingToCart] = React.useState(false);
  const inWishlist = isInWishlist(product.id);

  const primaryImage = product.images?.[0]?.url;
  const hoverImage = product.images?.[1]?.url ?? primaryImage;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAddingToCart(true);
    try {
      await addItem(product, 1);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggle(product.id);
  };

  const stockVariant =
    product.stockStatus === 'in_stock'
      ? 'success'
      : product.stockStatus === 'low_stock'
      ? 'warning'
      : 'destructive';

  const stockLabel =
    product.stockStatus === 'in_stock'
      ? t.product.in_stock
      : product.stockStatus === 'low_stock'
      ? t.product.low_stock
      : t.product.out_of_stock;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={cn('group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        href={productHref(product)}
        className="flex flex-col h-full rounded-2xl border border-border bg-card overflow-hidden hover:shadow-premium transition-all duration-300"
      >
        {/* Warm Editorial Image Container */}
        <div className="relative h-64 bg-secondary overflow-hidden">
          {primaryImage ? (
            <SmartImage
              src={isHovered && hoverImage ? hoverImage : primaryImage}
              alt={product.images?.[0]?.alt ?? product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="h-full flex items-center justify-center text-5xl text-muted-foreground">
              🛋️
            </div>
          )}

          {/* Top-left badges */}
          <div className="absolute top-3 start-3 flex flex-col gap-1.5 z-10">
            {(product.discount ?? 0) > 0 ? (
              <Badge variant="destructive">-{product.discount}%</Badge>
            ) : null}
            {product.isNew && <Badge variant="new">{t.product.new_arrival}</Badge>}
            {product.isBestSeller && <Badge variant="warning">{t.product.best_seller}</Badge>}
          </div>

          {/* Top-right stock */}
          <div className="absolute top-3 end-3 z-10">
            <Badge variant={stockVariant}>{stockLabel}</Badge>
          </div>

          {/* Action buttons */}
          <div className="absolute end-3 bottom-3 flex gap-1.5 z-10">
            <button
              onClick={handleWishlist}
              aria-label="Add to wishlist"
              className={cn(
                'h-9 w-9 rounded-full bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center shadow-xs hover:scale-105 transition-all cursor-pointer',
                inWishlist && 'border-accent/40'
              )}
            >
              <Heart
                className={cn(
                  'h-4 w-4 transition-colors',
                  inWishlist ? 'fill-accent text-accent' : 'text-foreground/75'
                )}
              />
            </button>
            {onQuickView && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onQuickView(product);
                }}
                aria-label="Quick view"
                className="h-9 w-9 rounded-full bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center shadow-xs hover:scale-105 transition-all cursor-pointer"
              >
                <Eye className="h-4 w-4 text-foreground/75" />
              </button>
            )}
            {onCompare && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onCompare(product);
                }}
                aria-label="Compare product"
                className="h-9 w-9 rounded-full bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center shadow-xs hover:scale-105 transition-all cursor-pointer"
              >
                <GitCompareArrows className="h-4 w-4 text-foreground/75" />
              </button>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 flex-1 flex flex-col">
          <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider mb-1">
            {product.brand}
          </p>
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 mb-2 text-foreground group-hover:text-accent transition-colors">
            {product.name}
          </h3>
          <StarRating
            rating={product.rating}
            reviewCount={product.reviewCount}
            size="sm"
            className="mb-3"
          />
          <div className="mt-auto flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="font-bold text-base text-foreground">
                {formatPrice(product.price)}
              </span>
              {(product.originalPrice ?? 0) > 0 && (product.originalPrice ?? 0) > product.price && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(product.originalPrice!)}
                </span>
              )}
            </div>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={addingToCart || product.stockStatus === 'out_of_stock'}
              className="shrink-0 text-xs gap-1.5 rounded-full px-3.5"
              aria-label="Add to cart"
            >
              {addingToCart ? (
                <span className="inline-block h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <ShoppingBag className="h-3.5 w-3.5" />
              )}
              {addingToCart ? t.product.adding : t.product.add_to_cart}
            </Button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
