import type { Metadata } from 'next';
import { getBrands } from '@/lib/firestore';
import { BrandsClientPage } from './brands-client';

export const metadata: Metadata = {
  title: 'Brands | CREA SHOP',
  description: 'Explore our curated home decoration brands and interior design studios.',
};

export default async function BrandsPage() {
  const brands = await getBrands();
  return <BrandsClientPage brands={brands} />;
}
