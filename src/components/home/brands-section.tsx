"use client";

import Link from "next/link";
import { useLocale } from "@/i18n";
import { getBrands } from "@/lib/firestore";
import React from "react";
import { ArrowRight } from "lucide-react";

export function BrandsSection() {
  const { t } = useLocale();
  const [brands, setBrands] = React.useState<{ name: string; slug: string; logo: string }[]>([]);

  React.useEffect(() => {
    getBrands()
      .then((b) => {
        setBrands(b.map((brand) => ({ name: brand.name, slug: brand.slug, logo: brand.logo })));
      })
      .catch(() => {});
  }, []);

  if (brands.length === 0) return null;

  const doubled = [...brands, ...brands];

  return (
    <section className="py-14 bg-background overflow-hidden">
      <div className="container mx-auto px-4 mb-7">
        <div className="flex items-baseline gap-4">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            {t.home.brands}
          </h2>
          <Link
            href="/brands"
            className="inline-flex items-center gap-1 text-sm font-semibold text-foreground hover:text-accent transition-colors"
          >
            <span>{t.home.view_all}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </div>

      {/* Smooth marquee */}
      <div className="relative">
        <div className="flex animate-marquee whitespace-nowrap" style={{ width: "max-content" }}>
          {doubled.map((brand, i) => (
            <Link
              key={i}
              href={`/brands/${brand.slug}`}
              className="flex items-center gap-3 mx-3 px-6 py-4 rounded-2xl border border-border bg-card hover:border-foreground/30 hover:shadow-sm transition-all shrink-0 group"
            >
              {brand.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="h-8 w-8 object-contain group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span className="text-xl">🏷️</span>
              )}
              <span className="font-semibold text-sm whitespace-nowrap">{brand.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
