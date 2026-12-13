import React, { useState } from 'react';
import { ArrowRight, Building2, Heart, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeUnitPriceExclGst, formatINR } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyAndLoadingStates';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    updateCartQty,
    removeFromCart,
    toggleWishlist,
    cartTotals,
    appliedCouponCode,
    applyCoupon,
    removeCoupon,
    customerMode,
    toggleCustomerMode,
    navigate,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          icon={<ShoppingBag className="w-7 h-7" />}
          title="Your Shopping Cart is Empty"
          description="Explore business laptops, custom AI workstations, monitors, printers, and networking hardware."
          actionLabel="Continue Shopping"
          onAction={() => navigate('shop', { category: 'all' })}
          secondaryLabel="Launch Bulk B2B Builder"
          onSecondaryAction={() => navigate('bulk-order')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
            Shopping & Procurement Cart
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {cart.reduce((s, i) => s + i.quantity, 0)} items · Automatic volume tier discounts & 18% GST calculation
          </p>
        </div>

        <button
          onClick={toggleCustomerMode}
          className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer"
          style={{
            borderColor: customerMode === 'b2b' ? 'var(--accent-secondary)' : 'var(--border-strong)',
            backgroundColor: customerMode === 'b2b' ? 'var(--accent-secondary-soft)' : 'var(--bg-surface)',
            color: customerMode === 'b2b' ? 'var(--accent-secondary)' : 'var(--text-primary)',
          }}
        >
          <Building2 className="w-4 h-4" />
          {customerMode === 'b2b' ? 'B2B GST Input Credit View' : 'Retail (Incl. GST) View'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left: Line Items */}
        <div className="lg:col-span-8 min-w-0 space-y-4">
          {cart.map((item) => {
            const prod = products.find((p) => p.id === item.productId);
            if (!prod) return null;
            const delta = prod.variants?.options.find((o) => o.name === item.selectedVariant)?.priceDelta ?? 0;
            const { unitExclGst, discountPercent } = computeUnitPriceExclGst(
              prod.priceExclGst,
              delta,
              prod.bulkTiers,
              item.quantity
            );
            const lineExclGst = unitExclGst * item.quantity;
            const lineInclGst = Math.round(lineExclGst * (1 + prod.gstRate / 100));

            return (
              <div
                key={`${item.productId}-${item.selectedVariant ?? ''}`}
                className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
              >
                <img
                  src={prod.images[0]}
                  alt={prod.shortName}
                  className="w-full sm:w-32 aspect-[4/3] rounded-xl object-cover shrink-0 cursor-pointer"
                  onClick={() => navigate('product', { productId: prod.id })}
                />

                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
                        {prod.brand} · SKU {prod.sku}
                      </p>
                      <h3
                        onClick={() => navigate('product', { productId: prod.id })}
                        className="font-display font-bold text-base cursor-pointer hover:underline mt-0.5"
                      >
                        {prod.name}
                      </h3>
                      {item.selectedVariant && (
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          Configuration: {item.selectedVariant}
                        </p>
                      )}
                      {discountPercent > 0 && (
                        <Badge tone="teal" className="mt-1.5">
                          -{discountPercent}% Bulk Tier Applied
                        </Badge>
                      )}
                    </div>

                    <div className="sm:text-right">
                      <p className="font-mono-num font-extrabold text-lg">
                        {formatINR(customerMode === 'b2b' ? lineExclGst : lineInclGst)}
                      </p>
                      <p className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                        {formatINR(unitExclGst)} / unit Excl. GST
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div
                      className="inline-flex items-center rounded-xl border h-9"
                      style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-canvas)' }}
                    >
                      <button
                        onClick={() => updateCartQty(prod.id, item.quantity - 1, item.selectedVariant)}
                        className="w-9 h-full flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center font-mono-num font-bold text-xs">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(prod.id, Math.min(prod.stock, item.quantity + 1), item.selectedVariant)}
                        className="w-9 h-full flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <button
                        onClick={() => {
                          toggleWishlist(prod.id);
                          removeFromCart(prod.id, item.selectedVariant);
                        }}
                        className="flex items-center gap-1 font-medium cursor-pointer hover:underline"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <Heart className="w-3.5 h-3.5" /> Move to Wishlist
                      </button>
                      <button
                        onClick={() => removeFromCart(prod.id, item.selectedVariant)}
                        className="flex items-center gap-1 font-medium cursor-pointer hover:underline"
                        style={{ color: 'var(--status-danger)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="flex justify-between items-center pt-2">
            <Button variant="outline" onClick={() => navigate('shop', { category: 'all' })}>
              ← Continue Shopping
            </Button>
            <Button variant="ghost" onClick={() => navigate('bulk-order')}>
              Convert to Formal Bulk RFQ →
            </Button>
          </div>
        </div>

        {/* Right: Order & Coupon Breakdown */}
        <aside className="lg:col-span-4 min-w-0 surface-card rounded-2xl p-5 sm:p-6 space-y-5 sticky top-24">
          <h2 className="font-display font-bold text-lg">Price Breakdown</h2>

          {/* Coupon Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
              <Tag className="w-3.5 h-3.5" /> Apply Promo or B2B Coupon
            </label>
            {appliedCouponCode ? (
              <div
                className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold"
                style={{ backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}
              >
                <span>Code {appliedCouponCode} Active</span>
                <button onClick={removeCoupon} className="cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Try VRK10 or B2B5000"
                  className="flex-1 h-9 px-3 rounded-lg border text-xs uppercase outline-none"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                />
                <Button size="sm" variant="secondary" onClick={() => applyCoupon(couponInput)}>
                  Apply
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-2 text-xs pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>Base Subtotal (Excl. GST)</span>
              <span className="font-mono-num">{formatINR(cartTotals.subtotalExclGst)}</span>
            </div>
            {cartTotals.bulkSavingsExclGst > 0 && (
              <div className="flex justify-between" style={{ color: 'var(--accent-secondary)' }}>
                <span>Quantity Tier Savings</span>
                <span className="font-mono-num">-{formatINR(cartTotals.bulkSavingsExclGst)}</span>
              </div>
            )}
            {cartTotals.couponDiscount > 0 && (
              <div className="flex justify-between" style={{ color: 'var(--status-success)' }}>
                <span>Coupon Discount ({appliedCouponCode})</span>
                <span className="font-mono-num">-{formatINR(cartTotals.couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>GST @ 18% (ITC Eligible)</span>
              <span className="font-mono-num">{formatINR(cartTotals.gstAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>Insured Delivery</span>
              <span className="font-mono-num">
                {cartTotals.deliveryCharge === 0 ? 'FREE' : formatINR(cartTotals.deliveryCharge)}
              </span>
            </div>
            <div
              className="flex justify-between font-bold text-base pt-3 border-t"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            >
              <span>Total Payable</span>
              <span className="font-mono-num">{formatINR(cartTotals.totalPayable)}</span>
            </div>
          </div>

          <Button fullWidth size="lg" rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => navigate('checkout')}>
            Proceed to Checkout
          </Button>
        </aside>
      </div>
    </div>
  );
};
