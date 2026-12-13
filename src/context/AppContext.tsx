import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import type {
  Address,
  AdminModule,
  AppView,
  Brand,
  BulkEnquiry,
  CartItem,
  Category,
  Coupon,
  CustomerEnquiry,
  CustomerMode,
  CustomerRecord,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductReview,
  PromoBanner,
  StoreSettings,
  ThemeMode,
  ToastMessage,
  UserProfile,
} from '../types';
import {
  BRANDS,
  CATEGORIES,
  INITIAL_BANNERS,
  INITIAL_BULK_ENQUIRIES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../data/mockData';
import { computeUnitPriceExclGst } from '../utils/format';

const DEFAULT_SETTINGS: StoreSettings = {
  entityName: 'VRK Enterprise Systems Pvt. Ltd.',
  sellerGstin: '36AABCV9941K1Z4',
  sellerPan: 'AABCV9941K',
  hqAddress: 'Chenoy Trade Center, Parklane, Secunderabad, Telangana 500003',
  freeShippingThreshold: 25000,
  standardShippingFee: 499,
  defaultGstRate: 18,
};

const EMPTY_USER: UserProfile = {
  uid: '',
  isAuthenticated: false,
  name: '',
  email: '',
  phone: '',
  accountType: 'Individual',
  companyName: '',
  gstin: '',
  emailInvoices: true,
  whatsappAlerts: true,
};

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

interface AppContextValue {
  isBooting: boolean;
  firebaseStatus: 'connected' | 'local-fallback';

  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;

  customerMode: CustomerMode;
  setCustomerMode: (mode: CustomerMode) => void;
  toggleCustomerMode: () => void;

  view: AppView;
  navigate: (
    view: AppView,
    opts?: { productId?: string; category?: string; subcategory?: string; query?: string; adminModule?: AdminModule }
  ) => void;

  selectedProductId: string;
  shopCategory: string;
  setShopCategory: (cat: string) => void;
  shopSubcategory: string;
  setShopSubcategory: (sub: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  adminModule: AdminModule;
  setAdminModule: (m: AdminModule) => void;

  storeSettings: StoreSettings;
  setStoreSettings: React.Dispatch<React.SetStateAction<StoreSettings>>;

  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  brands: Brand[];
  setBrands: React.Dispatch<React.SetStateAction<Brand[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  userOrders: Order[];
  bulkEnquiries: BulkEnquiry[];
  setBulkEnquiries: React.Dispatch<React.SetStateAction<BulkEnquiry[]>>;
  customerEnquiries: CustomerEnquiry[];
  setCustomerEnquiries: React.Dispatch<React.SetStateAction<CustomerEnquiry[]>>;
  coupons: Coupon[];
  setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>;
  banners: PromoBanner[];
  setBanners: React.Dispatch<React.SetStateAction<PromoBanner[]>>;
  customers: CustomerRecord[];
  setCustomers: React.Dispatch<React.SetStateAction<CustomerRecord[]>>;

  cart: CartItem[];
  addToCart: (productId: string, quantity?: number, variant?: string, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, quantity: number, variant?: string) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotals: {
    subtotalExclGst: number;
    bulkSavingsExclGst: number;
    couponDiscount: number;
    gstAmount: number;
    deliveryCharge: number;
    totalPayable: number;
  };

  appliedCouponCode: string;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;

  recentlyViewedIds: string[];
  markProductViewed: (productId: string) => void;

  user: UserProfile;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    accountType: 'Individual' | 'Business (B2B)';
    companyName?: string;
    gstin?: string;
  }) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendResetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;

  addresses: Address[];
  saveAddresses: (next: Address[]) => Promise<void>;

  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  activeInvoiceOrder: Order | null;
  setActiveInvoiceOrder: (order: Order | null) => void;

  lastPaymentResult: {
    status: 'success' | 'failed' | 'cancelled';
    orderId?: string;
    method?: PaymentMethod;
    amount?: number;
  } | null;

  placeOrder: (payload: {
    customerName: string;
    customerEmail: string;
    customerType: 'Individual' | 'Business (B2B)';
    companyName?: string;
    gstin?: string;
    address: Address;
    saveAddress?: boolean;
    paymentMethod: PaymentMethod;
    outcome: 'success' | 'failed' | 'cancelled';
  }) => void;
  cancelMyOrder: (orderId: string) => void;

  submitBulkEnquiry: (
    enquiry: Omit<BulkEnquiry, 'id' | 'createdAt' | 'status' | 'assignedDiscountPercent'>
  ) => BulkEnquiry;
  submitCustomerEnquiry: (payload: { name: string; email: string; topic: string; message: string }) => void;
  addProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'helpful'>) => void;
  subscribeStockAlert: (productId: string, email: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, paymentStatus?: PaymentStatus) => void;

  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isBooting, setIsBooting] = useState(true);
  const [firebaseStatus, setFirebaseStatus] = useState<'connected' | 'local-fallback'>('connected');

  const [theme, setThemeState] = useState<ThemeMode>(() => readLS('vrk_theme', 'light'));
  const [customerMode, setCustomerMode] = useState<CustomerMode>(() => readLS('vrk_mode', 'b2c'));
  const [view, setView] = useState<AppView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(INITIAL_PRODUCTS[0].id);
  const [shopCategory, setShopCategory] = useState<string>('all');
  const [shopSubcategory, setShopSubcategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [adminModule, setAdminModule] = useState<AdminModule>('overview');

  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    readLS('vrk_settings', DEFAULT_SETTINGS)
  );
  const [products, setProducts] = useState<Product[]>(() => readLS('vrk_products', INITIAL_PRODUCTS));
  const [categories, setCategories] = useState<Category[]>(() => readLS('vrk_categories', CATEGORIES));
  const [brands, setBrands] = useState<Brand[]>(() => readLS('vrk_brands', BRANDS));
  const [orders, setOrders] = useState<Order[]>(() => readLS('vrk_orders', INITIAL_ORDERS));
  const [bulkEnquiries, setBulkEnquiries] = useState<BulkEnquiry[]>(() =>
    readLS('vrk_bulk_enquiries', INITIAL_BULK_ENQUIRIES)
  );
  const [customerEnquiries, setCustomerEnquiries] = useState<CustomerEnquiry[]>(() =>
    readLS('vrk_customer_enquiries', [])
  );
  const [coupons, setCoupons] = useState<Coupon[]>(() => readLS('vrk_coupons', INITIAL_COUPONS));
  const [banners, setBanners] = useState<PromoBanner[]>(() => readLS('vrk_banners', INITIAL_BANNERS));
  const [customers, setCustomers] = useState<CustomerRecord[]>(() => readLS('vrk_customers', INITIAL_CUSTOMERS));

  const [cart, setCart] = useState<CartItem[]>(() => readLS('vrk_guest_cart', []));
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>('');
  const [wishlist, setWishlist] = useState<string[]>(() => readLS('vrk_guest_wishlist', []));
  const [compareIds, setCompareIds] = useState<string[]>(() => readLS('vrk_compare', []));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => readLS('vrk_recent', []));

  const [user, setUser] = useState<UserProfile>(EMPTY_USER);
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState<Order | null>(null);
  const [lastPaymentResult, setLastPaymentResult] = useState<AppContextValue['lastPaymentResult']>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist theme & catalog to localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeLS('vrk_theme', theme);
  }, [theme]);

  useEffect(() => { writeLS('vrk_mode', customerMode); }, [customerMode]);
  useEffect(() => { writeLS('vrk_settings', storeSettings); }, [storeSettings]);
  useEffect(() => { writeLS('vrk_products', products); }, [products]);
  useEffect(() => { writeLS('vrk_categories', categories); }, [categories]);
  useEffect(() => { writeLS('vrk_brands', brands); }, [brands]);
  useEffect(() => { writeLS('vrk_orders', orders); }, [orders]);
  useEffect(() => { writeLS('vrk_bulk_enquiries', bulkEnquiries); }, [bulkEnquiries]);
  useEffect(() => { writeLS('vrk_customer_enquiries', customerEnquiries); }, [customerEnquiries]);
  useEffect(() => { writeLS('vrk_coupons', coupons); }, [coupons]);
  useEffect(() => { writeLS('vrk_banners', banners); }, [banners]);
  useEffect(() => { writeLS('vrk_customers', customers); }, [customers]);
  useEffect(() => { writeLS('vrk_compare', compareIds); }, [compareIds]);
  useEffect(() => { writeLS('vrk_recent', recentlyViewedIds); }, [recentlyViewedIds]);

  // Persist cart & wishlist per signed-in user or guest
  useEffect(() => {
    if (user.isAuthenticated && user.uid) {
      writeLS(`vrk_cart_${user.uid}`, cart);
      setDoc(doc(db, 'users', user.uid), { cart }, { merge: true }).catch(() => {});
    } else {
      writeLS('vrk_guest_cart', cart);
    }
  }, [cart, user.isAuthenticated, user.uid]);

  useEffect(() => {
    if (user.isAuthenticated && user.uid) {
      writeLS(`vrk_wishlist_${user.uid}`, wishlist);
      setDoc(doc(db, 'users', user.uid), { wishlist }, { merge: true }).catch(() => {});
    } else {
      writeLS('vrk_guest_wishlist', wishlist);
    }
  }, [wishlist, user.isAuthenticated, user.uid]);

  // Sync catalog from Firestore on boot (with graceful fallback) + Firebase Auth listener + splash timer
  useEffect(() => {
    let authResolved = false;
    let minDelayDone = false;

    const finishBoot = () => {
      if (authResolved && minDelayDone) {
        setIsBooting(false);
      }
    };

    const timer = setTimeout(() => {
      minDelayDone = true;
      finishBoot();
    }, 1150);

    // Try reading Firestore store metadata
    void (async () => {
      try {
        const snap = await getDoc(doc(db, 'vrk_store', 'catalog'));
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.products) && data.products.length > 0) setProducts(data.products as Product[]);
          if (Array.isArray(data.categories) && data.categories.length > 0) setCategories(data.categories as Category[]);
          if (Array.isArray(data.brands) && data.brands.length > 0) setBrands(data.brands as Brand[]);
          if (Array.isArray(data.coupons)) setCoupons(data.coupons as Coupon[]);
          if (Array.isArray(data.banners)) setBanners(data.banners as PromoBanner[]);
          if (data.storeSettings) setStoreSettings(data.storeSettings as StoreSettings);
        }
        const ordersSnap = await getDocs(collection(db, 'orders'));
        if (!ordersSnap.empty) {
          const cloudOrders = ordersSnap.docs.map((d) => d.data() as Order);
          setOrders((prev) => {
            const byId = new Map(prev.map((o) => [o.id, o]));
            cloudOrders.forEach((o) => byId.set(o.id, o));
            return Array.from(byId.values());
          });
        }
        setFirebaseStatus('connected');
      } catch {
        setFirebaseStatus('local-fallback');
      }
    })();

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        let profileData: Partial<UserProfile> & { addresses?: Address[]; cart?: CartItem[]; wishlist?: string[] } = {};
        try {
          const userSnap = await getDoc(doc(db, 'users', fbUser.uid));
          if (userSnap.exists()) {
            profileData = userSnap.data() as typeof profileData;
          }
        } catch {
          profileData = readLS(`vrk_profile_${fbUser.uid}`, {});
        }

        const mergedUser: UserProfile = {
          uid: fbUser.uid,
          isAuthenticated: true,
          name: profileData.name || fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer',
          email: fbUser.email || profileData.email || '',
          phone: profileData.phone || fbUser.phoneNumber || '',
          accountType: profileData.accountType || 'Individual',
          companyName: profileData.companyName || '',
          gstin: profileData.gstin || '',
          emailInvoices: profileData.emailInvoices ?? true,
          whatsappAlerts: profileData.whatsappAlerts ?? true,
        };
        setUser(mergedUser);
        setAddresses(profileData.addresses ?? readLS(`vrk_addresses_${fbUser.uid}`, []));
        if (Array.isArray(profileData.cart)) setCart(profileData.cart);
        if (Array.isArray(profileData.wishlist)) setWishlist(profileData.wishlist);
        if (mergedUser.accountType === 'Business (B2B)') setCustomerMode('b2b');
      } else {
        setUser(EMPTY_USER);
        setAddresses([]);
      }
      authResolved = true;
      finishBoot();
    });

    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, []);

  // Push catalog edits to Firestore gently
  const syncCatalogDoc = (patch: Record<string, unknown>) => {
    setDoc(doc(db, 'vrk_store', 'catalog'), patch, { merge: true }).catch(() => {});
  };

  useEffect(() => {
    if (!isBooting) syncCatalogDoc({ products, categories, brands, coupons, banners, storeSettings });
  }, [products, categories, brands, coupons, banners, storeSettings, isBooting]);

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const toggleTheme = () => setThemeState((t) => (t === 'light' ? 'dark' : 'light'));
  const setTheme = (t: ThemeMode) => setThemeState(t);

  const toggleCustomerMode = () => {
    setCustomerMode((prev) => {
      const next = prev === 'b2c' ? 'b2b' : 'b2c';
      pushToast({
        type: 'info',
        title: next === 'b2b' ? 'B2B Mode Active (Excl. 18% GST)' : 'Retail Mode Active (Incl. 18% GST)',
        description:
          next === 'b2b'
            ? 'Prices show taxable base before GST Input Tax Credit.'
            : 'Prices include 18% GST.',
      });
      return next;
    });
  };

  const navigate: AppContextValue['navigate'] = (nextView, opts) => {
    if (opts?.productId) {
      setSelectedProductId(opts.productId);
      setRecentlyViewedIds((prev) => [opts.productId!, ...prev.filter((id) => id !== opts.productId)].slice(0, 6));
    }
    if (opts?.category !== undefined) {
      setShopCategory(opts.category);
      setShopSubcategory(opts.subcategory ?? 'all');
    } else if (opts?.subcategory !== undefined) {
      setShopSubcategory(opts.subcategory);
    }
    if (opts?.query !== undefined) {
      setSearchQuery(opts.query);
    }
    if (opts?.adminModule) {
      setAdminModule(opts.adminModule);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const markProductViewed = (productId: string) => {
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  };

  // Real Firebase Authentication Actions
  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    pushToast({
      type: 'success',
      title: `Welcome back, ${cred.user.displayName || cred.user.email}`,
    });
  };

  const registerWithEmail: AppContextValue['registerWithEmail'] = async (payload) => {
    const cred = await createUserWithEmailAndPassword(auth, payload.email.trim(), payload.password);
    await updateProfile(cred.user, { displayName: payload.name.trim() });

    const newProfile: UserProfile = {
      uid: cred.user.uid,
      isAuthenticated: true,
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      accountType: payload.accountType,
      companyName: payload.accountType === 'Business (B2B)' ? (payload.companyName ?? '').trim() : '',
      gstin: payload.accountType === 'Business (B2B)' ? (payload.gstin ?? '').trim().toUpperCase() : '',
      emailInvoices: true,
      whatsappAlerts: true,
    };

    writeLS(`vrk_profile_${cred.user.uid}`, newProfile);
    setUser(newProfile);

    const customerRecord: CustomerRecord = {
      id: cred.user.uid,
      name: newProfile.name,
      email: newProfile.email,
      phone: newProfile.phone,
      type: newProfile.accountType,
      companyName: newProfile.companyName || undefined,
      gstin: newProfile.gstin || undefined,
      city: 'India',
      totalOrders: 0,
      totalSpend: 0,
      joinedAt: new Date().toISOString().slice(0, 10),
      status: newProfile.accountType === 'Business (B2B)' ? 'Pending KYC' : 'Active',
    };

    setCustomers((prev) => [customerRecord, ...prev.filter((c) => c.id !== cred.user.uid)]);

    try {
      await setDoc(doc(db, 'users', cred.user.uid), {
        ...newProfile,
        addresses: [],
        cart,
        wishlist,
        createdAt: new Date().toISOString(),
      });
      await setDoc(doc(db, 'customers', cred.user.uid), customerRecord);
    } catch {
      // Firestore rules fallback still keeps Auth + localStorage working
    }

    pushToast({ type: 'success', title: `Account created for ${newProfile.name}` });
  };

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const uid = cred.user.uid;
    try {
      const existing = await getDoc(doc(db, 'users', uid));
      if (!existing.exists()) {
        const profile: UserProfile = {
          uid,
          isAuthenticated: true,
          name: cred.user.displayName || 'Google User',
          email: cred.user.email || '',
          phone: cred.user.phoneNumber || '',
          accountType: 'Individual',
          companyName: '',
          gstin: '',
          emailInvoices: true,
          whatsappAlerts: true,
        };
        await setDoc(doc(db, 'users', uid), { ...profile, addresses: [], cart, wishlist });
        setUser(profile);
      }
    } catch {
      // ignore if Firestore rules restricted
    }
    pushToast({ type: 'success', title: `Signed in as ${cred.user.displayName || cred.user.email}` });
  };

  const sendResetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
    setUser(EMPTY_USER);
    setAddresses([]);
    setCart([]);
    setWishlist([]);
    pushToast({ type: 'info', title: 'Signed out cleanly' });
  };

  const updateUserProfile = async (patch: Partial<UserProfile>) => {
    const updated = { ...user, ...patch };
    setUser(updated);
    if (updated.uid) {
      writeLS(`vrk_profile_${updated.uid}`, updated);
      try {
        await setDoc(doc(db, 'users', updated.uid), updated, { merge: true });
      } catch {
        // local persisted
      }
    }
    pushToast({ type: 'success', title: 'Profile Saved' });
  };

  const saveAddresses = async (next: Address[]) => {
    setAddresses(next);
    if (user.uid) {
      writeLS(`vrk_addresses_${user.uid}`, next);
      try {
        await setDoc(doc(db, 'users', user.uid), { addresses: next }, { merge: true });
      } catch {
        // local persisted
      }
    }
  };

  // Cart & Wishlist Actions
  const addToCart = (productId: string, quantity = 1, variant?: string, openDrawer = true) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    if (product.stock <= 0) {
      pushToast({ type: 'error', title: 'Out of Stock', description: `${product.shortName} is currently restocking.` });
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId && i.selectedVariant === variant);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(product.stock, next[idx].quantity + quantity) };
        return next;
      }
      return [...prev, { productId, quantity: Math.min(product.stock, quantity), selectedVariant: variant }];
    });
    pushToast({ type: 'success', title: 'Added to Cart', description: `${quantity} × ${product.shortName}` });
    if (openDrawer) setIsCartDrawerOpen(true);
  };

  const updateCartQty = (productId: string, quantity: number, variant?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId && i.selectedVariant === variant ? { ...i, quantity } : i))
    );
  };

  const removeFromCart = (productId: string, variant?: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.selectedVariant === variant)));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCouponCode('');
  };

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

  const cartTotals = useMemo(() => {
    let rawSubtotal = 0;
    let discountedSubtotal = 0;
    let totalGst = 0;

    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) continue;
      const variantDelta = prod.variants?.options.find((o) => o.name === item.selectedVariant)?.priceDelta ?? 0;
      const baseUnit = prod.priceExclGst + variantDelta;
      const { unitExclGst } = computeUnitPriceExclGst(prod.priceExclGst, variantDelta, prod.bulkTiers, item.quantity);
      rawSubtotal += baseUnit * item.quantity;
      const lineTotalExcl = unitExclGst * item.quantity;
      discountedSubtotal += lineTotalExcl;
      totalGst += Math.round(lineTotalExcl * (prod.gstRate / 100));
    }

    const bulkSavingsExclGst = Math.max(0, rawSubtotal - discountedSubtotal);

    let couponDiscount = 0;
    if (appliedCouponCode) {
      const coupon = coupons.find((c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active);
      if (coupon && discountedSubtotal >= coupon.minOrderValue) {
        couponDiscount =
          coupon.type === 'percent'
            ? Math.min(Math.round((discountedSubtotal * coupon.value) / 100), 15000)
            : coupon.value;
      }
    }

    const taxableAfterCoupon = Math.max(0, discountedSubtotal - couponDiscount);
    const gstAmount = discountedSubtotal > 0 ? Math.round((totalGst * taxableAfterCoupon) / discountedSubtotal) : 0;
    const deliveryCharge =
      taxableAfterCoupon === 0 || taxableAfterCoupon >= storeSettings.freeShippingThreshold
        ? 0
        : storeSettings.standardShippingFee;
    const totalPayable = taxableAfterCoupon + gstAmount + deliveryCharge;

    return {
      subtotalExclGst: rawSubtotal,
      bulkSavingsExclGst,
      couponDiscount,
      gstAmount,
      deliveryCharge,
      totalPayable,
    };
  }, [cart, products, appliedCouponCode, coupons, storeSettings]);

  const applyCoupon = (code: string) => {
    const normalized = code.trim().toUpperCase();
    const coupon = coupons.find((c) => c.code.toUpperCase() === normalized && c.active);
    if (!coupon) {
      pushToast({ type: 'error', title: 'Invalid Coupon', description: `Code "${normalized}" is invalid or paused.` });
      return false;
    }
    const baseNet = cartTotals.subtotalExclGst - cartTotals.bulkSavingsExclGst;
    if (baseNet < coupon.minOrderValue) {
      pushToast({
        type: 'warning',
        title: 'Minimum Spend Not Met',
        description: `${coupon.code} requires ₹${coupon.minOrderValue.toLocaleString('en-IN')} minimum subtotal.`,
      });
      return false;
    }
    setAppliedCouponCode(coupon.code);
    pushToast({ type: 'success', title: `Coupon ${coupon.code} Applied`, description: coupon.description });
    return true;
  };

  const removeCoupon = () => {
    setAppliedCouponCode('');
    pushToast({ type: 'info', title: 'Coupon Removed' });
  };

  const toggleWishlist = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        pushToast({ type: 'info', title: 'Removed from Wishlist', description: prod?.shortName });
        return prev.filter((id) => id !== productId);
      }
      pushToast({ type: 'success', title: 'Saved to Wishlist', description: prod?.shortName });
      return [...prev, productId];
    });
  };

  const toggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 4) {
        pushToast({ type: 'warning', title: 'Compare Limit Reached', description: 'Compare up to 4 products at once.' });
        return prev;
      }
      pushToast({ type: 'info', title: 'Added to Compare' });
      return [...prev, productId];
    });
  };

  const clearCompare = () => setCompareIds([]);

  // User's own orders in Customer Dashboard
  const userOrders = useMemo(() => {
    if (!user.isAuthenticated) return [];
    return orders.filter(
      (o) =>
        (user.uid && o.userId === user.uid) ||
        (user.email && o.customerEmail.toLowerCase() === user.email.toLowerCase())
    );
  }, [orders, user.isAuthenticated, user.uid, user.email]);

  const placeOrder: AppContextValue['placeOrder'] = (payload) => {
    const num = Math.floor(8420 + Math.random() * 1500);
    const orderId = `VRK-2026-${num}`;
    const invoiceNo = `INV/VRK/26-27/0${num.toString().slice(-3)}`;

    if (payload.outcome !== 'success') {
      setLastPaymentResult({
        status: payload.outcome,
        orderId,
        method: payload.paymentMethod,
        amount: cartTotals.totalPayable,
      });
      setView('payment-status');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const orderItems = cart
      .map((c) => {
        const prod = products.find((p) => p.id === c.productId);
        if (!prod) return null;
        const delta = prod.variants?.options.find((o) => o.name === c.selectedVariant)?.priceDelta ?? 0;
        const { unitExclGst } = computeUnitPriceExclGst(prod.priceExclGst, delta, prod.bulkTiers, c.quantity);
        return {
          productId: prod.id,
          sku: prod.sku,
          hsnCode: prod.hsnCode,
          name: prod.name,
          quantity: c.quantity,
          unitPriceExclGst: unitExclGst,
          gstRate: prod.gstRate,
          image: prod.images[0],
          variant: c.selectedVariant,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const newOrder: Order = {
      id: orderId,
      userId: user.uid || undefined,
      invoiceNo,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      customerType: payload.customerType,
      companyName: payload.companyName,
      gstin: payload.gstin,
      items: orderItems,
      subtotalExclGst: cartTotals.subtotalExclGst,
      bulkDiscount: cartTotals.bulkSavingsExclGst,
      couponDiscount: cartTotals.couponDiscount,
      couponCode: appliedCouponCode || undefined,
      gstAmount: cartTotals.gstAmount,
      deliveryCharge: cartTotals.deliveryCharge,
      totalPayable: cartTotals.totalPayable,
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentMethod === 'COD' ? 'Pending COD' : 'Paid',
      status: 'Confirmed',
      shippingAddress: payload.address,
      trackingId: `VRKLOG-${num}IN`,
      estimatedDelivery: '3–4 business days',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setDoc(doc(db, 'orders', newOrder.id), newOrder).catch(() => {});

    // Save address if user requested & signed in
    if (payload.saveAddress && user.isAuthenticated) {
      const exists = addresses.some((a) => a.id === payload.address.id);
      if (!exists) {
        void saveAddresses([...addresses, payload.address]);
      }
    }

    // Increment coupon usage
    if (appliedCouponCode) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.code.toUpperCase() === appliedCouponCode.toUpperCase() ? { ...c, usageCount: c.usageCount + 1 } : c
        )
      );
    }

    // Deduct stock
    setProducts((prev) =>
      prev.map((p) => {
        const orderedQty = cart.filter((c) => c.productId === p.id).reduce((s, c) => s + c.quantity, 0);
        return orderedQty > 0 ? { ...p, stock: Math.max(0, p.stock - orderedQty) } : p;
      })
    );

    clearCart();
    setLastPaymentResult({
      status: 'success',
      orderId,
      method: payload.paymentMethod,
      amount: newOrder.totalPayable,
    });
    setView('payment-status');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelMyOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: 'Cancelled', paymentStatus: o.paymentStatus === 'Paid' ? 'Refunded' : 'Cancelled' } : o
      )
    );
    pushToast({ type: 'info', title: `Order ${orderId} Cancelled`, description: 'Refund / cancellation initiated.' });
  };

  const submitBulkEnquiry: AppContextValue['submitBulkEnquiry'] = (enquiry) => {
    const newRfq: BulkEnquiry = {
      ...enquiry,
      userId: user.uid || undefined,
      id: `RFQ-2026-${Math.floor(120 + Math.random() * 800)}`,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      status: 'New',
      assignedDiscountPercent: 8,
    };
    setBulkEnquiries((prev) => [newRfq, ...prev]);
    setDoc(doc(db, 'bulkEnquiries', newRfq.id), newRfq).catch(() => {});
    pushToast({
      type: 'success',
      title: `Bulk Quote ${newRfq.id} Submitted`,
      description: 'Track approval status below or in Admin Panel.',
    });
    return newRfq;
  };

  const submitCustomerEnquiry: AppContextValue['submitCustomerEnquiry'] = (payload) => {
    const newEnq: CustomerEnquiry = {
      id: `ENQ-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: user.uid || undefined,
      ...payload,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      status: 'Open',
    };
    setCustomerEnquiries((prev) => [newEnq, ...prev]);
    setDoc(doc(db, 'customerEnquiries', newEnq.id), newEnq).catch(() => {});
    pushToast({
      type: 'success',
      title: `Ticket ${newEnq.id} Submitted`,
      description: 'Visible in your Dashboard & Admin Enquiries.',
    });
  };

  const addProductReview: AppContextValue['addProductReview'] = (productId, review) => {
    const newRev: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      helpful: 0,
    };
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextReviews = [newRev, ...p.reviews];
        const nextCount = p.reviewCount + 1;
        const avg =
          Math.round(((p.rating * p.reviewCount + review.rating) / nextCount) * 10) / 10;
        return { ...p, reviews: nextReviews, reviewCount: nextCount, rating: avg };
      })
    );
    pushToast({ type: 'success', title: 'Review Published' });
  };

  const subscribeStockAlert = (productId: string, email: string) => {
    const prod = products.find((p) => p.id === productId);
    setDoc(doc(db, 'stockAlerts', `${productId}_${Date.now()}`), {
      productId,
      sku: prod?.sku,
      email,
      createdAt: new Date().toISOString(),
    }).catch(() => {});
    pushToast({
      type: 'success',
      title: 'Back-in-Stock Alert Set',
      description: `We will notify ${email} when ${prod?.shortName} restocks.`,
    });
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, paymentStatus?: PaymentStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updated = { ...o, status, paymentStatus: paymentStatus ?? o.paymentStatus };
        setDoc(doc(db, 'orders', o.id), updated).catch(() => {});
        return updated;
      })
    );
    pushToast({ type: 'success', title: `Order ${orderId} Updated`, description: `Status: ${status}` });
  };

  return (
    <AppContext.Provider
      value={{
        isBooting,
        firebaseStatus,
        theme,
        toggleTheme,
        setTheme,
        customerMode,
        setCustomerMode,
        toggleCustomerMode,
        view,
        navigate,
        selectedProductId,
        shopCategory,
        setShopCategory,
        shopSubcategory,
        setShopSubcategory,
        searchQuery,
        setSearchQuery,
        adminModule,
        setAdminModule,
        storeSettings,
        setStoreSettings,
        products,
        setProducts,
        categories,
        setCategories,
        brands,
        setBrands,
        orders,
        setOrders,
        userOrders,
        bulkEnquiries,
        setBulkEnquiries,
        customerEnquiries,
        setCustomerEnquiries,
        coupons,
        setCoupons,
        banners,
        setBanners,
        customers,
        setCustomers,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotals,
        appliedCouponCode,
        applyCoupon,
        removeCoupon,
        wishlist,
        toggleWishlist,
        compareIds,
        toggleCompare,
        clearCompare,
        recentlyViewedIds,
        markProductViewed,
        user,
        updateUserProfile,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        sendResetPassword,
        logout,
        addresses,
        saveAddresses,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        activeInvoiceOrder,
        setActiveInvoiceOrder,
        lastPaymentResult,
        placeOrder,
        cancelMyOrder,
        submitBulkEnquiry,
        submitCustomerEnquiry,
        addProductReview,
        subscribeStockAlert,
        updateOrderStatus,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
