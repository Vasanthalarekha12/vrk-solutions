import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Cpu,
  FileCheck2,
  Headphones,
  Layers,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeDisplayPrice, formatINR } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ProductCard } from '../../components/ui/ProductCard';

type ShowcaseTab = 'featured' | 'bestsellers' | 'new' | 'trending';

export const HomePage: React.FC = () => {
  const { products, categories, brands, banners, customerMode, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');

  const showcasedProducts = useMemo(() => {
    switch (activeTab) {
      case 'bestsellers':
        return products.filter((p) => p.isBestSeller || p.badge === 'Best Seller').slice(0, 4);
      case 'new':
        return products.filter((p) => p.isNewArrival || p.badge === 'New Arrival').slice(0, 4);
      case 'trending':
        return products.filter((p) => p.isTrending || p.badge === 'Trending').slice(0, 4);
      default:
        return products.filter((p) => p.isFeatured).slice(0, 4);
    }
  }, [activeTab, products]);

  const dealProducts = useMemo(() => products.slice(0, 3), [products]);
  const midBanners = banners.filter((b) => b.placement === 'mid-promo' && b.active);
  const heroFlagship = products[0];

  return (
    <div className="space-y-16 pb-8">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
        <div className="absolute inset-0 vrk-grid-bg opacity-35 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-14 lg:py-16 relative grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-strong)', color: 'var(--accent-primary)' }}>
              <Sparkles className="w-3.5 h-3.5" />
              B2B & Retail IT Hardware
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[44px] leading-[1.1]" style={{ color: 'var(--text-primary)' }}>
              Enterprise IT Hardware,{' '}
              <span style={{ color: 'var(--accent-primary)' }}>Built to Perform.</span>
            </h1>

            <p className="text-sm sm:text-base max-w-lg" style={{ color: 'var(--text-secondary)' }}>
              Laptops, AI workstations, printers & networking with volume pricing and instant GST invoices.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => navigate('shop', { category: 'all' })}>
                Shop Catalog
              </Button>
              <Button size="lg" variant="teal" leftIcon={<Building2 className="w-4 h-4" />} onClick={() => navigate('bulk-order')}>
                Bulk / B2B Quote
              </Button>
            </div>

            {/* Key Metrics Row */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t max-w-md" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <p className="font-mono-num font-bold text-lg sm:text-xl" style={{ color: 'var(--text-primary)' }}>
                  18% GST
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Tax Invoices
                </p>
              </div>
              <div>
                <p className="font-mono-num font-bold text-lg sm:text-xl" style={{ color: 'var(--accent-secondary)' }}>
                  Up to 16%
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Bulk Savings
                </p>
              </div>
              <div>
                <p className="font-mono-num font-bold text-lg sm:text-xl" style={{ color: 'var(--text-primary)' }}>
                  24-Hr
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Metro Dispatch
                </p>
              </div>
            </div>
          </div>

          {/* Right Hero Showcase Card */}
          <div className="lg:col-span-6 min-w-0">
            <div
              className="rounded-3xl overflow-hidden border relative group"
              style={{
                borderColor: 'var(--border-strong)',
                boxShadow: 'var(--shadow-lg)',
                backgroundColor: 'var(--bg-canvas)',
              }}
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src="/images/hero-hardware.jpg"
                  alt="VRK Solutions Flagship Enterprise Laptop and Workstation"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              {heroFlagship && (
                <div
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge tone="primary">Flagship Pick</Badge>
                      <span className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                        {heroFlagship.sku}
                      </span>
                    </div>
                    <p className="font-display font-bold text-sm sm:text-base mt-1 truncate" style={{ color: 'var(--text-primary)' }}>
                      {heroFlagship.name}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="sm:text-right">
                      <p className="font-mono-num font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                        {formatINR(computeDisplayPrice(heroFlagship.priceExclGst, heroFlagship.gstRate, customerMode))}
                      </p>
                      <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {customerMode === 'b2b' ? 'Excl. 18% GST' : 'Incl. 18% GST'}
                      </p>
                    </div>
                    <Button size="sm" onClick={() => navigate('product', { productId: heroFlagship.id })}>
                      Configure
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST & SERVICE INDICATORS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: FileCheck2, title: 'GST Billing', desc: 'HSN tax invoices' },
            { icon: Truck, title: 'Free Delivery', desc: 'Insured above ₹25k' },
            { icon: Cpu, title: '72-Hr Burn-In', desc: 'Tested workstations' },
            { icon: ShieldCheck, title: 'OEM Warranty', desc: 'Official India support' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="surface-card rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xs sm:text-sm" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </h3>
                  <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Shop by Category
            </h2>
          </div>
          <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => navigate('shop', { category: 'all' })}>
            All Categories
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
          {categories.filter((c) => c.active).map((cat) => (
            <button
              key={cat.id}
              onClick={() => navigate('shop', { category: cat.id })}
              className="surface-card rounded-2xl overflow-hidden text-left group transition-all hover:-translate-y-0.5 hover:border-[var(--accent-primary)] cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                <h3 className="font-display font-bold text-sm sm:text-[15px]" style={{ color: 'var(--text-primary)' }}>
                  {cat.name}
                </h3>
                <div className="flex items-center justify-between mt-2 text-[11px] font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  <span>{cat.productCount} SKUs</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. FEATURED / BEST-SELLING / NEW ARRIVALS / TRENDING TABS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
            Featured Hardware
          </h2>

          <div
            className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl border w-full sm:w-auto gap-1"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
          >
            {(
              [
                { id: 'featured', label: 'Featured' },
                { id: 'bestsellers', label: 'Best Sellers' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'trending', label: 'Trending' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: active ? 'var(--shadow-xs)' : 'none',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {showcasedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. PROMOTIONAL BANNERS (LIVE FROM ADMIN) */}
      {midBanners.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {midBanners.map((banner, idx) => (
            <div
              key={banner.id}
              className="rounded-3xl p-6 sm:p-8 border flex flex-col justify-between gap-6 relative overflow-hidden"
              style={{
                backgroundColor: idx % 2 === 0 ? 'var(--bg-surface)' : 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div className="space-y-3">
                <Badge tone={idx % 2 === 0 ? 'teal' : 'primary'}>{banner.badge}</Badge>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl leading-snug" style={{ color: 'var(--text-primary)' }}>
                  {banner.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {banner.subtitle}
                </p>
              </div>
              <div>
                <Button
                  variant={idx % 2 === 0 ? 'teal' : 'primary'}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => navigate(banner.targetView, { category: banner.targetCategory })}
                >
                  {banner.ctaLabel}
                </Button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 6. SPECIAL OFFERS & VOLUME DEALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          className="rounded-3xl p-6 sm:p-8 border space-y-6"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Badge tone="warning">Limited Allocation</Badge>
                <span className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                  Use code <strong style={{ color: 'var(--text-primary)' }}>VRK10</strong> or <strong style={{ color: 'var(--text-primary)' }}>B2B5000</strong>
                </span>
              </div>
              <h2 className="font-display font-extrabold text-2xl mt-1.5" style={{ color: 'var(--text-primary)' }}>
                Special Offers & Business Bundles
              </h2>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('shop', { category: 'all' })}>
              All Deals
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {dealProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. DEDICATED B2B BULK ORDER & GST SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          className="rounded-3xl p-5 sm:p-8 border grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          style={{
            backgroundColor: 'var(--bg-inverse)',
            color: 'var(--text-inverse)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div className="lg:col-span-7 min-w-0 space-y-3">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
              style={{ backgroundColor: 'rgba(20, 184, 166, 0.18)', color: '#2dd4bf' }}
            >
              <Layers className="w-3.5 h-3.5" />
              B2B Bulk Desk
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
              Bulk Hardware & Corporate Rollouts
            </h2>
            <p className="text-sm opacity-85 max-w-xl">
              Automated tiered wholesale discounts with instant GST Input Tax Credit invoices.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
              {['5–19 Units: 6% Off', '20–49 Units: 11% Off', '50+ Units: 16% Off'].map((tier) => (
                <div key={tier} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>{tier}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 min-w-0 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
            <Button size="lg" variant="teal" rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => navigate('bulk-order')}>
              Build Bulk Quote
            </Button>
            <Button
              size="md"
              variant="outline"
              style={{ borderColor: 'rgba(255,255,255,0.28)', color: '#ffffff' }}
              onClick={() => navigate('contact')}
            >
              Contact B2B Desk
            </Button>
          </div>
        </div>
      </section>

      {/* 8. POPULAR AUTHORIZED BRANDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Authorized Hardware Partners
            </p>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl mt-0.5" style={{ color: 'var(--text-primary)' }}>
              Popular Enterprise Brands
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {brands.filter((b) => b.active).map((brand) => (
            <button
              key={brand.id}
              onClick={() => navigate('search', { query: brand.name })}
              className="surface-card rounded-xl p-4 text-left hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
            >
              <p className="font-display font-extrabold text-base" style={{ color: 'var(--text-primary)' }}>
                {brand.name}
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {brand.categoryFocus}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 9. CUSTOMER REVIEWS & SUPPORT BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {[
          {
            quote: 'Delivered 25 ThinkPad X1 units with GST invoices in 36 hours. Zero DOA.',
            author: 'Raghavendra Rao',
            role: 'VP IT, Deccan FinTech',
          },
          {
            quote: '4 custom Threadripper RTX 4090 workstations arrived pre-tested with thermal logs.',
            author: 'Dr. Vikramaditya Nair',
            role: 'Principal Scientist, MedVision AI',
          },
        ].map((t) => (
          <div key={t.author} className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              "{t.quote}"
            </p>
            <div>
              <p className="font-display font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                {t.author}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {t.role}
              </p>
            </div>
          </div>
        ))}

        {/* Support Card */}
        <div
          className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-4"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}>
              <Headphones className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
              Hardware Support
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Workstation specs, network sizing & bulk pricing.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => navigate('contact')}>
              Contact Us
            </Button>
            <Button size="sm" variant="outline" leftIcon={<Award className="w-3.5 h-3.5" />} onClick={() => navigate('faq')}>
              FAQs
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
