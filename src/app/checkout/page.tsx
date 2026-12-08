'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Check, ShoppingBag, Truck, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/contexts/cart-context';
import { useAuth } from '@/contexts/auth-context';
import { useLocale } from '@/i18n';
import { createOrder, getUserProfile, getDeliveryPrices, getWhatsAppNumber, normalizeWhatsAppNumber } from '@/lib/firestore';
import { formatPrice } from '@/lib/utils';
import { ALGERIAN_WILAYAS, COUNTRY } from '@/lib/algeria';
import type { Order } from '@/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, subtotal, discount, clearCart } = useCart();
  const { t } = useLocale();

  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [orderId, setOrderId] = React.useState<string | null>(null);
  const [deliveryMethod, setDeliveryMethod] = React.useState<'domicil' | 'bureau'>('domicil');
  const [deliveryPrices, setDeliveryPrices] = React.useState<Record<string, { domicilPrice: number; bureauPrice: number; domicilDays: number; bureauDays: number }>>({});
  const [whatsappNumber, setWhatsappNumber] = React.useState('+213');

  const [formData, setFormData] = React.useState({
    name: '',
    phone: '',
    address: '',
    state: '',
  });

  React.useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.displayName ?? '',
      }));
      getUserProfile(user.uid).then((p) => {
        if (p?.addresses?.[0]) {
          const addr = p.addresses[0];
          setFormData(prev => ({
            ...prev,
            address: addr.addressLine1,
            state: addr.state,
            phone: addr.phone || prev.phone,
          }));
        }
      }).catch(() => {});
    }
  }, [user]);

  React.useEffect(() => {
    getDeliveryPrices().then((all) => {
      const map: Record<string, any> = {};
      all.forEach((p) => {
        map[p.wilaya] = p;
      });
      setDeliveryPrices(map);
    }).catch(() => {});
    getWhatsAppNumber().then(setWhatsappNumber).catch(() => {});
  }, []);

  const currentDeliveryPrices = formData.state
    ? (deliveryPrices[formData.state] ?? { domicilPrice: 800, domicilDays: 3, bureauPrice: 500, bureauDays: 2 })
    : { domicilPrice: 0, domicilDays: 0, bureauPrice: 0, bureauDays: 0 };
  const realShippingCost = currentDeliveryPrices[deliveryMethod === 'domicil' ? 'domicilPrice' : 'bureauPrice'];

  React.useEffect(() => {
    if (items.length === 0 && !success) {
      router.replace('/cart');
    }
  }, [items.length, success, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const realTotal = Math.max(0, subtotal - discount) + realShippingCost;

  const buildOrderData = (): Omit<Order, 'id' | 'createdAt' | 'updatedAt'> => ({
    userId: user?.uid ?? 'guest',
    items: items.map(i => ({
      productId: i.productId,
      productName: i.product.name,
      productImage: i.product.images?.[0]?.url,
      quantity: i.quantity,
      price: i.product.price,
    })),
    status: 'processing',
    deliveryMethod: deliveryMethod === 'domicil' ? 'standard' : 'overnight',
    paymentStatus: 'pending',
    subtotal,
    shippingCost: realShippingCost,
    discount,
    total: realTotal,
    shippingAddress: {
      fullName: formData.name,
      addressLine1: formData.address,
      city: '',
      state: formData.state,
      postalCode: '',
      country: COUNTRY,
      phone: formData.phone || '',
    },
    paymentMethod: 'WhatsApp',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);

    try {
      const id = await createOrder(buildOrderData());
      await clearCart();
      setOrderId(id);

      const itemList = items.map(i =>
        `- ${i.product.name}\n  Quantity: ${i.quantity} x ${formatPrice(i.product.price)} = ${formatPrice(i.product.price * i.quantity)}`
      ).join('\n');

      const deliveryLabel = deliveryMethod === 'domicil' ? t.checkout.home_delivery : t.checkout.bureau_pickup;

      const message = `*🛒 New Order #${id.slice(-8).toUpperCase()}*\n\n` +
        `*━━━ Customer Info ━━━*\n` +
        `*Name:* ${formData.name}\n` +
        `*Phone:* ${formData.phone}\n\n` +
        `*━━━ Delivery Address ━━━*\n` +
        `${formData.address}, ${formData.state}\n\n` +
        `*━━━ Delivery Method ━━━*\n` +
        `${deliveryLabel}\n` +
        `*Shipping Cost:* ${formatPrice(realShippingCost)}\n\n` +
        `*━━━ Order Items ━━━*\n${itemList}\n\n` +
        `*━━━ Payment Summary ━━━*\n` +
        `*Subtotal:* ${formatPrice(subtotal)}\n` +
        `${discount > 0 ? `*Discount:* -${formatPrice(discount)}\n` : ''}` +
        `*Shipping:* ${realShippingCost === 0 ? 'Free' : formatPrice(realShippingCost)}\n` +
        `*Total:* ${formatPrice(realTotal)}\n\n` +
        `*Payment Method:* WhatsApp\n\n` +
        `Thank you! We will confirm your order shortly. 🙏`;

      const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(whatsappNumber)}?text=${encodeURIComponent(message)}`;
      window.location.href = whatsappUrl;
      setSuccess(true);
    } catch (err) {
      console.error(err);
      alert(t.checkout.failed_create_order);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container mx-auto px-4 py-32 text-center max-w-2xl">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 20 }}
          className="flex justify-center mb-6"
        >
          <div className="h-24 w-24 rounded-full bg-green-500/10 border-2 border-green-500 flex items-center justify-center text-green-500">
            <Check className="h-12 w-12" />
          </div>
        </motion.div>
        <h1 className="text-4xl font-bold mb-4">{t.checkout.order_confirmed}</h1>
        <p className="text-muted-foreground text-lg mb-8">
          {t.checkout.confirmation_msg} <strong className="text-foreground">#{orderId?.slice(0, 8).toUpperCase()}</strong>
        </p>
        <div className="flex justify-center gap-4">
          <Button asChild size="lg" className="rounded-full px-8">
            <Link href="/products">{t.checkout.continue_shopping}</Link>
          </Button>
          {user && (
            <Button asChild variant="outline" size="lg" className="rounded-full px-8">
              <Link href="/account/orders">{t.checkout.view_orders}</Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-8">{t.checkout.title}</h1>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-10">
           
          {/* Shipping Info */}
          <section>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Truck className="h-5 w-5 text-accent" /> {t.checkout.shipping}
            </h2>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.checkout.first_name} &amp; {t.checkout.last_name}</label>
                <Input name="name" required value={formData.name} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.checkout.phone}</label>
                <Input name="phone" type="tel" required value={formData.phone} onChange={handleChange} placeholder="+213 XXX XX XX XX" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.checkout.address}</label>
                <Input name="address" required value={formData.address} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t.checkout.state}</label>
                <select name="state" required value={formData.state} onChange={handleChange} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent">
                  <option value="">{t.checkout.select_wilaya}</option>
                  {ALGERIAN_WILAYAS.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
            </div>

            {/* Delivery Method */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold mb-3">{t.checkout.delivery_method}</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('domicil')}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${
                    deliveryMethod === 'domicil'
                      ? 'border-accent bg-accent/5'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Truck className={`h-4 w-4 ${deliveryMethod === 'domicil' ? 'text-accent' : 'text-muted-foreground'}`} />
                    <div>
                      <p className="text-sm font-medium">{t.checkout.home_delivery}</p>
                      {formData.state && (
                        <p className="text-xs text-muted-foreground">
                          {currentDeliveryPrices.domicilPrice} DA ({currentDeliveryPrices.domicilDays} days)
                        </p>
                      )}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('bureau')}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${
                    deliveryMethod === 'bureau'
                      ? 'border-accent bg-accent/5'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ShoppingBag className={`h-4 w-4 ${deliveryMethod === 'bureau' ? 'text-accent' : 'text-muted-foreground'}`} />
                    <div>
                      <p className="text-sm font-medium">{t.checkout.bureau_pickup}</p>
                      {formData.state && (
                        <p className="text-xs text-muted-foreground">
                          {currentDeliveryPrices.bureauPrice} DA ({currentDeliveryPrices.bureauDays} days)
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* Payment via WhatsApp */}
          <section>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-green-500" /> {t.checkout.whatsapp_payment}
            </h2>
            <div className="p-6 rounded-xl border-2 border-green-500/30 bg-green-500/5">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-green-500/10 border border-green-500 flex items-center justify-center shrink-0">
                  <MessageCircle className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-base">{t.checkout.order_via_whatsapp}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    After placing your order, you will be redirected to WhatsApp with a complete order summary. 
                    Our team will confirm your order and provide payment instructions.
                  </p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> {t.checkout.cash_on_delivery}</span>
                    <span className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> {t.checkout.bank_transfer}</span>
                    <span className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> {t.checkout.cib_edahabia}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 p-6 rounded-2xl border border-border bg-card">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" /> {t.checkout.order_summary}
            </h3>
            
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
              {items.map(item => (
                <div key={item.productId} className="flex gap-3">
                  <div className="h-16 w-16 bg-secondary rounded-lg shrink-0 overflow-hidden relative">
                    {item.product.images?.[0]?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.product.images[0].url} alt={item.product.name} className="object-contain h-full w-full p-1" />
                    ) : (
                      <div className="h-full flex items-center justify-center text-xl">🖥️</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t.product.quantity}: {item.quantity}</p>
                    <p className="text-sm font-bold text-accent mt-1">{formatPrice(item.product.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm border-t border-border pt-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.cart.subtotal}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{t.cart.discount}</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.cart.shipping}</span>
                <span>{realShippingCost > 0 ? formatPrice(realShippingCost) : t.cart.free}</span>
              </div>
              <div className="border-t border-border pt-3 mt-3 flex justify-between font-bold text-lg">
                <span>{t.cart.total}</span>
                <span>{formatPrice(realTotal)}</span>
              </div>
            </div>

            <Button 
              type="submit" 
              size="lg" 
              className="w-full mt-6 rounded-xl gap-2 h-14 text-base bg-green-600 hover:bg-green-700"
              disabled={loading}
            >
              {loading ? (
                <span className="h-5 w-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <MessageCircle className="h-5 w-5" />
              )}
              {loading ? t.checkout.processing : t.checkout.place_order}
            </Button>
            
            <p className="text-xs text-muted-foreground text-center mt-4 flex items-center justify-center gap-1.5">
              <Check className="h-3.5 w-3.5" /> {t.checkout.secure}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
