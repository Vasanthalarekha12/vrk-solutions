export type ThemeMode = 'light' | 'dark';

export type CustomerMode = 'b2c' | 'b2b';

export type AppView =
  | 'home'
  | 'shop'
  | 'product'
  | 'compare'
  | 'bulk-order'
  | 'cart'
  | 'checkout'
  | 'payment-status'
  | 'auth'
  | 'dashboard'
  | 'wishlist'
  | 'track-order'
  | 'search'
  | 'about'
  | 'contact'
  | 'faq'
  | 'shipping-policy'
  | 'returns-policy'
  | 'privacy-policy'
  | 'terms'
  | 'design-system'
  | 'not-found'
  | 'admin';

export type AdminModule =
  | 'overview'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'bulk-enquiries'
  | 'gst-invoices'
  | 'coupons'
  | 'banners'
  | 'payments'
  | 'reports'
  | 'enquiries'
  | 'settings';

export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface BulkTier {
  minQty: number;
  maxQty: number | null;
  discountPercent: number;
  label: string;
}

export interface ProductSpec {
  label: string;
  value: string;
  group?: 'Performance' | 'Connectivity' | 'Display & Chassis' | 'Power & Warranty';
}

export interface ProductReview {
  id: string;
  author: string;
  company?: string;
  verifiedBuyer: boolean;
  isB2B?: boolean;
  rating: number;
  date: string;
  title: string;
  comment: string;
  helpful: number;
}

export interface Product {
  id: string;
  sku: string;
  hsnCode: string;
  name: string;
  shortName: string;
  brand: string;
  categoryId: string;
  subcategory: string;
  priceExclGst: number;
  gstRate: number;
  mrpInclGst: number;
  stock: number;
  lowStockThreshold: number;
  rating: number;
  reviewCount: number;
  images: string[];
  badge?: 'Best Seller' | 'New Arrival' | 'Trending' | 'Enterprise Choice' | 'Deal';
  isFeatured?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  warranty: string;
  deliveryEta: string;
  returnWindow: string;
  summary: string;
  highlights: string[];
  specs: ProductSpec[];
  variants?: {
    label: string;
    options: { name: string; priceDelta: number }[];
  };
  bulkTiers: BulkTier[];
  reviews: ProductReview[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  image: string;
  productCount: number;
  subcategories: string[];
  active: boolean;
}

export interface Brand {
  id: string;
  name: string;
  tagline: string;
  categoryFocus: string;
  active: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedVariant?: string;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  isBusiness?: boolean;
  companyName?: string;
  gstin?: string;
}

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  hsnCode: string;
  name: string;
  quantity: number;
  unitPriceExclGst: number;
  gstRate: number;
  image: string;
  variant?: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking' | 'Corporate NEFT' | 'COD';
export type PaymentStatus = 'Paid' | 'Pending COD' | 'Failed' | 'Cancelled' | 'Refunded';

export interface Order {
  id: string;
  userId?: string;
  invoiceNo: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerType: 'Individual' | 'Business (B2B)';
  companyName?: string;
  gstin?: string;
  items: OrderItemSnapshot[];
  subtotalExclGst: number;
  bulkDiscount: number;
  couponDiscount: number;
  couponCode?: string;
  gstAmount: number;
  deliveryCharge: number;
  totalPayable: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  shippingAddress: Address;
  trackingId: string;
  estimatedDelivery: string;
}

export interface BulkEnquiry {
  id: string;
  userId?: string;
  createdAt: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  gstin: string;
  deliveryCity: string;
  items: { productId: string; productName: string; sku: string; quantity: number; targetPrice?: number }[];
  notes: string;
  estimatedValue: number;
  status: 'New' | 'Under Review' | 'Quoted' | 'Approved' | 'Converted';
  assignedDiscountPercent: number;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  minOrderValue: number;
  b2bOnly?: boolean;
  usageCount: number;
  maxUsage: number;
  active: boolean;
  expiresAt: string;
}

export interface PromoBanner {
  id: string;
  placement: 'hero-secondary' | 'mid-promo' | 'top-strip';
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetView: AppView;
  targetCategory?: string;
  active: boolean;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: 'Individual' | 'Business (B2B)';
  companyName?: string;
  gstin?: string;
  city: string;
  totalOrders: number;
  totalSpend: number;
  joinedAt: string;
  status: 'Active' | 'Pending KYC' | 'VIP';
}

export interface CustomerEnquiry {
  id: string;
  userId?: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
  status: 'Open' | 'In Progress' | 'Resolved';
}

export interface StoreSettings {
  entityName: string;
  sellerGstin: string;
  sellerPan: string;
  hqAddress: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  defaultGstRate: number;
}

export interface UserProfile {
  uid: string;
  isAuthenticated: boolean;
  name: string;
  email: string;
  phone: string;
  accountType: 'Individual' | 'Business (B2B)';
  companyName: string;
  gstin: string;
  emailInvoices: boolean;
  whatsappAlerts: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}
