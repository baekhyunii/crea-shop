import type { Metadata } from 'next';
import { CategoryContent } from './category-content';

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  return { title: `${slug.replace(/-/g, ' ')} | CREA SHOP` };
}

export default function CategoryPage({ params }: Props) {
  return <CategoryContent params={params} />;
}
