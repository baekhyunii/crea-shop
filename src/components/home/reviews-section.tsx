"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useLocale } from "@/i18n";
import { getTestimonials } from "@/lib/firestore";
import type { Testimonial } from "@/types";

const fallbackReviews: Testimonial[] = [
  {
    id: "fb1",
    name: "Yasmine B.",
    role: "Architecte d'intérieur",
    avatar: "🏡",
    rating: 5,
    title: "Des pièces raffinées et chaleureuses",
    body: "J'ai commandé plusieurs vases en céramique et un grand miroir arqué pour le salon d'un client. Les finitions sont impeccables et le rendu est digne d'un magazine de décoration.",
    product: "Miroir Arqué & Vases Céramique",
    date: "Il y a 2 semaines",
  },
  {
    id: "fb2",
    name: "Karim M.",
    role: "Client vérifié",
    avatar: "🛋️",
    rating: 5,
    title: "Qualité textile exceptionnelle",
    body: "Les coussins en lin lavé et les paniers de rangement tressés ont complètement transformé l'ambiance de notre séjour. Livraison soignée et rapide.",
    product: "Housses de coussin en lin & Paniers",
    date: "Il y a 1 mois",
  },
  {
    id: "fb3",
    name: "Nadia L.",
    role: "Décoratrice",
    avatar: "🕯️",
    rating: 5,
    title: "Luminaires élégants, lumière douce",
    body: "La suspension en rotin naturel apporte une touche méditerranéenne superbe à notre salle à manger. Emballage très protecteur.",
    product: "Suspension Rotin Tressé",
    date: "Il y a 3 semaines",
  },
];

export function ReviewsSection() {
  const { t } = useLocale();
  const [reviews, setReviews] = useState<Testimonial[]>(fallbackReviews);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    getTestimonials()
      .then((list) => {
        if (list.length > 0) setReviews(list);
      })
      .catch(() => {});
  }, []);

  const prev = () => setCurrent((c) => (c - 1 + reviews.length) % reviews.length);
  const next = () => setCurrent((c) => (c + 1) % reviews.length);

  const review = reviews[current];

  return (
    <section className="py-16 bg-secondary/45 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-accent font-semibold text-xs uppercase tracking-widest mb-2">
            {t.home.review_count_text}
          </p>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{t.home.reviews}</h2>
          <div className="flex items-center justify-center gap-1 mt-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="h-4 w-4 text-amber-400 fill-amber-400" />
            ))}
          </div>
        </div>

        <div className="relative max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="bg-card border border-border rounded-3xl p-8 sm:p-10 text-center shadow-premium"
            >
              <Quote className="h-8 w-8 text-accent/30 mx-auto mb-4" />
              <div className="flex justify-center mb-3">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= review.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              <h3 className="text-lg font-bold mb-3">&ldquo;{review.title}&rdquo;</h3>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-7">
                {review.body}
              </p>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <div className="w-11 h-11 rounded-full bg-secondary flex items-center justify-center text-xl">
                  {review.avatar || "🏡"}
                </div>
                <div className="text-start">
                  <p className="font-semibold text-sm">{review.name}</p>
                  <p className="text-xs text-muted-foreground">{review.role}</p>
                </div>
                <div className="hidden sm:block w-px h-7 bg-border mx-1" />
                <div className="text-start">
                  <p className="text-xs text-accent font-medium">{review.product}</p>
                  <p className="text-xs text-muted-foreground">{review.date}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-center gap-4 mt-7">
            <button
              onClick={prev}
              aria-label={t.common.previous}
              className="w-9 h-9 rounded-full border border-border bg-card hover:bg-muted flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </button>
            <div className="flex gap-2">
              {reviews.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === current ? "w-7 bg-foreground" : "w-2 bg-foreground/25"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={next}
              aria-label={t.common.next}
              className="w-9 h-9 rounded-full border border-border bg-card hover:bg-muted flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
