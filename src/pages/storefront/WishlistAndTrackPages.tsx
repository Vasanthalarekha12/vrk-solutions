import React, { useState } from 'react';
import { CheckCircle2, Heart, Package, Search, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyAndLoadingStates';
import { ProductCard } from '../../components/ui/ProductCard';

export const WishlistPage: React.FC = () => {
  const { wishlist, products, navigate } = useApp();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Saved Hardware Wishlist</h1>
        <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          {saved.length} saved items ready for retail or B2B procurement
        </p>
      </div>

      {saved.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-6 h-6" />}
          title="Your Wishlist is Empty"
          description="Save laptops, workstations, or components to track pricing and availability."
          actionLabel="Browse Hardware"
          onAction={() => navigate('shop', { category: 'all' })}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export const TrackOrderPage: React.FC = () => {
  const { orders, setActiveInvoiceOrder } = useApp();
  const [query, setQuery] = useState(orders[0]?.id ?? 'VRK-2026-8412');

  const matched = orders.find(
    (o) =>
      o.id.toLowerCase() === query.trim().toLowerCase() ||
      o.trackingId.toLowerCase() === query.trim().toLowerCase()
  );

  const steps = ['Confirmed', 'Packed', 'Shipped', 'Delivered'] as const;
  const activeStepIdx = matched ? Math.max(0, steps.indexOf(matched.status as (typeof steps)[number])) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Track Your Shipment</h1>
        <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
          Enter your VRK Order ID (e.g., <span className="font-mono-num">VRK-2026-8412</span>) or Courier Tracking ID.
        </p>
      </div>

      <div className="surface-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 absolute left-3.5" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="VRK-2026-8412"
            className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm font-mono-num outline-none"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {orders.slice(0, 3).map((o) => (
            <button
              key={o.id}
              onClick={() => setQuery(o.id)}
              className="px-3 py-2 rounded-lg text-xs font-mono-num border cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
            >
              {o.id}
            </button>
          ))}
        </div>
      </div>

      {!matched ? (
        <EmptyState
          icon={<Truck className="w-6 h-6" />}
          title="No Matching Order Found"
          description="Check the order ID from your confirmation email or click one of the sample orders above."
        />
      ) : (
        <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num font-extrabold text-lg">{matched.id}</span>
                <Badge tone="primary" dot>{matched.status}</Badge>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Courier Tracking: <span className="font-mono-num font-semibold">{matched.trackingId}</span> · ETA:{' '}
                {matched.estimatedDelivery}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setActiveInvoiceOrder(matched)}>
              View GST Invoice
            </Button>
          </div>

          {/* Stepper Timeline */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {steps.map((s, idx) => {
              const done = idx <= activeStepIdx;
              return (
                <div
                  key={s}
                  className="p-3.5 rounded-xl border space-y-1"
                  style={{
                    borderColor: done ? 'var(--accent-secondary)' : 'var(--border-subtle)',
                    backgroundColor: done ? 'var(--accent-secondary-soft)' : 'var(--bg-canvas)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: done ? 'var(--accent-secondary)' : 'var(--text-muted)' }}>
                    {done ? <CheckCircle2 className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                    <span>{s}</span>
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {done ? 'Completed' : 'Pending'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
