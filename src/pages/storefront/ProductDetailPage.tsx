import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  Check,
  FileText,
  Heart,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  computeUnitPriceExclGst,
  formatINR,
  getStockStatus,
} from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ProductCard } from '../../components/ui/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    customerMode,
    toggleCustomerMode,
    addToCart,
    navigate,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    recentlyViewedIds,
    user,
    addProductReview,
    subscribeStockAlert,
    pushToast,
  } = useApp();

  const product = products.find((p) => p.id === selectedProductId) ?? products[0];

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants?.options[0].name
  );
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'bulk' | 'reviews'>('overview');
  const [pincode, setPincode] = useState('');
  const [pincodeChecked, setPincodeChecked] = useState<string | null>(null);
  const [notifyEmail, setNotifyEmail] = useState(user.email);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  const stockStatus = getStockStatus(product);
  const variantDelta = product.variants?.options.find((o) => o.name === selectedVariant)?.priceDelta ?? 0;
  const { unitExclGst, discountPercent, tier } = computeUnitPriceExclGst(
    product.priceExclGst,
    variantDelta,
    product.bulkTiers,
    qty
  );
  const unitInclGst = Math.round(unitExclGst * (1 + product.gstRate / 100));
  const gstPerUnit = unitInclGst - unitExclGst;
  const displayedUnit = customerMode === 'b2b' ? unitExclGst : unitInclGst;
  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.brand === product.brand))
    .slice(0, 4);

  const recentProducts = recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product.id, qty, selectedVariant, false);
    navigate('checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12 pb-28 md:pb-12">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
        <button onClick={() => navigate('home')} className="hover:underline cursor-pointer">
          Home
        </button>
        <span>/</span>
        <button onClick={() => navigate('shop', { category: product.categoryId })} className="hover:underline cursor-pointer capitalize">
          {product.categoryId}
        </button>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)' }}>{product.shortName}</span>
      </div>

      {/* Main Two-Column Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 min-w-0 space-y-3 lg:sticky lg:top-24">
          <div
            onClick={() => setZoomOpen(true)}
            className="relative aspect-[4/3] rounded-3xl overflow-hidden border cursor-zoom-in group"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
          >
            <img
              src={product.images[activeImgIdx] ?? product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              {product.badge && <Badge tone="primary">{product.badge}</Badge>}
              {discountPercent > 0 && <Badge tone="teal">Bulk -{discountPercent}% Active</Badge>}
            </div>
            <div
              className="absolute bottom-4 right-4 px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 backdrop-blur-md"
              style={{ backgroundColor: 'rgba(15, 23, 42, 0.72)', color: '#fff' }}
            >
              <ZoomIn className="w-3.5 h-3.5" />
              Click to Zoom
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImgIdx(i)}
                  className="aspect-[4/3] rounded-xl overflow-hidden border-2 cursor-pointer transition-all"
                  style={{
                    borderColor: activeImgIdx === i ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Buying Console */}
        <div className="lg:col-span-6 min-w-0 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
                  {product.brand}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <span className="font-mono-num" style={{ color: 'var(--text-muted)' }}>
                  SKU: {product.sku} · HSN: {product.hsnCode}
                </span>
              </div>
              {stockStatus === 'in-stock' && <Badge tone="success" dot>In Stock ({product.stock} ready)</Badge>}
              {stockStatus === 'low-stock' && <Badge tone="warning" dot>Low Stock ({product.stock} left)</Badge>}
              {stockStatus === 'out-of-stock' && <Badge tone="danger" dot>Out of Stock</Badge>}
            </div>

            <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--text-primary)' }}>
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <div className="flex items-center gap-1 font-semibold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
                <span style={{ color: 'var(--text-muted)' }}>({product.reviewCount} verified reviews)</span>
              </div>
              <span style={{ color: 'var(--border-strong)' }}>|</span>
              <span className="flex items-center gap-1" style={{ color: 'var(--accent-secondary)' }}>
                <FileText className="w-3.5 h-3.5" />
                18% GST Input Tax Credit Eligible
              </span>
            </div>
          </div>

          {/* Pricing Box + B2B/B2C Toggle */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono-num font-extrabold text-3xl" style={{ color: 'var(--text-primary)' }}>
                    {formatINR(displayedUnit)}
                  </span>
                  <span className="font-mono-num text-sm line-through" style={{ color: 'var(--text-muted)' }}>
                    {formatINR(product.mrpInclGst)}
                  </span>
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {customerMode === 'b2b'
                    ? `Excl. ${product.gstRate}% GST (${formatINR(unitInclGst)} incl. GST)`
                    : `Incl. ${product.gstRate}% GST (Base ${formatINR(unitExclGst)} + ${formatINR(gstPerUnit)} GST)`}
                </p>
              </div>
              <button
                onClick={toggleCustomerMode}
                className="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer"
                style={{
                  borderColor: 'var(--accent-secondary)',
                  backgroundColor: 'var(--accent-secondary-soft)',
                  color: 'var(--accent-secondary)',
                }}
              >
                {customerMode === 'b2b' ? 'Switch to Retail (Incl. GST)' : 'View B2B Price (Excl. GST)'}
              </button>
            </div>

            {tier && discountPercent > 0 && (
              <div
                className="px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between"
                style={{ backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}
              >
                <span>Applied Tier: {tier.label}</span>
                <span className="font-mono-num font-bold">-{discountPercent}% per unit</span>
              </div>
            )}
          </div>

          {/* Variants */}
          {product.variants && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {product.variants.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.options.map((opt) => {
                  const active = selectedVariant === opt.name;
                  return (
                    <button
                      key={opt.name}
                      onClick={() => setSelectedVariant(opt.name)}
                      className="px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all"
                      style={{
                        borderColor: active ? 'var(--accent-primary)' : 'var(--border-strong)',
                        backgroundColor: active ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                      }}
                    >
                      {opt.name} {opt.priceDelta > 0 ? `(+${formatINR(opt.priceDelta)})` : opt.priceDelta < 0 ? `(${formatINR(opt.priceDelta)})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tiered Bulk Pricing Table (Interactive) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Quantity-Based Bulk Pricing (Click tier to apply)
              </p>
              <button
                onClick={() => navigate('bulk-order')}
                className="text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--accent-secondary)' }}
              >
                Need 50+ / Custom PO? →
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {product.bulkTiers.map((t) => {
                const isSelected = qty >= t.minQty && (t.maxQty === null || qty <= t.maxQty);
                const tierPrice = Math.round(
                  (product.priceExclGst + variantDelta) *
                    (1 - t.discountPercent / 100) *
                    (customerMode === 'b2b' ? 1 : 1 + product.gstRate / 100)
                );
                return (
                  <button
                    key={t.label}
                    onClick={() => setQty(Math.max(1, Math.min(product.stock || t.minQty, t.minQty)))}
                    className="p-2.5 rounded-xl border text-left cursor-pointer transition-all"
                    style={{
                      borderColor: isSelected ? 'var(--accent-secondary)' : 'var(--border-subtle)',
                      backgroundColor: isSelected ? 'var(--accent-secondary-soft)' : 'var(--bg-surface)',
                    }}
                  >
                    <p className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {t.minQty}
                      {t.maxQty ? `–${t.maxQty}` : '+'} units
                    </p>
                    <p className="font-mono-num font-bold text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>
                      {formatINR(tierPrice)}
                    </p>
                    <p className="text-[10px] font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                      {t.discountPercent > 0 ? `Save ${t.discountPercent}%` : 'Base Price'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Actions */}
          {stockStatus === 'out-of-stock' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!notifyEmail.includes('@')) {
                  pushToast({ type: 'error', title: 'Enter a valid email for restock notification' });
                  return;
                }
                subscribeStockAlert(product.id, notifyEmail);
              }}
              className="surface-card rounded-2xl p-4 space-y-2.5"
            >
              <p className="text-xs font-semibold" style={{ color: 'var(--status-danger)' }}>
                Currently Out of Stock · {product.deliveryEta}
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.value)}
                  placeholder="Enter email for restock alert..."
                  className="flex-1 h-9 px-3 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                />
                <Button type="submit" size="sm" variant="teal">
                  Notify Me
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div
                className="inline-flex items-center h-11 rounded-xl border"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
              >
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-full flex items-center justify-center cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono-num font-bold text-sm">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="w-10 h-full flex items-center justify-center cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <Button
                size="lg"
                className="flex-1 min-w-[160px]"
                leftIcon={<ShoppingBag className="w-4 h-4" />}
                onClick={() => addToCart(product.id, qty, selectedVariant)}
              >
                Add to Cart · {formatINR(displayedUnit * qty)}
              </Button>

              <Button size="lg" variant="teal" onClick={handleBuyNow}>
                Buy Now
              </Button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <button
              onClick={() => toggleWishlist(product.id)}
              className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:underline"
              style={{ color: isWishlisted ? 'var(--status-danger)' : 'var(--text-secondary)' }}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              {isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
            </button>
            <span style={{ color: 'var(--border-strong)' }}>|</span>
            <button
              onClick={() => toggleCompare(product.id)}
              className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:underline"
              style={{ color: isCompared ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
            >
              <ArrowLeftRight className="w-4 h-4" />
              {isCompared ? 'Added to Compare' : 'Compare Specs'}
            </button>
            <span style={{ color: 'var(--border-strong)' }}>|</span>
            <button
              onClick={() => navigate('bulk-order')}
              className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:underline"
              style={{ color: 'var(--accent-secondary)' }}
            >
              <Building2 className="w-4 h-4" />
              Request Formal Bulk Quote
            </button>
          </div>

          {/* Delivery Estimator, Warranty & Return Info */}
          <div className="surface-card rounded-2xl p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                Check Delivery Pincode:
              </span>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                className="w-24 h-7 px-2 rounded-md border font-mono-num text-xs outline-none"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-canvas)' }}
              />
              <Button
                size="xs"
                variant="secondary"
                onClick={() => {
                  if (pincode.length !== 6) {
                    pushToast({ type: 'error', title: 'Enter 6-digit Indian Pincode' });
                    return;
                  }
                  setPincodeChecked(`Estimated delivery in 2–3 business days to ${pincode} · Free Insured Courier`);
                }}
              >
                Check
              </Button>
            </div>
            {pincodeChecked && (
              <p className="flex items-center gap-1.5 font-medium" style={{ color: 'var(--status-success)' }}>
                <Truck className="w-3.5 h-3.5 shrink-0" />
                {pincodeChecked}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
              <p className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                {product.warranty}
              </p>
              <p className="flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                {product.returnWindow}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Tabs */}
      <section className="surface-card rounded-2xl overflow-hidden">
        <div className="flex overflow-x-auto border-b px-4 gap-2" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
          {[
            { id: 'overview', label: 'Overview & Highlights' },
            { id: 'specs', label: 'Technical Specifications' },
            { id: 'bulk', label: 'Bulk & GST Billing Info' },
            { id: 'reviews', label: `Customer Reviews (${product.reviews.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className="px-4 py-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 cursor-pointer transition-colors"
              style={{
                borderColor: activeTab === t.id ? 'var(--accent-primary)' : 'transparent',
                color: activeTab === t.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-4 max-w-3xl">
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {product.summary}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {product.highlights.map((h) => (
                  <div key={h} className="flex items-start gap-2.5 p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                    <span className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {h}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="divide-y max-w-4xl" style={{ borderColor: 'var(--border-subtle)' }}>
              {product.specs.map((spec) => (
                <div key={spec.label} className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                  <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {spec.label}
                  </span>
                  <span className="sm:col-span-2 font-medium" style={{ color: 'var(--text-primary)' }}>
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'bulk' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 text-sm">
                <h4 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                  GST Tax Credit & HSN Compliance
                </h4>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Every unit is billed under HSN <strong>{product.hsnCode}</strong> at {product.gstRate}% GST. Business
                  buyers entering a valid 15-character GSTIN receive an automated e-Invoice eligible for 100% Input Tax
                  Credit (CGST 9% + SGST 9% in Telangana, or IGST 18% inter-state).
                </p>
              </div>
              <div className="space-y-2 text-sm">
                <h4 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                  Corporate Fleet & Proforma Options
                </h4>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Ordering 5 or more units? Use our Bulk Order Builder to lock tiered wholesale pricing, attach a PO,
                  or pay via Corporate NEFT/RTGS.
                </p>
                <Button size="sm" variant="teal" onClick={() => navigate('bulk-order')}>
                  Open Bulk Quote Builder
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!revTitle.trim() || !revComment.trim()) return;
                  addProductReview(product.id, {
                    author: user.isAuthenticated ? user.name : 'Verified Guest',
                    company: user.companyName || undefined,
                    verifiedBuyer: user.isAuthenticated,
                    isB2B: user.accountType === 'Business (B2B)',
                    rating: revRating,
                    title: revTitle.trim(),
                    comment: revComment.trim(),
                  });
                  setRevTitle('');
                  setRevComment('');
                }}
                className="p-4 rounded-xl border space-y-3"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="font-display font-bold text-sm">Write a Product Review</h4>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRevRating(n)}
                        className="cursor-pointer p-0.5"
                      >
                        <Star className={`w-4 h-4 ${n <= revRating ? 'fill-amber-400 text-amber-400' : 'text-gray-400'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Review headline..."
                  className="w-full h-9 px-3 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                />
                <textarea
                  rows={2}
                  required
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share build quality, thermals, or GST delivery experience..."
                  className="w-full p-3 rounded-lg border text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                />
                <Button type="submit" size="sm">Publish Review</Button>
              </form>

              {product.reviews.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  No reviews yet — be the first to review this hardware!
                </p>
              ) : (
                product.reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl border space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{rev.author}</span>
                        {rev.isB2B && <Badge tone="teal">Verified B2B Buyer</Badge>}
                        {rev.company && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>· {rev.company}</span>}
                      </div>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="font-semibold text-sm">{rev.title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl" style={{ color: 'var(--text-primary)' }}>
            Related & Recommended Hardware
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl" style={{ color: 'var(--text-primary)' }}>
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Add-to-Cart Bar */}
      <div
        className="md:hidden fixed bottom-16 left-0 right-0 z-30 px-3 py-2.5 border-t flex items-center justify-between gap-2 max-w-full"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
      >
        <div className="min-w-0">
          <p className="font-mono-num font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
            {formatINR(displayedUnit * qty)}
          </p>
          <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
            {customerMode === 'b2b' ? 'Excl. GST' : 'Incl. GST'} · {qty} unit(s)
          </p>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <Button size="sm" disabled={stockStatus === 'out-of-stock'} onClick={() => addToCart(product.id, qty, selectedVariant)}>
            Add to Cart
          </Button>
          <Button size="sm" variant="teal" disabled={stockStatus === 'out-of-stock'} onClick={handleBuyNow}>
            Buy Now
          </Button>
        </div>
      </div>

      {/* Image Zoom Modal */}
      <Modal open={zoomOpen} onClose={() => setZoomOpen(false)} title={product.shortName} subtitle={`SKU: ${product.sku}`} maxWidth="xl">
        <div className="space-y-4">
          <img
            src={product.images[activeImgIdx] ?? product.images[0]}
            alt={product.name}
            className="w-full max-h-[65vh] object-contain rounded-xl"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          />
        </div>
      </Modal>
    </div>
  );
};
