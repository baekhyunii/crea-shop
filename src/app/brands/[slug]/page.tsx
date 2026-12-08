import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { getBrandBySlug } from '@/lib/firestore';
import { ProductGrid } from '@/components/products/product-grid';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) return { title: 'Brand Not Found | CREA SHOP' };
  return {
    title: `${brand.name} Products | CREA SHOP`,
    description: brand.description,
  };
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) notFound();

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Brand Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-12 p-8 rounded-2xl border border-border bg-card">
        {brand.logo ? (
          <div className="relative h-24 w-24 shrink-0">
            <Image src={brand.logo} alt={brand.name} fill className="object-contain" sizes="96px" />
          </div>
        ) : (
          <div className="h-24 w-24 shrink-0 rounded-xl bg-secondary flex items-center justify-center text-4xl font-bold text-muted-foreground">
            {brand.name.charAt(0)}
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold tracking-tight">{brand.name}</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">{brand.description}</p>
          {brand.websiteUrl && (
            <Link
              href={brand.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline mt-3"
            >
              <ExternalLink className="h-4 w-4" />
              Visit {brand.name}&apos;s Website
            </Link>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className="text-3xl font-bold">{brand.productCount}</p>
          <p className="text-sm text-muted-foreground">Products</p>
        </div>
      </div>

      <ProductGrid initialFilters={{ brands: [brand.id] }} title={`${brand.name} Products`} />
    </div>
  );
}
