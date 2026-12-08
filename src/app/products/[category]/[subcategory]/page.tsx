import type { Metadata } from 'next';
import { SubcategoryContent } from './subcategory-content';

interface Props {
  params: Promise<{ category: string; subcategory: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subcategory: slug } = await params;
  return { title: `${slug.replace(/-/g, ' ')} | CREA SHOP` };
}

export default function SubcategoryPage({ params }: Props) {
  return <SubcategoryContent params={params} />;
}
