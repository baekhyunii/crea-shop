"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale } from "@/i18n";
import { useCategories } from "@/contexts/categories-context";

const curatedFallbackCategories = [
  {
    id: "all-decor",
    name: "Objet de décoration",
    href: "/products",
    image: "https://images.unsplash.com/photo-1581783898377-1c85bf937427?w=300&auto=format&fit=crop",
    icon: "🏺",
  },
  {
    id: "wall-decor",
    name: "Décoration murale",
    href: "/products",
    image: "https://images.unsplash.com/photo-1513519245088-0292950a5063?w=300&auto=format&fit=crop",
    icon: "🖼️",
  },
  {
    id: "mirrors",
    name: "Miroir",
    href: "/products",
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?w=300&auto=format&fit=crop",
    icon: "🪞",
  },
  {
    id: "storage",
    name: "Rangement, déco",
    href: "/products",
    image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=300&auto=format&fit=crop",
    icon: "🧺",
  },
  {
    id: "cushions",
    name: "Coussin, housse de coussin",
    href: "/products",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=300&auto=format&fit=crop",
    icon: "🛋️",
  },
  {
    id: "lighting",
    name: "Luminaires",
    href: "/products",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300&auto=format&fit=crop",
    icon: "💡",
  },
];

export function CategoriesSection() {
  const { t } = useLocale();
  const { categories: allCats, loading } = useCategories();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const firestoreParents = allCats.filter((c) => !c.isSubcategory);
  const displayItems =
    firestoreParents.length > 0
      ? firestoreParents.map((cat) => ({
          id: cat.id,
          name: cat.name,
          href: `/products/${cat.id}`,
          image: cat.image || "",
          icon: "🏺",
        }))
      : curatedFallbackCategories;

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollProgress(0);
    } else {
      setScrollProgress(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
    }
  };

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction === "left" ? -320 : 320, behavior: "smooth" });
  };

  return (
    <section className="pt-6 pb-8 bg-background">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
          <Link href="/" className="underline hover:text-foreground transition-colors">
            {t.nav.home}
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">{t.home.deco_title}</span>
        </nav>

        {/* Big La Redoute-style Page Heading */}
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              {t.home.deco_title}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {t.home.deco_subtitle}
            </p>
          </div>
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-accent transition-colors shrink-0"
          >
            {t.home.view_all} →
          </Link>
        </div>

        {/* Horizontal Category Pill Cards */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex items-stretch gap-3 overflow-x-auto scrollbar-hide pb-4"
        >
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="min-w-[210px] h-[74px] rounded-xl border border-border bg-card p-2.5 flex items-center gap-3 animate-pulse shrink-0"
                >
                  <div className="w-13 h-13 rounded-lg bg-secondary shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 bg-secondary rounded w-24" />
                    <div className="h-3 bg-secondary rounded w-16" />
                  </div>
                </div>
              ))
            : displayItems.map((cat) => (
                <Link
                  key={cat.id}
                  href={cat.href}
                  className="group min-w-[205px] max-w-[240px] rounded-xl border border-border bg-card p-2.5 flex items-center gap-3 hover:border-foreground/40 hover:shadow-sm transition-all shrink-0"
                >
                  <div className="w-13 h-13 rounded-lg overflow-hidden bg-secondary flex items-center justify-center shrink-0">
                    {cat.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          (e.currentTarget.nextElementSibling as HTMLElement)?.classList.remove("hidden");
                        }}
                      />
                    ) : null}
                    <span className={`text-2xl ${cat.image ? "hidden" : ""}`}>{cat.icon}</span>
                  </div>
                  <span className="text-[13px] font-semibold leading-snug text-foreground line-clamp-2 group-hover:text-accent transition-colors">
                    {cat.name}
                  </span>
                </Link>
              ))}
        </div>

        {/* Subtle progress track + circular prev/next arrows (La Redoute style) */}
        <div className="flex items-center justify-between gap-4 pt-1 border-t border-border relative">
          <div
            className="h-[2px] bg-foreground transition-all duration-200 absolute top-[-1px] start-0"
            style={{ width: `${Math.max(28, 28 + scrollProgress * 72)}%`, maxWidth: "42%" }}
          />
          <div className="ms-auto flex items-center gap-2 pt-3">
            <button
              onClick={() => scrollByAmount("left")}
              aria-label={t.common.previous}
              className="w-9 h-9 rounded-full bg-muted/80 hover:bg-muted text-foreground/70 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </button>
            <button
              onClick={() => scrollByAmount("right")}
              aria-label={t.common.next}
              className="w-9 h-9 rounded-full bg-primary text-primary-foreground hover:opacity-90 flex items-center justify-center transition-opacity cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
