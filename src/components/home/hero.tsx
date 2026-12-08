"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useLocale } from "@/i18n";

const slideImages = [
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1513519245088-0292950a5063?q=80&w=1400&auto=format&fit=crop",
];

export function Hero() {
  const { t } = useLocale();
  const [current, setCurrent] = useState(0);

  const slides = useMemo(
    () =>
      t.home.hero_slides.map((s, idx) => ({
        id: idx,
        badge: s.badge,
        title: s.title.replace(/\n/g, " "),
        subtitle: s.subtitle,
        primary: s.primary,
        secondary: s.secondary,
        image: slideImages[idx % slideImages.length],
      })),
    [t]
  );

  useEffect(() => {
    const id = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length);
    }, 6500);
    return () => clearInterval(id);
  }, [slides.length]);

  const slide = slides[current] || slides[0];

  return (
    <section className="py-4 bg-background">
      <div className="container mx-auto px-4">
        <div className="relative rounded-3xl overflow-hidden bg-secondary border border-border">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px] md:min-h-[430px]">
            {/* Left Editorial Content */}
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35 }}
                >
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-accent/12 text-accent mb-4">
                    {slide.badge}
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-[1.12] mb-4">
                    {slide.title}
                  </h2>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-7 max-w-lg">
                    {slide.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      size="lg"
                      className="rounded-full px-7 h-11 font-semibold bg-primary text-primary-foreground hover:opacity-90"
                      asChild
                    >
                      <Link href={slide.primary.href}>
                        {slide.primary.label}
                        <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" />
                      </Link>
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="rounded-full px-7 h-11 font-semibold bg-card hover:bg-muted"
                      asChild
                    >
                      <Link href={slide.secondary.href}>{slide.secondary.label}</Link>
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Controls */}
              <div className="flex items-center gap-3 mt-8">
                <button
                  onClick={() => setCurrent((c) => (c - 1 + slides.length) % slides.length)}
                  aria-label={t.common.previous}
                  className="w-8 h-8 rounded-full border border-border bg-card hover:bg-muted flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                </button>
                <div className="flex items-center gap-1.5">
                  {slides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrent(i)}
                      aria-label={`Slide ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        i === current ? "w-7 bg-foreground" : "w-2 bg-foreground/25"
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setCurrent((c) => (c + 1) % slides.length)}
                  aria-label={t.common.next}
                  className="w-8 h-8 rounded-full border border-border bg-card hover:bg-muted flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </div>

            {/* Right Editorial Interior Photo */}
            <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full bg-muted overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.title}
                  initial={{ opacity: 0.4, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.4 }}
                  transition={{ duration: 0.55 }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
