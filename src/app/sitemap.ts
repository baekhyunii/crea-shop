import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { productHref } from "@/lib/utils";

const BASE_URL = "https://www.creashop.com";

export default async function sitemap() {
  const staticRoutes = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/products`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/brands`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/promotions`, lastModified: new Date(), changeFrequency: "daily", priority: 0.6 },
    { url: `${BASE_URL}/cart`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${BASE_URL}/account/login`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.2 },
    { url: `${BASE_URL}/account/register`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.2 },
    { url: `${BASE_URL}/search`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    const productsSnap = await getDocs(
      query(collection(db, "products"), orderBy("createdAt", "desc"), limit(1000))
    );
    const productRoutes = productsSnap.docs.map((doc) => {
      const data = doc.data();
      return {
        url: `${BASE_URL}${productHref({ id: doc.id })}`,
        lastModified: data.updatedAt?.toDate?.() || new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      };
    });

    const categoriesSnap = await getDocs(collection(db, "categories"));
    const categoryRoutes = categoriesSnap.docs.map((doc) => {
      const data = doc.data();
      return {
        url: `${BASE_URL}/products/${doc.id}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      };
    });

    return [...staticRoutes, ...productRoutes, ...categoryRoutes];
  } catch {
    return staticRoutes;
  }
}
