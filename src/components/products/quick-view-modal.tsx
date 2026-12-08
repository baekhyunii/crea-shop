'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, ExternalLink } from 'lucide-react';
import { StarRating } from '@/components/ui/star-rating';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SmartImage } from '@/components/ui/smart-image';
import { useCart } from '@/contexts/cart-context';
import { useLocale } from '@/i18n';
import { formatPrice, productHref } from '@/lib/utils';
import type { Product } from '@/types';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  const { addItem } = useCart();
  const { t } = useLocale();
  const [qty, setQty] = React.useState(1);
  const [adding, setAdding] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setQty(1);
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      await addItem(product, qty);
      onClose();
    } finally {
      setAdding(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && product && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-card border border-border rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 h-8 w-8 flex items-center justify-center rounded-full bg-background border border-border hover:bg-secondary transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6">
              {/* Image */}
              <div className="relative h-64 sm:h-80 bg-secondary/30 rounded-xl overflow-hidden">
                {product.images?.[0]?.url ? (
                  <SmartImage
                    src={product.images[0].url}
                    alt={product.images[0].alt ?? product.name}
                    fill
                    className="object-contain p-4"
                    sizes="400px"
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-6xl">🛋️</div>
                )}
                {(product.discount ?? 0) > 0 ? (
                  <div className="absolute top-3 left-3">
                    <Badge variant="destructive">-{product.discount}%</Badge>
                  </div>
                ) : null}
              </div>

              {/* Info */}
              <div className="flex flex-col gap-3">
                <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                  {product.brand}
                </p>
                <h2 className="font-bold text-lg leading-tight">{product.name}</h2>
                <StarRating rating={product.rating} reviewCount={product.reviewCount} size="sm" />

                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-accent">
                    {formatPrice(product.price)}
                  </span>
                  {(product.originalPrice ?? 0) > 0 && (product.originalPrice ?? 0) > product.price && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(product.originalPrice!)}
                    </span>
                  )}
                </div>

                <Badge
                  variant={
                    product.stockStatus === 'in_stock'
                      ? 'success'
                      : product.stockStatus === 'low_stock'
                      ? 'warning'
                      : 'destructive'
                  }
                  className="w-fit"
                >
                  {product.stockStatus === 'in_stock'
                    ? t.product.in_stock
                    : product.stockStatus === 'low_stock'
                    ? t.product.low_stock
                    : t.product.out_of_stock}
                </Badge>

                <p className="text-sm text-muted-foreground line-clamp-3">
                  {product.shortDescription}
                </p>

                {/* Quantity */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">{t.product.quantity}:</span>
                  <div className="flex items-center border border-border rounded-lg overflow-hidden">
                    <button
                      className="h-9 w-9 flex items-center justify-center hover:bg-secondary transition-colors"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <span className="h-9 w-10 flex items-center justify-center text-sm font-medium border-x border-border">
                      {qty}
                    </span>
                    <button
                      className="h-9 w-9 flex items-center justify-center hover:bg-secondary transition-colors"
                      onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <Button
                  onClick={handleAddToCart}
                  disabled={adding || product.stockStatus === 'out_of_stock'}
                  className="gap-2 w-full"
                >
                  {adding ? (
                    <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ShoppingCart className="h-4 w-4" />
                  )}
                  {adding ? t.product.adding : t.product.add_to_cart}
                </Button>

                <Link
                  href={productHref(product)}
                  onClick={onClose}
                  className="text-center text-sm text-accent hover:underline flex items-center justify-center gap-1"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View Full Details
                </Link>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
