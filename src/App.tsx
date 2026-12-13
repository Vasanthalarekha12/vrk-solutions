import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/ui/CartDrawer';
import { GstInvoiceModal } from './components/ui/GstInvoiceModal';
import { SplashLoader } from './components/ui/SplashLoader';
import { ToastContainer } from './components/ui/ToastContainer';
import { HomePage } from './pages/storefront/HomePage';
import { ShopPage } from './pages/storefront/ShopPage';
import { ProductDetailPage } from './pages/storefront/ProductDetailPage';
import { ComparePage } from './pages/storefront/ComparePage';
import { BulkOrderPage } from './pages/storefront/BulkOrderPage';
import { CartPage } from './pages/storefront/CartPage';
import { CheckoutPage, PaymentStatusPage } from './pages/storefront/CheckoutAndPaymentPages';
import { AuthPage } from './pages/storefront/AuthPage';
import { CustomerDashboardPage } from './pages/storefront/CustomerDashboardPage';
import { TrackOrderPage, WishlistPage } from './pages/storefront/WishlistAndTrackPages';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  NotFoundPage,
  PolicyPage,
} from './pages/storefront/InfoAndPolicyPages';
import { DesignSystemPage } from './pages/storefront/DesignSystemPage';
import { AdminShell } from './pages/admin/AdminShell';

const AppRouter: React.FC = () => {
  const { isBooting, view, selectedProductId, activeInvoiceOrder, setActiveInvoiceOrder } = useApp();

  if (view === 'admin') {
    return (
      <>
        <SplashLoader visible={isBooting} />
        <AdminShell />
        <GstInvoiceModal order={activeInvoiceOrder} onClose={() => setActiveInvoiceOrder(null)} />
        <ToastContainer />
      </>
    );
  }

  const renderStorefrontView = () => {
    switch (view) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <ShopPage />;
      case 'search':
        return <ShopPage searchMode />;
      case 'product':
        return <ProductDetailPage key={selectedProductId} />;
      case 'compare':
        return <ComparePage />;
      case 'bulk-order':
        return <BulkOrderPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'payment-status':
        return <PaymentStatusPage />;
      case 'auth':
        return <AuthPage />;
      case 'dashboard':
        return <CustomerDashboardPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'track-order':
        return <TrackOrderPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'faq':
        return <FaqPage />;
      case 'shipping-policy':
        return <PolicyPage kind="shipping" />;
      case 'returns-policy':
        return <PolicyPage kind="returns" />;
      case 'privacy-policy':
        return <PolicyPage kind="privacy" />;
      case 'terms':
        return <PolicyPage kind="terms" />;
      case 'design-system':
        return <DesignSystemPage />;
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col w-full max-w-full overflow-x-clip">
      <SplashLoader visible={isBooting} />
      <Header />
      <main className="flex-1 w-full min-w-0">{renderStorefrontView()}</main>
      <Footer />
      <CartDrawer />
      <GstInvoiceModal order={activeInvoiceOrder} onClose={() => setActiveInvoiceOrder(null)} />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

export default App;
