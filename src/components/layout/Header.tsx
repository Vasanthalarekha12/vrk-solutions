import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  ChevronDown,
  Heart,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  Palette,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeDisplayPrice, formatINR } from '../../utils/format';
import { BrandLogo } from '../ui/BrandLogo';

export const Header: React.FC = () => {
  const {
    theme,
    toggleTheme,
    customerMode,
    toggleCustomerMode,
    view,
    navigate,
    categories,
    products,
    searchQuery,
    setSearchQuery,
    cartCount,
    wishlist,
    compareIds,
    user,
    setIsCartDrawerOpen,
    banners,
  } = useApp();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const topBanner = banners.find((b) => b.placement === 'top-strip' && b.active);

  const suggestions = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [localSearch, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate('search', { query: localSearch });
  };

  return (
    <>
      {/* Top Utility Strip */}
      <div
        className="border-b text-[11px] sm:text-xs no-print"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-9 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          <div className="flex-1 min-w-0 flex items-center gap-2 overflow-hidden">
            {topBanner ? (
              <button
                onClick={() => navigate(topBanner.targetView)}
                className="flex items-center gap-2 min-w-0 max-w-full cursor-pointer hover:underline text-left"
              >
                <span
                  className="px-1.5 py-0.5 rounded font-semibold text-[10px] shrink-0"
                  style={{ backgroundColor: 'var(--accent-secondary-soft)', color: 'var(--accent-secondary)' }}
                >
                  {topBanner.badge}
                </span>
                <span className="truncate">{topBanner.title}</span>
              </button>
            ) : (
              <span className="truncate">Pan-India Enterprise IT Procurement</span>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <button onClick={() => navigate('track-order')} className="hover:underline cursor-pointer flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" /> Track Order
            </button>
            <button onClick={() => navigate('contact')} className="hover:underline cursor-pointer">
              Support
            </button>
            <button
              onClick={() => navigate('design-system')}
              className="hover:underline cursor-pointer flex items-center gap-1 font-medium"
              style={{ color: view === 'design-system' ? 'var(--accent-primary)' : undefined }}
            >
              <Palette className="w-3.5 h-3.5" /> Design System
            </button>
            <button
              onClick={() => navigate('admin', { adminModule: 'overview' })}
              className="px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <LayoutDashboard className="w-3 h-3" />
              Admin Panel
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md no-print"
        style={{
          backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.94)' : 'rgba(17,22,31,0.94)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 md:gap-6 min-w-0">
          {/* Left: Mobile Menu + Brand */}
          <div className="flex items-center gap-2 min-w-0 shrink">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 sm:p-2 rounded-lg border cursor-pointer shrink-0"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={() => navigate('home')}
              className="group text-left cursor-pointer min-w-0"
              aria-label="VRK Solutions Home"
            >
              <BrandLogo />
            </button>
          </div>

          {/* Center: Live Autocomplete Search Bar */}
          <div ref={searchRef} className="hidden md:block flex-1 max-w-xl relative">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="w-4 h-4 absolute left-3.5 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={localSearch}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search laptops, RTX GPUs, ThinkPad, SKU or HSN..."
                className="w-full h-10 pl-10 pr-24 rounded-xl text-sm outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    setSearchQuery('');
                  }}
                  className="absolute right-20 p-1 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1.5 h-7 px-3 rounded-lg text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Search
              </button>
            </form>

            {/* Autocomplete Suggestions Popover */}
            {searchOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setSearchOpen(false)} />
                <div
                  className="absolute left-0 right-0 top-12 z-20 rounded-2xl overflow-hidden border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  <div
                    className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider flex justify-between border-b"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                  >
                    <span>{localSearch ? 'Matching Hardware' : 'Popular Enterprise Hardware'}</span>
                    <button
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('shop', { category: 'all' });
                      }}
                      className="cursor-pointer hover:underline"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      Browse All Catalog →
                    </button>
                  </div>
                  <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {suggestions.length === 0 ? (
                      <div className="p-4 text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
                        No direct SKU match for "{localSearch}". Press Enter for full search filters.
                      </div>
                    ) : (
                      suggestions.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setSearchOpen(false);
                            navigate('product', { productId: item.id });
                          }}
                          className="w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          <img src={item.images[0]} alt={item.shortName} className="w-11 h-9 rounded-md object-cover shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                              {item.name}
                            </p>
                            <p className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                              {item.brand} · {item.sku}
                            </p>
                          </div>
                          <span className="font-mono-num font-bold text-xs shrink-0" style={{ color: 'var(--accent-primary)' }}>
                            {formatINR(computeDisplayPrice(item.priceExclGst, item.gstRate, customerMode))}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right: B2B GST Mode, Theme, Compare, Wishlist, Account, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* B2B Excl. GST Switch */}
            <button
              onClick={toggleCustomerMode}
              title="Switch between Retail (Incl. GST) and B2B (Excl. GST)"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors"
              style={{
                borderColor: customerMode === 'b2b' ? 'var(--accent-secondary)' : 'var(--border-subtle)',
                backgroundColor: customerMode === 'b2b' ? 'var(--accent-secondary-soft)' : 'var(--bg-subtle)',
                color: customerMode === 'b2b' ? 'var(--accent-secondary)' : 'var(--text-secondary)',
              }}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{customerMode === 'b2b' ? 'B2B · Excl GST' : 'Retail · Incl GST'}</span>
            </button>

            {/* Light/Dark Theme Switch */}
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Theme`}
              aria-label="Toggle Light and Dark theme"
              className="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Compare */}
            <button
              onClick={() => navigate('compare')}
              title="Compare Products"
              className="hidden sm:flex relative w-9 h-9 rounded-lg border items-center justify-center cursor-pointer hover:bg-[var(--bg-subtle)]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              <ArrowLeftRight className="w-4 h-4" />
              {compareIds.length > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  {compareIds.length}
                </span>
              )}
            </button>

            {/* Wishlist */}
            <button
              onClick={() => navigate('wishlist')}
              title="Wishlist"
              className="relative w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer hover:bg-[var(--bg-subtle)]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
                  style={{ backgroundColor: 'var(--status-danger)' }}
                >
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Account */}
            <button
              onClick={() => navigate(user.isAuthenticated ? 'dashboard' : 'auth')}
              className="hidden md:flex items-center gap-2 h-9 px-2.5 rounded-lg border text-xs font-medium cursor-pointer hover:bg-[var(--bg-subtle)]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              <User className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span className="max-w-[92px] truncate">{user.isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}</span>
            </button>

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative h-9 px-3 rounded-lg flex items-center gap-2 text-xs font-semibold text-white cursor-pointer transition-opacity hover:opacity-95"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 font-mono-num">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Secondary Category Navigation Bar (Desktop) */}
        <nav
          className="hidden lg:block border-t relative"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="max-w-7xl mx-auto px-6 h-11 flex items-center justify-between text-[13px]">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setMegaMenuOpen((o) => !o)}
                className="h-8 px-3 rounded-lg flex items-center gap-1.5 font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: megaMenuOpen ? 'var(--accent-primary-soft)' : 'var(--bg-subtle)',
                  color: megaMenuOpen ? 'var(--accent-primary)' : 'var(--text-primary)',
                }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                All Categories
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${megaMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setMegaMenuOpen(false);
                    navigate('shop', { category: cat.id });
                  }}
                  className="px-3 py-1.5 rounded-lg font-medium transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap"
                  style={{
                    color: view === 'shop' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {cat.name.split('&')[0].trim()}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('bulk-order')}
                className="px-3 py-1 rounded-lg font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--accent-secondary-soft)',
                  color: 'var(--accent-secondary)',
                }}
              >
                <Building2 className="w-3.5 h-3.5" />
                Bulk / B2B Quote
              </button>
              <button
                onClick={() => navigate('about')}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                About VRK
              </button>
            </div>
          </div>

          {/* Mega Menu Dropdown */}
          {megaMenuOpen && (
            <>
              <div className="fixed inset-0 top-28 z-20" onClick={() => setMegaMenuOpen(false)} />
              <div
                className="absolute left-0 right-0 top-11 z-30 border-b"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  boxShadow: 'var(--shadow-lg)',
                }}
              >
                <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-4 gap-5">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="p-3.5 rounded-xl border transition-colors hover:border-[var(--accent-primary)] cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                      onClick={() => {
                        setMegaMenuOpen(false);
                        navigate('shop', { category: cat.id });
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <img src={cat.image} alt={cat.name} className="w-12 h-10 rounded-lg object-cover shrink-0" />
                        <div>
                          <p className="font-display font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                            {cat.name}
                          </p>
                          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {cat.productCount} SKUs
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {cat.subcategories.map((sub) => (
                          <span
                            key={sub}
                            onClick={(e) => {
                              e.stopPropagation();
                              setMegaMenuOpen(false);
                              navigate('shop', { category: cat.id, subcategory: sub });
                            }}
                            className="text-[11px] px-2 py-0.5 rounded hover:underline"
                            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </nav>

        {/* Mobile Quick Search Bar */}
        <div className="md:hidden px-4 pb-2.5">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-3" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search laptops, printers, GPUs, SKU..."
              className="w-full h-9 pl-9 pr-16 rounded-lg text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
            <button
              type="submit"
              className="absolute right-1 h-7 px-2.5 rounded-md text-[11px] font-semibold text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Go
            </button>
          </form>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/55 backdrop-blur-[2px] no-print" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="w-80 max-w-[85vw] h-full overflow-y-auto p-5 flex flex-col gap-5"
            style={{ backgroundColor: 'var(--bg-surface)', borderRight: '1px solid var(--border-subtle)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <BrandLogo />
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={toggleCustomerMode}
                className="p-2.5 rounded-xl border text-xs font-semibold text-left"
                style={{
                  borderColor: customerMode === 'b2b' ? 'var(--accent-secondary)' : 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-subtle)',
                }}
              >
                <span className="block text-[10px]" style={{ color: 'var(--text-muted)' }}>Pricing Mode</span>
                {customerMode === 'b2b' ? 'B2B (Excl GST)' : 'Retail (Incl GST)'}
              </button>
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl border text-xs font-semibold text-left"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
              >
                <span className="block text-[10px]" style={{ color: 'var(--text-muted)' }}>Appearance</span>
                {theme === 'light' ? 'Light Theme' : 'Dark Theme'}
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider px-2 pb-1" style={{ color: 'var(--text-muted)' }}>
                Hardware Categories
              </p>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('shop', { category: 'all' });
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium hover:bg-[var(--bg-subtle)]"
              >
                All Hardware Catalog
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('shop', { category: cat.id });
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-[var(--bg-subtle)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t space-y-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
              {[
                { label: 'Bulk / B2B Quote Request', v: 'bulk-order' as const },
                { label: 'Product Comparison', v: 'compare' as const },
                { label: 'Track Order', v: 'track-order' as const },
                { label: 'Customer Dashboard', v: 'dashboard' as const },
                { label: 'Design System Showcase', v: 'design-system' as const },
                { label: 'Admin Panel', v: 'admin' as const },
              ].map((item) => (
                <button
                  key={item.v}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(item.v);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium hover:bg-[var(--bg-subtle)]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t h-16 px-2 grid grid-cols-5 items-center no-print"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: '0 -4px 16px rgba(0,0,0,0.08)',
        }}
      >
        {[
          { label: 'Home', icon: Home, target: 'home' as const },
          { label: 'Shop', icon: SlidersHorizontal, target: 'shop' as const },
          { label: 'Bulk B2B', icon: Building2, target: 'bulk-order' as const },
          { label: 'Cart', icon: ShoppingBag, target: 'cart' as const, badge: cartCount },
          { label: 'Account', icon: User, target: 'dashboard' as const },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = view === tab.target;
          return (
            <button
              key={tab.label}
              onClick={() => navigate(tab.target)}
              className="relative flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer"
              style={{ color: active ? 'var(--accent-primary)' : 'var(--text-muted)' }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className="absolute top-0.5 right-3 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
