'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, Trash2, Tag, Truck, ArrowRight, BookmarkPlus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SmartImage } from '@/components/ui/smart-image';
import { useCart } from '@/contexts/cart-context';
import { useLocale } from '@/i18n';
import { formatPrice, productHref } from '@/lib/utils';

export default function CartPage() {
  const { t } = useLocale();
  const {
    items, savedItems, coupon, loading,
    removeItem, updateQuantity, applyCoupon, removeCoupon, clearCart, saveForLater, moveToCart,
    subtotal, discount, total, itemCount,
  } = useCart();
  const [couponCode, setCouponCode] = React.useState('');
  const [couponMsg, setCouponMsg] = React.useState<{ text: string; success: boolean } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = React.useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    const { success, message } = await applyCoupon(couponCode.trim());
    setCouponMsg({ text: message, success });
    setApplyingCoupon(false);
    if (success) setCouponCode('');
  };

  if (items.length === 0 && savedItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <div className="max-w-md mx-auto">
          <div className="text-8xl mb-6">🛒</div>
          <h1 className="text-3xl font-bold mb-3">{t.cart.empty}</h1>
          <p className="text-muted-foreground mb-8">
            {t.cart.empty_desc}
          </p>
          <Button size="lg" asChild className="rounded-full px-8">
            <Link href="/products">{t.cart.browse_products}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-8">{t.cart.title}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.productId}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                transition={{ duration: 0.25 }}
                className="flex gap-4 p-4 rounded-xl border border-border bg-card"
              >
                {/* Image */}
                <Link href={productHref(item.product)} className="relative h-24 w-24 shrink-0 rounded-lg bg-secondary/30 overflow-hidden">
                  {item.product.images?.[0]?.url ? (
                    <SmartImage
                      src={item.product.images[0].url}
                      alt={item.product.name}
                      fill
                      className="object-contain p-2"
                      sizes="96px"
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-3xl">🛋️</div>
                  )}
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link href={productHref(item.product)} className="font-semibold text-sm hover:text-accent transition-colors line-clamp-2">
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.product.brand}</p>
                  {item.product.stockStatus === 'low_stock' && (
                    <Badge variant="warning" className="mt-1 text-[10px]">{t.product.low_stock} – {item.product.stock}</Badge>
                  )}
                  <div className="flex items-center justify-between mt-3 gap-3 flex-wrap">
                    {/* Quantity */}
                    <div className="flex items-center border border-border rounded-lg overflow-hidden">
                      <button
                        className="h-8 w-8 flex items-center justify-center hover:bg-secondary transition-colors"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="h-8 min-w-[2rem] flex items-center justify-center text-sm font-medium border-x border-border px-2">
                        {item.quantity}
                      </span>
                      <button
                        className="h-8 w-8 flex items-center justify-center hover:bg-secondary transition-colors"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-accent">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                      <button
                        onClick={() => saveForLater(item.productId)}
                        className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" /> {t.cart.save_for_later}
                      </button>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-red-400 hover:text-red-500 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Saved for Later */}
          {savedItems.length > 0 && (
            <div className="mt-8">
              <h2 className="font-semibold text-lg mb-4">{t.cart.save_for_later}</h2>
              <div className="space-y-3">
                {savedItems.map((item) => (
                  <div key={item.productId} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-secondary/20">
                    <div className="relative h-16 w-16 shrink-0 rounded-lg bg-secondary/50 overflow-hidden">
                      {item.product.images?.[0]?.url ? (
                        <SmartImage src={item.product.images[0].url} alt={item.product.name} fill className="object-contain p-1" sizes="64px" />
                      ) : (
                        <div className="h-full flex items-center justify-center text-2xl">🛋️</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                      <p className="text-accent font-bold text-sm mt-0.5">{formatPrice(item.product.price)}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => moveToCart(item.productId)} className="gap-1.5">
                      <RefreshCw className="h-3.5 w-3.5" /> {t.cart.move_to_cart}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="p-5 rounded-xl border border-border bg-card">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Tag className="h-4 w-4" /> {t.cart.coupon_code}
            </h3>
            {coupon ? (
              <div className="flex items-center justify-between bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                <div>
                  <p className="text-sm font-semibold text-green-600">{coupon.code}</p>
                  <p className="text-xs text-muted-foreground">
                    {coupon.discountType === 'percentage' ? `${coupon.discountValue}% off` : `${formatPrice(coupon.discountValue)} off`}
                  </p>
                </div>
                <button onClick={removeCoupon} className="text-red-400 hover:text-red-500 text-xs hover:underline">
                  {t.cart.remove}
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder={t.cart.coupon_placeholder}
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                  className="flex-1"
                />
                <Button onClick={handleApplyCoupon} disabled={applyingCoupon || !couponCode.trim()} variant="outline">
                  {applyingCoupon ? '…' : t.cart.apply_coupon}
                </Button>
              </div>
            )}
            {couponMsg && (
              <p className={`text-xs mt-2 ${couponMsg.success ? 'text-green-600' : 'text-red-500'}`}>
                {couponMsg.text}
              </p>
            )}
          </div>

          {/* Summary */}
          <div className="p-5 rounded-xl border border-border bg-card">
            <h3 className="font-semibold mb-4">{t.cart.summary}</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.cart.subtotal} ({itemCount} {t.account.items})</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{t.cart.discount}</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5" /> {t.cart.shipping}
                </span>
                <span className="text-muted-foreground text-xs">{t.cart.shipping_calculated}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between font-bold text-base">
                <span>{t.cart.total}</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
            <Button size="lg" className="w-full mt-5 gap-2 rounded-xl" asChild>
              <Link href="/checkout">
                {t.cart.checkout} <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="ghost" size="sm" className="w-full mt-2 text-muted-foreground text-xs" asChild>
              <Link href="/products">{t.cart.continue_shopping}</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
