import React from 'react';
import { ArrowRight, Building2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeUnitPriceExclGst, formatINR } from '../../utils/format';
import { Button } from './Button';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    cart,
    products,
    updateCartQty,
    removeFromCart,
    cartTotals,
    customerMode,
    navigate,
  } = useApp();

  if (!isCartDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px] no-print"
      onClick={() => setIsCartDrawerOpen(false)}
    >
      <aside
        className="w-full max-w-md h-full flex flex-col"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderLeft: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-lg)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
              Procurement Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={() => setIsCartDrawerOpen(false)}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <div
                className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
              >
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                Your hardware cart is empty
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Browse laptops, custom AI workstations, monitors, and networking equipment.
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  navigate('shop', { category: 'all' });
                }}
              >
                Explore Hardware Catalog
              </Button>
            </div>
          ) : (
            cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              if (!prod) return null;
              const delta = prod.variants?.options.find((o) => o.name === item.selectedVariant)?.priceDelta ?? 0;
              const { unitExclGst, discountPercent } = computeUnitPriceExclGst(
                prod.priceExclGst,
                delta,
                prod.bulkTiers,
                item.quantity
              );
              const unitDisplay =
                customerMode === 'b2b' ? unitExclGst : Math.round(unitExclGst * (1 + prod.gstRate / 100));

              return (
                <div
                  key={`${item.productId}-${item.selectedVariant ?? ''}`}
                  className="p-3.5 rounded-xl border flex gap-3.5"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                >
                  <img
                    src={prod.images[0]}
                    alt={prod.shortName}
                    className="w-20 h-16 rounded-lg object-cover shrink-0 cursor-pointer"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('product', { productId: prod.id });
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className="font-semibold text-sm truncate cursor-pointer hover:underline"
                      style={{ color: 'var(--text-primary)' }}
                      onClick={() => {
                        setIsCartDrawerOpen(false);
                        navigate('product', { productId: prod.id });
                      }}
                    >
                      {prod.shortName}
                    </p>
                    {item.selectedVariant && (
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {item.selectedVariant}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-mono-num font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                        {formatINR(unitDisplay * item.quantity)}
                      </span>
                      {discountPercent > 0 && (
                        <span
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: 'var(--accent-secondary-soft)', color: 'var(--accent-secondary)' }}
                        >
                          -{discountPercent}% Bulk
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      <div
                        className="inline-flex items-center rounded-lg border"
                        style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
                      >
                        <button
                          onClick={() => updateCartQty(prod.id, item.quantity - 1, item.selectedVariant)}
                          className="w-7 h-7 flex items-center justify-center cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-mono-num font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQty(prod.id, Math.min(prod.stock, item.quantity + 1), item.selectedVariant)}
                          className="w-7 h-7 flex items-center justify-center cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(prod.id, item.selectedVariant)}
                        className="text-xs flex items-center gap-1 cursor-pointer hover:underline"
                        style={{ color: 'var(--status-danger)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div
            className="p-5 border-t space-y-3"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
          >
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>Taxable Value (Excl. GST)</span>
                <span className="font-mono-num">{formatINR(cartTotals.subtotalExclGst - cartTotals.bulkSavingsExclGst)}</span>
              </div>
              {cartTotals.bulkSavingsExclGst > 0 && (
                <div className="flex justify-between" style={{ color: 'var(--accent-secondary)' }}>
                  <span>Bulk Tier Savings</span>
                  <span className="font-mono-num">-{formatINR(cartTotals.bulkSavingsExclGst)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>GST (18% Input Credit Eligible)</span>
                <span className="font-mono-num">{formatINR(cartTotals.gstAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-2 border-t" style={{ borderColor: 'var(--border-strong)' }}>
                <span>Total Payable</span>
                <span className="font-mono-num">{formatINR(cartTotals.totalPayable)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  navigate('cart');
                }}
              >
                View Cart
              </Button>
              <Button
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  navigate('checkout');
                }}
              >
                Checkout
              </Button>
            </div>
            <button
              onClick={() => {
                setIsCartDrawerOpen(false);
                navigate('bulk-order');
              }}
              className="w-full text-xs font-medium flex items-center justify-center gap-1.5 py-1.5 cursor-pointer hover:underline"
              style={{ color: 'var(--accent-secondary)' }}
            >
              <Building2 className="w-3.5 h-3.5" />
              Ordering 5+ units? Request Formal GST Proforma Quote
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
