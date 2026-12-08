import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  DocumentSnapshot,
  QueryConstraint,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  Timestamp,
  getCountFromServer,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  Product,
  Category,
  Brand,
  Order,
  Review,
  UserProfile,
  ProductFilters,
  SortOption,
  Coupon,
  RepairRequest,
  RepairStatus,
  RepairTimelineEntry,
  Notification,
  NotificationType,
  Address,
  DeliveryPrice,
  SiteSettings,
  Testimonial,
} from "@/types";
import { ALGERIAN_WILAYAS } from "@/lib/algeria";

// ============================
// Helpers
// ============================

function toDate(val: any): Date {
  if (!val) return new Date();
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  const d = new Date(val);
  if (isNaN(d.getTime())) return new Date();
  return d;
}

function mapProduct(id: string, data: any): Product {
  return {
    id,
    name: data.name ?? '',
    shortDescription: data.shortDescription ?? '',
    description: data.description ?? '',
    features: data.features ?? [],
    brand: data.brand ?? '',
    brandId: data.brandId ?? '',
    category: data.category ?? '',
    categoryId: data.categoryId ?? '',
    subcategory: data.subcategory ?? '',
    subcategoryId: data.subcategoryId ?? '',
    images: data.images ?? [],
    specifications: data.specifications ?? [],
    price: data.price ?? 0,
    originalPrice: data.originalPrice ?? 0,
    discount: data.discount ?? 0,
    currency: data.currency ?? 'DZD',
    stock: data.stock ?? 0,
    stockStatus: data.stockStatus ?? 'in_stock',
    rating: data.rating ?? 0,
    reviewCount: data.reviewCount ?? 0,
    salesCount: data.salesCount ?? 0,
    isFeatured: data.isFeatured ?? false,
    isNew: data.isNew ?? false,
    isBestSeller: data.isBestSeller ?? false,
    tags: data.tags ?? [],
    sku: data.sku ?? '',
    weight: data.weight,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  } as Product;
}

function mapOrder(id: string, data: any): Order {
  return {
    ...data,
    id,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  } as Order;
}

function mapReview(id: string, data: any): Review {
  return {
    ...data,
    id,
    createdAt: toDate(data.createdAt),
  } as Review;
}

function mapRepairRequest(id: string, data: any): RepairRequest {
  return {
    ...data,
    id,
    timeline: (data.timeline || []).map((t: any) => ({
      ...t,
      timestamp: toDate(t.timestamp),
    })),
    estimatedCompletionDate: data.estimatedCompletionDate
      ? toDate(data.estimatedCompletionDate)
      : undefined,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  } as RepairRequest;
}

function mapNotification(id: string, data: any): Notification {
  return {
    ...data,
    id,
    createdAt: toDate(data.createdAt),
  } as Notification;
}

// ============================
// Products
// ============================

export async function getProducts(
  filters: ProductFilters = {},
  sort: SortOption = "newest",
  pageSize: number = 20,
  lastDoc?: DocumentSnapshot
): Promise<{ products: Product[]; lastDoc: DocumentSnapshot | null }> {
  const constraints: QueryConstraint[] = [];

  const sortMap: Record<SortOption, [string, "asc" | "desc"]> = {
    newest: ["createdAt", "desc"],
    popular: ["rating", "desc"],
    best_selling: ["salesCount", "desc"],
    price_asc: ["price", "asc"],
    price_desc: ["price", "desc"],
    rating_desc: ["rating", "desc"],
  };
  const [sortField, sortDir] = sortMap[sort];
  constraints.push(orderBy(sortField, sortDir));
  
  // Fetch a larger chunk when client-side filters are active so we have enough after filtering
  const hasAnyFilters = 
    (filters.categories?.length ?? 0) > 0 ||
    (filters.subcategories?.length ?? 0) > 0 || 
    (filters.brands?.length ?? 0) > 0 ||
    filters.inStockOnly ||
    filters.minRating ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.discountOnly;
    
  constraints.push(limit(hasAnyFilters ? 200 : pageSize));

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const q = query(collection(db, "products"), ...constraints);
  const snap = await getDocs(q);
  const products = snap.docs.map((d) => mapProduct(d.id, d.data()));
  const newLastDoc = snap.docs[snap.docs.length - 1] ?? null;

  // Client-side filtering for all filter fields
  const filtered = products.filter((p) => {
    if (filters.minPrice !== undefined && p.price < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && p.price > filters.maxPrice) return false;
    
    if (filters.categories?.length && !filters.categories.includes(p.categoryId)) return false;
    if (filters.subcategories?.length && !filters.subcategories.includes(p.subcategoryId)) return false;
    if (filters.brands?.length && !filters.brands.includes(p.brandId)) return false;
    
    if (filters.inStockOnly && p.stockStatus === 'out_of_stock') return false;
    if (filters.minRating && p.rating < filters.minRating) return false;
    if (filters.isNew !== undefined && p.isNew !== filters.isNew) return false;
    if (filters.isFeatured !== undefined && p.isFeatured !== filters.isFeatured) return false;
    if (filters.isBestSeller !== undefined && p.isBestSeller !== filters.isBestSeller) return false;
    if (filters.discountOnly && (p.discount ?? 0) <= 0) return false;
    
    return true;
  });

  return { products: filtered.slice(0, pageSize), lastDoc: hasAnyFilters ? newLastDoc : null };
}

export async function getAllProducts(): Promise<Product[]> {
  const snap = await getDocs(collection(db, "products"));
  return snap.docs.map((d) => mapProduct(d.id, d.data()));
}

export async function getProductById(id: string): Promise<Product | null> {
  const ref = doc(db, "products", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return mapProduct(snap.id, snap.data());
}

export async function getFeaturedProducts(count: number = 8): Promise<Product[]> {
  const q = query(
    collection(db, "products"),
    where("isFeatured", "==", true)
  );
  const snap = await getDocs(q);
  const products = snap.docs.map((d) => mapProduct(d.id, d.data()));
  return products
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, count);
}

export async function getBestSellerProducts(count: number = 8): Promise<Product[]> {
  const q = query(
    collection(db, "products"),
    where("isBestSeller", "==", true)
  );
  const snap = await getDocs(q);
  const products = snap.docs.map((d) => mapProduct(d.id, d.data()));
  return products
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, count);
}

export async function getNewArrivalProducts(count: number = 8): Promise<Product[]> {
  const q = query(
    collection(db, "products"),
    where("isNew", "==", true)
  );
  const snap = await getDocs(q);
  const products = snap.docs.map((d) => mapProduct(d.id, d.data()));
  return products
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, count);
}

export async function getDiscountedProducts(count: number = 8): Promise<Product[]> {
  const snap = await getDocs(collection(db, "products"));
  return snap.docs
    .map((d) => mapProduct(d.id, d.data()))
    .filter((p) => (p.discount ?? 0) > 0)
    .sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0))
    .slice(0, count);
}

export async function getRelatedProducts(
  categoryId: string,
  excludeId: string,
  count: number = 6
): Promise<Product[]> {
  const q = query(
    collection(db, "products"),
    where("categoryId", "==", categoryId)
  );
  const snap = await getDocs(q);
  const products = snap.docs.map((d) => mapProduct(d.id, d.data()));
  return products
    .filter((p) => p.id !== excludeId)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, count);
}

export async function searchProducts(searchQuery: string, count: number = 10): Promise<Product[]> {
  // Firestore full-text search workaround: search by name prefix
  const q = query(
    collection(db, "products"),
    where("name", ">=", searchQuery),
    where("name", "<=", searchQuery + "\uf8ff"),
    limit(count)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapProduct(d.id, d.data()));
}

// ============================
// Categories
// ============================

export async function getCategories(): Promise<Category[]> {
  const snap = await getDocs(query(collection(db, "categories")));
  const cats = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category));
  return cats.sort((a, b) => (a.order || 0) - (b.order || 0));
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const snap = await getDoc(doc(db, "categories", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Category;
}

export async function getSubcategories(parentId: string): Promise<Category[]> {
  const q = query(
    collection(db, "categories"),
    where("parentId", "==", parentId),
    where("isSubcategory", "==", true)
  );
  const snap = await getDocs(q);
  const categories = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category));
  return categories.sort((a, b) => a.order - b.order);
}

export async function addCategory(
  data: Omit<Category, "id">
): Promise<string> {
  const ref = await addDoc(collection(db, "categories"), data);
  return ref.id;
}

export async function updateCategory(id: string, data: Partial<Category>): Promise<void> {
  await updateDoc(doc(db, "categories", id), data);
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, "categories", id));
}

export async function rebuildCategoryProductCounts(): Promise<void> {
  const [productsSnap, categoriesSnap] = await Promise.all([
    getDocs(collection(db, "products")),
    getDocs(collection(db, "categories")),
  ]);

  const counts: Record<string, number> = {};
  productsSnap.docs.forEach((d) => {
    const data = d.data();
    if (data.categoryId) counts[data.categoryId] = (counts[data.categoryId] || 0) + 1;
    if (data.subcategoryId && data.subcategoryId !== data.categoryId) counts[data.subcategoryId] = (counts[data.subcategoryId] || 0) + 1;
  });

  const batch = writeBatch(db);
  categoriesSnap.docs.forEach((d) => {
    batch.update(doc(db, "categories", d.id), { productCount: counts[d.id] || 0 });
  });
  await batch.commit();
}

// ============================
// Brands
// ============================

export async function getBrands(): Promise<Brand[]> {
  const snap = await getDocs(collection(db, "brands"));
  return snap.docs.map((d) => ({
    id: d.id,
    slug: d.data().slug ?? '',
    name: d.data().name ?? '',
    logo: d.data().logo ?? '',
    description: d.data().description ?? '',
    websiteUrl: d.data().websiteUrl ?? '',
    productCount: d.data().productCount ?? 0,
    featured: d.data().featured ?? false,
  }));
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  const q = query(collection(db, "brands"), where("slug", "==", slug), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as Brand;
}

export async function getFeaturedBrands(): Promise<Brand[]> {
  const q = query(collection(db, "brands"), where("featured", "==", true));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Brand));
}

export async function addBrand(data: Omit<Brand, "id">): Promise<string> {
  const ref = await addDoc(collection(db, "brands"), stripUndefined(data));
  return ref.id;
}

export async function updateBrand(id: string, data: Partial<Brand>): Promise<void> {
  await updateDoc(doc(db, "brands", id), stripUndefined(data));
}

export async function deleteBrand(id: string): Promise<void> {
  await deleteDoc(doc(db, "brands", id));
}

// ============================
// Reviews
// ============================

export async function getProductReviews(productId: string): Promise<Review[]> {
  const q = query(
    collection(db, "reviews"),
    where("productId", "==", productId)
  );
  const snap = await getDocs(q);
  const reviews = snap.docs.map((d) => mapReview(d.id, d.data()));
  return reviews.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function addReview(
  review: Omit<Review, "id" | "createdAt" | "helpful">
): Promise<string> {
  const ref = await addDoc(collection(db, "reviews"), {
    ...review,
    helpful: 0,
    createdAt: serverTimestamp(),
  });
  // Update product rating
  const reviews = await getProductReviews(review.productId);
  const avgRating =
    (reviews.reduce((sum, r) => sum + r.rating, 0) + review.rating) / (reviews.length + 1);
  await updateDoc(doc(db, "products", review.productId), {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: increment(1),
  });
  return ref.id;
}

export async function getAllReviews(): Promise<Review[]> {
  const q = query(collection(db, "reviews"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapReview(d.id, d.data()));
}

// ============================
// Orders
// ============================

function stripUndefined(obj: any): any {
  if (obj === null || obj === undefined) return null;
  if (typeof obj !== 'object' || obj instanceof Date) return obj;
  if (Array.isArray(obj)) return obj.map(stripUndefined);
  const result: any = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) result[k] = stripUndefined(v);
  }
  return result;
}

export async function createOrder(order: Omit<Order, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const ref = await addDoc(collection(db, "orders"), stripUndefined({
    ...order,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
  return ref.id;
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const q = query(
    collection(db, "orders"),
    where("userId", "==", userId)
  );
  const snap = await getDocs(q);
  const orders = snap.docs.map((d) => mapOrder(d.id, d.data()));
  return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const ref = doc(db, "orders", orderId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return mapOrder(snap.id, snap.data());
}

export async function updateOrderStatus(orderId: string, status: Order["status"]): Promise<void> {
  await updateDoc(doc(db, "orders", orderId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

// ============================
// User Profile
// ============================

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    ...data,
    uid,
    addresses: data.addresses || [],
    wishlist: data.wishlist || [],
    recentlyViewed: data.recentlyViewed || [],
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  } as UserProfile;
}

export async function createUserProfile(uid: string, data: Omit<UserProfile, "uid" | "createdAt" | "updatedAt">): Promise<void> {
  await setDoc(doc(db, "users", uid), {
    ...data,
    addresses: [],
    wishlist: [],
    recentlyViewed: [],
    admin: false,
    suspended: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function addToWishlist(uid: string, productId: string): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    wishlist: arrayUnion(productId),
  });
}

export async function removeFromWishlist(uid: string, productId: string): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    wishlist: arrayRemove(productId),
  });
}

export async function addToRecentlyViewed(uid: string, productId: string): Promise<void> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const current: string[] = snap.data().recentlyViewed || [];
  const updated = [productId, ...current.filter((id) => id !== productId)].slice(0, 10);
  await updateDoc(ref, { recentlyViewed: updated });
}

export async function addUserAddress(uid: string, address: Address): Promise<void> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const addresses: Address[] = snap.data().addresses || [];
  // If new address is default, unset others
  const updated = address.isDefault
    ? [...addresses.map((a) => ({ ...a, isDefault: false })), address]
    : [...addresses, address];
  await updateDoc(ref, { addresses: updated, updatedAt: serverTimestamp() });
}

export async function updateUserAddress(uid: string, addressId: string, data: Partial<Address>): Promise<void> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  let addresses: Address[] = snap.data().addresses || [];
  if (data.isDefault) {
    addresses = addresses.map((a) => ({ ...a, isDefault: false }));
  }
  addresses = addresses.map((a) => (a.id === addressId ? { ...a, ...data } : a));
  await updateDoc(ref, { addresses, updatedAt: serverTimestamp() });
}

export async function deleteUserAddress(uid: string, addressId: string): Promise<void> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const addresses: Address[] = (snap.data().addresses || []).filter(
    (a: Address) => a.id !== addressId
  );
  await updateDoc(ref, { addresses, updatedAt: serverTimestamp() });
}

// ============================
// Coupons
// ============================

export async function validateCoupon(code: string): Promise<Coupon | null> {
  const q = query(
    collection(db, "coupons"),
    where("code", "==", code.toUpperCase()),
    where("isActive", "==", true),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const data = snap.docs[0].data();
  const coupon = { id: snap.docs[0].id, ...data } as Coupon;
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return null;
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) return null;
  return coupon;
}

export async function useCoupon(couponId: string): Promise<void> {
  await updateDoc(doc(db, "coupons", couponId), {
    usageCount: increment(1),
  });
}

export async function getAllCoupons(): Promise<Coupon[]> {
  const snap = await getDocs(collection(db, "coupons"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Coupon));
}

export async function addCoupon(data: Omit<Coupon, "id">): Promise<string> {
  const ref = await addDoc(collection(db, "coupons"), {
    ...data,
    code: data.code.toUpperCase(),
    usageCount: 0,
  });
  return ref.id;
}

export async function updateCoupon(id: string, data: Partial<Coupon>): Promise<void> {
  await updateDoc(doc(db, "coupons", id), data);
}

export async function deleteCoupon(id: string): Promise<void> {
  await deleteDoc(doc(db, "coupons", id));
}

// ============================
// Repair Requests
// ============================

function generateRepairNumber(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `REP-${timestamp}${random}`;
}

export async function createRepairRequest(
  data: Omit<RepairRequest, "id" | "repairNumber" | "status" | "timeline" | "createdAt" | "updatedAt">
): Promise<string> {
  const repairNumber = generateRepairNumber();
  const initialTimeline: Omit<RepairTimelineEntry, "timestamp"> & { timestamp: any } = {
    status: "pending_review",
    note: "Repair request submitted by customer.",
    updatedBy: data.userId,
    timestamp: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, "repairRequests"), stripUndefined({
    ...data,
    repairNumber,
    status: "pending_review",
    timeline: [initialTimeline],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
  return ref.id;
}

export async function getUserRepairRequests(userId: string): Promise<RepairRequest[]> {
  const q = query(
    collection(db, "repairRequests"),
    where("userId", "==", userId)
  );
  const snap = await getDocs(q);
  const requests = snap.docs.map((d) => mapRepairRequest(d.id, d.data()));
  return requests.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function getRepairRequestById(id: string): Promise<RepairRequest | null> {
  const ref = doc(db, "repairRequests", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return mapRepairRequest(snap.id, snap.data());
}

export async function updateRepairStatus(
  id: string,
  status: RepairStatus,
  adminId: string,
  options?: {
    estimatedPrice?: number;
    finalPrice?: number;
    estimatedCompletionDate?: Date;
    repairNotes?: string;
    technicianComments?: string;
    timelineNote?: string;
  }
): Promise<void> {
  const timelineEntry = {
    status,
    note: options?.timelineNote || `Status updated to ${status}`,
    technicianNote: options?.technicianComments,
    updatedBy: adminId,
    timestamp: new Date().toISOString(),
  };

  const updateData: any = {
    status,
    adminId,
    updatedAt: serverTimestamp(),
    timeline: arrayUnion(timelineEntry),
  };

  if (options?.estimatedPrice !== undefined) updateData.estimatedPrice = options.estimatedPrice;
  if (options?.finalPrice !== undefined) updateData.finalPrice = options.finalPrice;
  if (options?.estimatedCompletionDate) updateData.estimatedCompletionDate = options.estimatedCompletionDate;
  if (options?.repairNotes) updateData.repairNotes = options.repairNotes;
  if (options?.technicianComments) updateData.technicianComments = options.technicianComments;

  await updateDoc(doc(db, "repairRequests", id), updateData);
}

export async function customerRespondToQuotation(
  id: string,
  accepted: boolean,
  userId: string
): Promise<void> {
  const newStatus: RepairStatus = accepted ? "waiting_for_device" : "cancelled";
  const timelineEntry = {
    status: newStatus,
    note: accepted
      ? "Customer accepted the quotation. Waiting for device drop-off."
      : "Customer declined the quotation. Repair cancelled.",
    updatedBy: userId,
    timestamp: new Date().toISOString(),
  };

  await updateDoc(doc(db, "repairRequests", id), {
    quotationAccepted: accepted,
    status: newStatus,
    timeline: arrayUnion(timelineEntry),
    updatedAt: serverTimestamp(),
  });
}

// ============================
// Admin — Repair Requests
// ============================

export async function getAllRepairRequests(statusFilter?: RepairStatus): Promise<RepairRequest[]> {
  let q;
  if (statusFilter) {
    q = query(
      collection(db, "repairRequests"),
      where("status", "==", statusFilter)
    );
  } else {
    q = query(collection(db, "repairRequests"), orderBy("createdAt", "desc"));
  }
  const snap = await getDocs(q);
  const requests = snap.docs.map((d) => mapRepairRequest(d.id, d.data()));
  if (statusFilter) {
    requests.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  return requests;
}

// ============================
// Notifications
// ============================

export async function createNotification(
  data: Omit<Notification, "id" | "createdAt" | "read">
): Promise<string> {
  const ref = await addDoc(collection(db, "notifications"), {
    ...data,
    read: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getUserNotifications(userId: string): Promise<Notification[]> {
  const q = query(
    collection(db, "notifications"),
    where("userId", "==", userId)
  );
  const snap = await getDocs(q);
  const notifications = snap.docs.map((d) => mapNotification(d.id, d.data()));
  return notifications
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 50);
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, "notifications", id), { read: true });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const q = query(
    collection(db, "notifications"),
    where("userId", "==", userId),
    where("read", "==", false)
  );
  const snap = await getDocs(q);
  const updates = snap.docs.map((d) => updateDoc(d.ref, { read: true }));
  await Promise.all(updates);
}

// ============================
// Newsletter
// ============================

export async function subscribeNewsletter(email: string): Promise<void> {
  const q = query(collection(db, "newsletter"), where("email", "==", email), limit(1));
  const existing = await getDocs(q);
  if (!existing.empty) return; // already subscribed
  await addDoc(collection(db, "newsletter"), {
    email,
    subscribedAt: serverTimestamp(),
  });
}

// ============================
// Admin
// ============================

export async function getAllOrders(): Promise<Order[]> {
  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapOrder(d.id, d.data()));
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      ...data,
      uid: d.id,
      addresses: data.addresses || [],
      wishlist: data.wishlist || [],
      recentlyViewed: data.recentlyViewed || [],
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    } as UserProfile;
  });
}

export async function suspendUser(uid: string, suspended: boolean): Promise<void> {
  await updateDoc(doc(db, "users", uid), { suspended, updatedAt: serverTimestamp() });
}

export async function addProduct(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const ref = await addDoc(collection(db, "products"), stripUndefined({
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));

  if (product.categoryId) {
    await updateDoc(doc(db, "categories", product.categoryId), { productCount: increment(1) }).catch(() => {});
  }
  if (product.subcategoryId) {
    await updateDoc(doc(db, "categories", product.subcategoryId), { productCount: increment(1) }).catch(() => {});
  }

  return ref.id;
}

export async function repairProductSlugs(): Promise<number> {
  return 0;
}

export async function updateProduct(id: string, data: Partial<Product>): Promise<void> {
  if (data.categoryId !== undefined || data.subcategoryId !== undefined) {
    const snap = await getDoc(doc(db, "products", id));
    if (snap.exists()) {
      const old = snap.data();
      const oldCatId = old.categoryId as string;
      const oldSubId = old.subcategoryId as string;
      const newCatId = data.categoryId ?? oldCatId;
      const newSubId = data.subcategoryId ?? oldSubId;

      if (oldCatId && oldCatId !== newCatId) {
        await updateDoc(doc(db, "categories", oldCatId), { productCount: increment(-1) }).catch(() => {});
        await updateDoc(doc(db, "categories", newCatId), { productCount: increment(1) }).catch(() => {});
      }
      if (oldSubId && oldSubId !== newSubId) {
        if (oldSubId !== oldCatId) await updateDoc(doc(db, "categories", oldSubId), { productCount: increment(-1) }).catch(() => {});
        if (newSubId !== newCatId) await updateDoc(doc(db, "categories", newSubId), { productCount: increment(1) }).catch(() => {});
      }
    }
  }

  await updateDoc(doc(db, "products", id), stripUndefined({
    ...data,
    updatedAt: serverTimestamp(),
  }));
}

export async function deleteProduct(id: string): Promise<void> {
  const snap = await getDoc(doc(db, "products", id));
  if (snap.exists()) {
    const d = snap.data();
    if (d.categoryId) await updateDoc(doc(db, "categories", d.categoryId), { productCount: increment(-1) }).catch(() => {});
    if (d.subcategoryId && d.subcategoryId !== d.categoryId) await updateDoc(doc(db, "categories", d.subcategoryId), { productCount: increment(-1) }).catch(() => {});
  }
  await deleteDoc(doc(db, "products", id));
}

export async function getAdminStats(): Promise<{
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
}> {
  try {
    const [productsSnap, ordersSnap, usersSnap] = await Promise.all([
      getCountFromServer(collection(db, "products")),
      getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(1000))),
      getCountFromServer(collection(db, "users")),
    ]);

    const totalRevenue = ordersSnap.docs.reduce((sum, d) => {
      const data = d.data();
      if (data.paymentStatus === "paid") return sum + (data.total || 0);
      return sum;
    }, 0);

    return {
      totalProducts: productsSnap.data().count,
      totalOrders: ordersSnap.size,
      totalUsers: usersSnap.data().count,
      totalRevenue,
    };
  } catch {
    return {
      totalProducts: 0,
      totalOrders: 0,
      totalUsers: 0,
      totalRevenue: 0,
    };
  }
}

// ============================
// Delivery Prices
// ============================

export async function getDeliveryPrices(): Promise<DeliveryPrice[]> {
  const snap = await getDocs(collection(db, "deliveryPrices"));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      wilaya: d.id,
      wilayaNumber: data.wilayaNumber || 0,
      domicilPrice: data.domicilPrice ?? 800,
      domicilDays: data.domicilDays ?? 3,
      bureauPrice: data.bureauPrice ?? 500,
      bureauDays: data.bureauDays ?? 2,
      isActive: data.isActive ?? true,
    } as DeliveryPrice;
  });
}

export async function updateDeliveryPrice(wilaya: string, data: Partial<DeliveryPrice>): Promise<void> {
  const clean: Record<string, any> = { updatedAt: serverTimestamp() };
  if (data.domicilPrice !== undefined) clean.domicilPrice = data.domicilPrice;
  if (data.domicilDays !== undefined) clean.domicilDays = data.domicilDays;
  if (data.bureauPrice !== undefined) clean.bureauPrice = data.bureauPrice;
  if (data.bureauDays !== undefined) clean.bureauDays = data.bureauDays;
  if (data.isActive !== undefined) clean.isActive = data.isActive;
  await setDoc(doc(db, "deliveryPrices", wilaya), clean, { merge: true });
}

export async function seedDeliveryPrices(defaultDomicilPrice: number = 800, defaultDomicilDays: number = 3, defaultBureauPrice: number = 500, defaultBureauDays: number = 2): Promise<void> {
  const batch = writeBatch(db);
  ALGERIAN_WILAYAS.forEach((wilaya, index) => {
    const ref = doc(db, "deliveryPrices", wilaya);
    batch.set(ref, {
      wilayaNumber: index + 1,
      domicilPrice: defaultDomicilPrice,
      domicilDays: defaultDomicilDays,
      bureauPrice: defaultBureauPrice,
      bureauDays: defaultBureauDays,
      isActive: true,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

// ============================
// Settings
// ============================

export function normalizeWhatsAppNumber(number: string): string {
  if (!number) return "";
  // 1. Strip all non-digit characters
  let clean = number.replace(/[^\d]/g, "");

  // 2. Handle double zero prefix for international calls
  if (clean.startsWith("00")) {
    clean = clean.slice(2);
  }

  // 3. Handle Algerian country code prefixing
  // If it starts with '0' (like '05...', '06...', '07...'), replace the leading '0' with '213'
  if (clean.startsWith("0") && clean.length > 1) {
    clean = "213" + clean.slice(1);
  }

  // 4. If it starts with '2130', remove the '0' after '213' (e.g. 2130555... -> 213555...)
  if (clean.startsWith("2130") && clean.length > 4) {
    clean = "213" + clean.slice(4);
  }

  // 5. If it doesn't start with '213' and is a local number (e.g. 9 digits starting with 5, 6, 7), prepend '213'
  if (!clean.startsWith("213") && clean.length >= 8 && clean.length <= 10) {
    clean = "213" + clean;
  }

  return clean;
}

export async function getWhatsAppNumber(): Promise<string> {
  try {
    const snap = await getDoc(doc(db, "settings", "whatsapp"));
    const raw = snap.exists() ? (snap.data().number || "+213600000000") : "+213600000000";
    return normalizeWhatsAppNumber(raw);
  } catch {
    return "213600000000";
  }
}

export async function setWhatsAppNumber(number: string): Promise<void> {
  await setDoc(doc(db, "settings", "whatsapp"), { number: normalizeWhatsAppNumber(number), updatedAt: serverTimestamp() }, { merge: true });
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const snap = await getDoc(doc(db, "settings", "site"));
  if (!snap.exists()) return {};
  const data = snap.data();
  return {
    description: data.description,
    phone: data.phone,
    email: data.email,
    address: data.address,
    socials: data.socials || {},
  };
}

export async function updateSiteSettings(data: SiteSettings): Promise<void> {
  await setDoc(
    doc(db, "settings", "site"),
    stripUndefined({
      ...data,
      updatedAt: serverTimestamp(),
    }),
    { merge: true }
  );
}

export async function clearTestData(): Promise<void> {
  const { seededCategoryIds, seededBrandIds, seededProductIds } = await import("./seed");
  const batch = writeBatch(db);
  seededCategoryIds.forEach((id) => batch.delete(doc(db, "categories", id)));
  seededBrandIds.forEach((id) => batch.delete(doc(db, "brands", id)));
  seededProductIds.forEach((id) => batch.delete(doc(db, "products", id)));
  await batch.commit();
}

export async function clearAllContent(): Promise<void> {
  const collections = ["products", "brands", "categories", "testimonials", "reviews"];
  for (const name of collections) {
    const snap = await getDocs(collection(db, name));
    const refs: any[] = snap.docs.map((d) => d.ref);
    for (let i = 0; i < refs.length; i += 450) {
      const batch = writeBatch(db);
      refs.slice(i, i + 450).forEach((ref) => batch.delete(ref));
      await batch.commit();
    }
  }
}

// ============================
// Testimonials (homepage reviews section)
// ============================

function mapTestimonial(id: string, data: any): Testimonial {
  return {
    id,
    name: data.name ?? '',
    role: data.role ?? '',
    avatar: data.avatar ?? '',
    rating: data.rating ?? 5,
    title: data.title ?? '',
    body: data.body ?? '',
    product: data.product ?? '',
    date: data.date ?? '',
    createdAt: toDate(data.createdAt),
  };
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const snap = await getDocs(query(collection(db, "testimonials"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => mapTestimonial(d.id, d.data()));
}

export async function addTestimonial(data: Omit<Testimonial, "id" | "createdAt">): Promise<string> {
  const ref = await addDoc(collection(db, "testimonials"), stripUndefined({
    ...data,
    createdAt: serverTimestamp(),
  }));
  return ref.id;
}

export async function updateTestimonial(id: string, data: Partial<Testimonial>): Promise<void> {
  await updateDoc(doc(db, "testimonials", id), stripUndefined({
    ...data,
    updatedAt: serverTimestamp(),
  }));
}

export async function deleteTestimonial(id: string): Promise<void> {
  await deleteDoc(doc(db, "testimonials", id));
}
