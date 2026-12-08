import { doc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';

const categories = [
  {
    id: 'cat_objets_deco',
    name: 'Objet de décoration',
    description: 'Vases en céramique, bougeoirs, sculptures et accessoires déco.',
    image: 'https://images.unsplash.com/photo-1581783898377-1c85bf937427?w=400&auto=format&fit=crop',
    productCount: 0,
    isSubcategory: false,
  },
  {
    id: 'cat_deco_murale',
    name: 'Décoration murale',
    description: 'Tableaux, affiches encadrées et décorations murales design.',
    image: 'https://images.unsplash.com/photo-1513519245088-0292950a5063?w=400&auto=format&fit=crop',
    productCount: 0,
    isSubcategory: false,
  },
  {
    id: 'cat_miroirs',
    name: 'Miroir',
    description: 'Miroirs ronds, arqués, en rotin ou laiton pour agrandir votre espace.',
    image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=400&auto=format&fit=crop',
    productCount: 0,
    isSubcategory: false,
  },
  {
    id: 'cat_rangement',
    name: 'Rangement, déco',
    description: 'Paniers tressés, boîtes de rangement et corbeilles naturelles.',
    image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&auto=format&fit=crop',
    productCount: 0,
    isSubcategory: false,
  },
  {
    id: 'cat_coussins',
    name: 'Coussin, housse de coussin',
    description: 'Coussins en lin lavé, velours et textiles chaleureux.',
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400&auto=format&fit=crop',
    productCount: 0,
    isSubcategory: false,
  },
];

const subcategories = [
  {
    id: 'sub_vases',
    name: 'Vases & Soliflores',
    description: 'Vases en grès, céramique et verre soufflé',
    productCount: 0,
    parentId: 'cat_objets_deco',
    isSubcategory: true,
  },
  {
    id: 'sub_bougies',
    name: 'Bougies & Photophores',
    description: 'Bougies parfumées et photophores artisanaux',
    productCount: 0,
    parentId: 'cat_objets_deco',
    isSubcategory: true,
  },
];

const brands = [
  {
    id: 'brand_crea_maison',
    name: 'Créa Maison',
    slug: 'crea-maison',
    description: 'Collection intemporelle de décoration intérieure en matières naturelles.',
    logo: '',
    productCount: 0,
  },
  {
    id: 'brand_atelier_nord',
    name: 'Atelier Nord',
    slug: 'atelier-nord',
    description: 'Design épuré et lignes douces d’inspiration scandinave.',
    logo: '',
    productCount: 0,
  },
  {
    id: 'brand_terra_studio',
    name: 'Terra Studio',
    slug: 'terra-studio',
    description: 'Céramiques artisanales et objets décoratifs en grès.',
    logo: '',
    productCount: 0,
  },
];

const products = [
  {
    id: 'prod_vase_ceramique',
    name: 'Vase en céramique striée Terracotta',
    description: 'Vase sculptural en céramique mate aux lignes contemporaines, idéal pour accueillir fleurs séchées ou bouquets frais sur une console ou une table basse.',
    shortDescription: 'Vase décoratif en céramique finition mate.',
    price: 4200,
    originalPrice: 5200,
    discount: 19,
    currency: 'DZD',
    categoryId: 'cat_objets_deco',
    category: 'Objet de décoration',
    subcategoryId: 'sub_vases',
    subcategory: 'Vases & Soliflores',
    brandId: 'brand_terra_studio',
    brand: 'Terra Studio',
    images: [{ url: 'https://images.unsplash.com/photo-1581783898377-1c85bf937427?q=80&w=1000&auto=format&fit=crop', alt: 'Vase en céramique' }],
    stock: 18,
    stockStatus: 'in_stock',
    sku: 'DEC-VAS-01',
    rating: 4.9,
    reviewCount: 42,
    isFeatured: true,
    isNew: true,
    isBestSeller: true,
    features: ['Céramique artisanale', 'Hauteur 26 cm', 'Finition mate texturée'],
    specifications: [
      {
        group: 'Dimensions & Matières',
        items: [
          { label: 'Matière', value: 'Céramique / Grès' },
          { label: 'Hauteur', value: '26 cm' },
        ],
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'prod_miroir_arque',
    name: 'Miroir mural arqué cadre bois naturel',
    description: 'Grand miroir mural de forme arquée avec encadrement en bois clair. Apporte lumière et profondeur à votre entrée, salon ou chambre.',
    shortDescription: 'Miroir mural design avec cadre bois chaleureux.',
    price: 12500,
    originalPrice: 14900,
    discount: 16,
    currency: 'DZD',
    categoryId: 'cat_miroirs',
    category: 'Miroir',
    brandId: 'brand_crea_maison',
    brand: 'Créa Maison',
    images: [{ url: 'https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=1000&auto=format&fit=crop', alt: 'Miroir mural arqué' }],
    stock: 9,
    stockStatus: 'in_stock',
    sku: 'DEC-MIR-02',
    rating: 4.8,
    reviewCount: 31,
    isFeatured: true,
    isNew: true,
    isBestSeller: false,
    features: ['Verre haute clarté', 'Fixation murale incluse', 'Cadre bois massif'],
    specifications: [
      {
        group: 'Caractéristiques',
        items: [
          { label: 'Dimensions', value: '60 x 90 cm' },
          { label: 'Cadre', value: 'Chêne clair' },
        ],
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

export const seededCategoryIds = ['cat_objets_deco', 'cat_deco_murale', 'cat_miroirs', 'cat_rangement', 'cat_coussins', 'sub_vases', 'sub_bougies'];
export const seededBrandIds = ['brand_crea_maison', 'brand_atelier_nord', 'brand_terra_studio'];
export const seededProductIds = ['prod_vase_ceramique', 'prod_miroir_arque'];

export async function seedFirestore() {
  try {
    const batch = writeBatch(db);

    for (const c of categories) {
      batch.set(doc(db, 'categories', c.id), c);
    }
    for (const s of subcategories) {
      batch.set(doc(db, 'categories', s.id), s);
    }
    for (const b of brands) {
      batch.set(doc(db, 'brands', b.id), b);
    }
    for (const p of products) {
      batch.set(doc(db, 'products', p.id), p);
    }

    await batch.commit();
    return true;
  } catch (err) {
    console.error('Seed error:', err);
    throw err;
  }
}
