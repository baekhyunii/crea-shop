"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { getDiscountedProducts } from "@/lib/firestore";
import { useCart } from "@/contexts/cart-context";
import type { Product } from "@/types";
import { ArrowRight, Clock, ShoppingBag } from "lucide-react";
import { useLocale } from "@/i18n";
import { formatPrice, productHref } from "@/lib/utils";

function CountdownTimer({ endDate }: { endDate: Date }) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, endDate.getTime() - Date.now());
      setTimeLeft({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [endDate]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="inline-flex items-center gap-1.5 text-xs font-mono bg-card border border-border px-3 py-1.5 rounded-full">
      <Clock className="h-3.5 w-3.5 text-accent" />
      <span className="font-semibold">
        {pad(timeLeft.h)}:{pad(timeLeft.m)}:{pad(timeLeft.s)}
      </span>
    </div>
  );
}

export function SpecialOffers() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { t } = useLocale();
  const [saleEnd] = useState(() => new Date(Date.now() + 24 * 60 * 60 * 1000));

  useEffect(() => {
    getDiscountedProducts(6)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  if (!loading && products.length === 0) return null;

  return (
    <section className="py-14 bg-secondary/45 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-baseline gap-4 flex-wrap">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              {t.home.special_offers}
            </h2>
            <Link
              href="/promotions"
              className="inline-flex items-center gap-1 text-sm font-semibold text-foreground hover:text-accent transition-colors"
            >
              <span>{t.home.view_all}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>
          <CountdownTimer endDate={saleEnd} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-border bg-card p-4 flex gap-4">
                  <div className="w-24 h-24 rounded-xl animate-shimmer shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 rounded animate-shimmer w-1/2" />
                    <div className="h-4 rounded animate-shimmer" />
                    <div className="h-6 rounded animate-shimmer w-1/3" />
                  </div>
                </div>
              ))
            : products.map((p, i) => {
                const discount =
                  p.discount ||
                  Math.round((1 - p.price / (p.originalPrice || p.price)) * 100);
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="group flex gap-4 p-4 rounded-2xl border border-border bg-card hover:shadow-premium transition-all"
                  >
                    <Link href={productHref(p)} className="shrink-0">
                      <div className="relative w-24 h-24 rounded-xl bg-secondary overflow-hidden">
                        {p.images?.[0]?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.images[0].url}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl">
                            🏺
                          </div>
                        )}
                        {discount > 0 && (
                          <span className="absolute top-1.5 start-1.5 bg-accent text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            -{discount}%
                          </span>
                        )}
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-0.5">
                          {p.brand}
                        </p>
                        <Link href={productHref(p)}>
                          <h3 className="text-sm font-semibold line-clamp-2 hover:text-accent transition-colors">
                            {p.name}
                          </h3>
                        </Link>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-bold text-base">{formatPrice(p.price)}</span>
                          {p.originalPrice && p.originalPrice > p.price && (
                            <span className="text-xs text-muted-foreground line-through">
                              {formatPrice(p.originalPrice)}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => addItem(p)}
                          aria-label={t.product.add_to_cart}
                          className="p-2 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
        </div>
      </div>
    </section>
  );
}
