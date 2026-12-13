import React from 'react';
import { ArrowLeftRight, Heart, Layers, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { computeDisplayPrice, formatINR, getStockStatus } from '../../utils/format';
import { Badge } from './Badge';
import { Button } from './Button';

interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, layout = 'grid' }) => {
  const {
    customerMode,
    navigate,
    addToCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    user,
    subscribeStockAlert,
  } = useApp();

  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const stockStatus = getStockStatus(product);

  const displayPrice = computeDisplayPrice(product.priceExclGst, product.gstRate, customerMode);
  const inclGstPrice = Math.round(product.priceExclGst * (1 + product.gstRate / 100));
  const discountPct = Math.max(0, Math.round(((product.mrpInclGst - inclGstPrice) / product.mrpInclGst) * 100));
  const maxBulkDiscount = Math.max(...product.bulkTiers.map((t) => t.discountPercent));

  const badgeTone = (() => {
    switch (product.badge) {
      case 'Enterprise Choice':
        return 'primary';
      case 'New Arrival':
        return 'teal';
      case 'Deal':
        return 'warning';
      case 'Trending':
        return 'info';
      default:
        return 'neutral';
    }
  })();

  const handleOpen = () => navigate('product', { productId: product.id });

  if (layout === 'list') {
    return (
      <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5 transition-all hover:border-[var(--border-strong)]">
        <div
          onClick={handleOpen}
          className="w-full sm:w-56 aspect-[4/3] rounded-xl overflow-hidden shrink-0 cursor-pointer relative group"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {product.badge && (
            <div className="absolute top-2.5 left-2.5">
              <Badge tone={badgeTone}>{product.badge}</Badge>
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
                  {product.brand}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <span className="font-mono-num" style={{ color: 'var(--text-muted)' }}>
                  SKU: {product.sku}
                </span>
              </div>
              {stockStatus === 'in-stock' && <Badge tone="success" dot>In Stock</Badge>}
              {stockStatus === 'low-stock' && <Badge tone="warning" dot>Only {product.stock} left</Badge>}
              {stockStatus === 'out-of-stock' && <Badge tone="danger" dot>Out of Stock</Badge>}
            </div>

            <h3
              onClick={handleOpen}
              className="font-display font-bold text-base sm:text-lg mt-1.5 cursor-pointer hover:underline"
              style={{ color: 'var(--text-primary)' }}
            >
              {product.name}
            </h3>
            <p className="text-xs sm:text-sm mt-1 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
              {product.summary}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {product.highlights.slice(0, 3).map((h) => (
                <span
                  key={h}
                  className="text-[11px] px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
                >
                  {h}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono-num font-bold text-xl" style={{ color: 'var(--text-primary)' }}>
                  {formatINR(displayPrice)}
                </span>
                <span className="text-xs line-through font-mono-num" style={{ color: 'var(--text-muted)' }}>
                  {formatINR(product.mrpInclGst)}
                </span>
                {discountPct > 0 && <Badge tone="success">Save {discountPct}%</Badge>}
              </div>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {customerMode === 'b2b'
                  ? `Excl. ${product.gstRate}% GST · Eligible for Input Tax Credit`
                  : `Incl. ${product.gstRate}% GST · B2B base ${formatINR(product.priceExclGst)}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleCompare(product.id)}
                title="Compare product"
                className="h-9 px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors"
                style={{
                  borderColor: isCompared ? 'var(--accent-primary)' : 'var(--border-strong)',
                  backgroundColor: isCompared ? 'var(--accent-primary-soft)' : 'transparent',
                  color: isCompared ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                {isCompared ? 'Compared' : 'Compare'}
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                title="Save to Wishlist"
                className="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer transition-colors"
                style={{
                  borderColor: isWishlisted ? 'var(--status-danger)' : 'var(--border-strong)',
                  backgroundColor: isWishlisted ? 'var(--status-danger-bg)' : 'transparent',
                  color: isWishlisted ? 'var(--status-danger)' : 'var(--text-secondary)',
                }}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
              <Button
                size="sm"
                disabled={stockStatus === 'out-of-stock'}
                leftIcon={<ShoppingBag className="w-4 h-4" />}
                onClick={() => addToCart(product.id, 1, product.variants?.options[0].name)}
              >
                {stockStatus === 'out-of-stock' ? 'Restocking' : 'Add to Cart'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      className="surface-card rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] group"
      style={{ boxShadow: 'var(--shadow-xs)' }}
    >
      {/* Image Canvas */}
      <div
        className="relative aspect-[4/3] overflow-hidden cursor-pointer"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
        onClick={handleOpen}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />

        {/* Top Left Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && <Badge tone={badgeTone}>{product.badge}</Badge>}
          {discountPct >= 15 && <Badge tone="danger">{discountPct}% OFF</Badge>}
        </div>

        {/* Top Right Quick Actions */}
        <div
          className="absolute top-3 right-3 flex flex-col gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: isWishlisted ? 'var(--status-danger)' : 'rgba(15, 23, 42, 0.58)',
              color: '#FFFFFF',
            }}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={() => toggleCompare(product.id)}
            aria-label="Compare product"
            title={isCompared ? 'Remove from compare' : 'Add to compare'}
            className="w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: isCompared ? 'var(--accent-primary)' : 'rgba(15, 23, 42, 0.58)',
              color: '#FFFFFF',
            }}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bottom Bulk Tier Ribbon */}
        {maxBulkDiscount > 0 && (
          <div
            className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md text-[10px] font-semibold flex items-center gap-1 backdrop-blur-md"
            style={{ backgroundColor: 'rgba(13, 148, 136, 0.9)', color: '#FFFFFF' }}
          >
            <Layers className="w-3 h-3" />
            Bulk up to -{maxBulkDiscount}%
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
              {product.brand}
            </span>
            <div className="flex items-center gap-1 font-medium" style={{ color: 'var(--text-secondary)' }}>
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
              <span style={{ color: 'var(--text-muted)' }}>({product.reviewCount})</span>
            </div>
          </div>

          <h3
            onClick={handleOpen}
            className="font-display font-semibold text-[15px] leading-snug mt-1.5 line-clamp-2 cursor-pointer hover:underline"
            style={{ color: 'var(--text-primary)' }}
          >
            {product.name}
          </h3>

          <div className="flex items-center gap-2 mt-2">
            {stockStatus === 'in-stock' && <Badge tone="success" dot>In Stock</Badge>}
            {stockStatus === 'low-stock' && <Badge tone="warning" dot>Only {product.stock} left</Badge>}
            {stockStatus === 'out-of-stock' && <Badge tone="danger" dot>Out of Stock</Badge>}
            <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
              HSN {product.hsnCode}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t flex flex-col gap-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-num font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                {formatINR(displayPrice)}
              </span>
              <span className="font-mono-num text-xs line-through" style={{ color: 'var(--text-muted)' }}>
                {formatINR(product.mrpInclGst)}
              </span>
            </div>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {customerMode === 'b2b' ? `Excl. ${product.gstRate}% GST` : `Incl. ${product.gstRate}% GST`}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant={stockStatus === 'out-of-stock' ? 'secondary' : 'primary'}
              size="sm"
              fullWidth
              leftIcon={<ShoppingBag className="w-3.5 h-3.5" />}
              onClick={() => {
                if (stockStatus === 'out-of-stock') {
                  if (user.isAuthenticated && user.email) {
                    subscribeStockAlert(product.id, user.email);
                  } else {
                    handleOpen();
                  }
                } else {
                  addToCart(product.id, 1, product.variants?.options[0].name);
                }
              }}
            >
              {stockStatus === 'out-of-stock' ? 'Notify When Back' : 'Add to Cart'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleOpen}>
              Specs
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
};
