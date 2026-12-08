import { Hero } from "@/components/home/hero";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedProducts } from "@/components/home/featured-products";
import { SpecialOffers } from "@/components/home/special-offers";
import { BrandsSection } from "@/components/home/brands-section";
import { ReviewsSection } from "@/components/home/reviews-section";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CREA SHOP | Décoration d'intérieur & Objets déco",
  description:
    "Découvrez nos objets de décoration, miroirs, coussins, luminaires et décoration murale pour sublimer chaque pièce de votre intérieur.",
  keywords: "décoration, décoration d'intérieur, objet déco, miroir, coussin, luminaire, décoration murale, Crea Shop",
  openGraph: {
    title: "CREA SHOP | Décoration d'intérieur & Objets déco",
    description: "Objets de décoration, miroirs, textiles, luminaires et idées déco pour votre maison.",
    type: "website",
    siteName: "CREA SHOP",
  },
};

export default function Home() {
  return (
    <div className="flex flex-col">
      <CategoriesSection />
      <Hero />
      <FeaturedProducts />
      <SpecialOffers />
      <BrandsSection />
      <ReviewsSection />
    </div>
  );
}
