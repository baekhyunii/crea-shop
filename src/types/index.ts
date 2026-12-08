// ============================
// Core Product Types
// ============================

export interface ProductImage {
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface ProductSpecification {
  group: string;
  items: { label: string; value: string }[];
}

export interface Product {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  features: string[];
  brand: string;
  brandId: string;
  category: string;
  categoryId: string;
  subcategory: string;
  subcategoryId: string;
  images: ProductImage[];
  specifications: ProductSpecification[];
  price: number;
  originalPrice?: number;
  discount?: number; // percentage
  currency: string;
  stock: number;
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  rating: number;
  reviewCount: number;
  salesCount: number;
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  tags: string[];
  sku: string;
  weight?: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================
// Category & Brand Types
// ============================

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  icon?: string;
  parentId?: string;
  isSubcategory: boolean;
  productCount: number;
  order: number;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  logo: string;
  description: string;
  websiteUrl?: string;
  productCount: number;
  featured: boolean;
}

// ============================
// Cart Types
// ============================

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  addedAt: Date;
}

export interface Cart {
  items: CartItem[];
  couponCode?: string;
  discount?: number;
  subtotal: number;
  shippingEstimate: number;
  total: number;
}

// ============================
// Order Types
// ============================

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export interface OrderItem {
  productId: string;
  productName: string;
  productImage?: string;
  price: number;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  deliveryMethod: "standard" | "express" | "overnight";
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  couponCode?: string;
  trackingNumber?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================
// Review Types
// ============================

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  body: string;
  helpful: number;
  verified: boolean;
  createdAt: Date;
}

// ============================
// Address Types
// ============================

export interface Address {
  id: string;
  label: string; // e.g. "Home", "Work"
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

// ============================
// User Types
// ============================

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  admin: boolean;
  suspended?: boolean;
  wishlist: string[]; // array of product IDs
  recentlyViewed: string[]; // array of product IDs
  addresses: Address[];
  defaultShippingAddress?: ShippingAddress;
  createdAt: Date;
  updatedAt: Date;
}

// ============================
// Filter & Sort Types
// ============================

export interface ProductFilters {
  categories?: string[];
  subcategories?: string[];
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  minRating?: number;
  isNew?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  discountOnly?: boolean;
}

export type SortOption =
  | "newest"
  | "popular"
  | "best_selling"
  | "price_asc"
  | "price_desc"
  | "rating_desc";

export interface SearchResult {
  products: Product[];
  total: number;
  query: string;
}

// ============================
// Coupon Types
// ============================

export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minimumOrder?: number;
  expiresAt?: Date;
  usageLimit?: number;
  usageCount: number;
  isActive: boolean;
  description?: string;
}

// ============================
// Repair Request Types
// ============================

export type RepairStatus =
  | "pending_review"
  | "accepted"
  | "rejected"
  | "more_info_requested"
  | "waiting_for_device"
  | "received"
  | "diagnosing"
  | "waiting_for_parts"
  | "repairing"
  | "testing"
  | "ready_for_pickup"
  | "completed"
  | "shipping"
  | "delivered"
  | "cancelled";

export type DeviceType =
  | "laptop"
  | "desktop"
  | "printer"
  | "monitor"
  | "phone"
  | "other";

export type ContactMethod = "phone" | "email" | "whatsapp";

export interface RepairTimelineEntry {
  status: RepairStatus;
  note?: string;
  technicianNote?: string;
  timestamp: Date;
  updatedBy: string; // uid
}

export interface RepairRequest {
  id: string;
  repairNumber: string; // e.g. "REP-001234"
  userId: string;
  userEmail: string;
  userName: string;

  // Device info
  deviceType: DeviceType;
  deviceBrand: string;
  deviceModel: string;
  serialNumber?: string;
  accessoriesIncluded?: string;

  // Problem
  problemDescription: string;
  images: string[]; // Firebase Storage URLs

  // Contact
  preferredContact: ContactMethod;
  phone: string;
  address?: string;

  // Status
  status: RepairStatus;
  timeline: RepairTimelineEntry[];

  // Admin fields
  estimatedPrice?: number;
  finalPrice?: number;
  estimatedCompletionDate?: Date;
  repairNotes?: string;
  technicianComments?: string;
  adminId?: string;

  // Customer response to quotation
  quotationAccepted?: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// ============================
// Notification Types
// ============================

export type NotificationType =
  | "repair_status"
  | "repair_quotation"
  | "order_status"
  | "order_shipped"
  | "promotion"
  | "system";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  link?: string; // e.g. "/account/repair/abc123"
  repairId?: string;
  orderId?: string;
  createdAt: Date;
}

// ============================
// Admin Stats Types
// ============================

export interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  totalRepairs: number;
  pendingRepairs: number;
  lowStockProducts: number;
  revenueToday: number;
  ordersToday: number;
}

// ============================
// Delivery / Shipping Prices
// ============================

export interface DeliveryPrice {
  wilaya: string;
  wilayaNumber: number;
  domicilPrice: number;
  domicilDays: number;
  bureauPrice: number;
  bureauDays: number;
  isActive: boolean;
}

// ============================
// Newsletter
// ============================

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: Date;
}

// ============================
// Site Settings (footer / contact)
// ============================

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
}

export interface SiteSettings {
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  socials?: SocialLinks;
}

// ============================
// Testimonials (homepage reviews section)
// ============================

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  rating: number;
  title: string;
  body: string;
  product?: string;
  date?: string;
  createdAt?: Date;
}
