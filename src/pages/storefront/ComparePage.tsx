import React, { useState } from 'react';
import { ArrowLeftRight, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeDisplayPrice, formatINR } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyAndLoadingStates';

export const ComparePage: React.FC = () => {
  const { products, compareIds, toggleCompare, clearCompare, customerMode, addToCart, navigate } = useApp();
  const [highlightDiffOnly, setHighlightDiffOnly] = useState(false);

  const compared = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p);

  const availableToAdd = products.filter((p) => !compareIds.includes(p.id));

  const specLabels = Array.from(new Set(compared.flatMap((p) => p.specs.map((s) => s.label))));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
            Hardware Specification Comparison
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Compare up to 4 SKUs side-by-side across pricing, HSN codes, warranty, and technical specs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {compared.length > 1 && (
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={highlightDiffOnly}
                onChange={(e) => setHighlightDiffOnly(e.target.checked)}
              />
              Show differences only
            </label>
          )}
          {compared.length > 0 && (
            <Button size="sm" variant="outline" leftIcon={<Trash2 className="w-3.5 h-3.5" />} onClick={clearCompare}>
              Clear All
            </Button>
          )}
        </div>
      </div>

      {compared.length < 4 && (
        <div className="surface-card rounded-xl p-3.5 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Plus className="w-4 h-4" /> Add hardware to compare:
          </span>
          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) toggleCompare(e.target.value);
              e.target.value = '';
            }}
            className="h-9 px-3 rounded-lg border text-xs outline-none cursor-pointer w-full sm:max-w-xs"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
          >
            <option value="" disabled>
              Select product ({compared.length}/4)...
            </option>
            {availableToAdd.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} — {p.shortName} ({formatINR(computeDisplayPrice(p.priceExclGst, p.gstRate, customerMode))})
              </option>
            ))}
          </select>
        </div>
      )}

      {compared.length === 0 ? (
        <EmptyState
          icon={<ArrowLeftRight className="w-6 h-6" />}
          title="No products selected for comparison"
          description="Click the compare icon on any product card or select hardware from the dropdown above."
          actionLabel="Browse Hardware Catalog"
          onAction={() => navigate('shop', { category: 'all' })}
        />
      ) : (
        <div className="surface-card rounded-2xl overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <th className="p-4 w-48 align-top text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Specification
                </th>
                {compared.map((p) => (
                  <th key={p.id} className="p-4 align-top min-w-[210px] border-l" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="relative">
                      <button
                        onClick={() => toggleCompare(p.id)}
                        className="absolute top-0 right-0 p-1 rounded-md cursor-pointer"
                        style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
                        aria-label="Remove from compare"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <img
                        src={p.images[0]}
                        alt={p.shortName}
                        className="w-full aspect-[4/3] object-cover rounded-xl mb-3 cursor-pointer"
                        onClick={() => navigate('product', { productId: p.id })}
                      />
                      <Badge tone="primary">{p.brand}</Badge>
                      <p
                        className="font-display font-bold text-sm mt-1.5 cursor-pointer hover:underline"
                        onClick={() => navigate('product', { productId: p.id })}
                      >
                        {p.shortName}
                      </p>
                      <p className="font-mono-num font-extrabold text-base mt-1" style={{ color: 'var(--accent-primary)' }}>
                        {formatINR(computeDisplayPrice(p.priceExclGst, p.gstRate, customerMode))}
                      </p>
                      <Button
                        size="xs"
                        fullWidth
                        className="mt-2.5"
                        disabled={p.stock <= 0}
                        leftIcon={<ShoppingBag className="w-3.5 h-3.5" />}
                        onClick={() => addToCart(p.id, 1)}
                      >
                        Add to Cart
                      </Button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              <tr>
                <td className="p-3.5 font-semibold" style={{ color: 'var(--text-muted)' }}>SKU & HSN</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-3.5 font-mono-num text-xs border-l" style={{ borderColor: 'var(--border-subtle)' }}>
                    {p.sku} · HSN {p.hsnCode}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3.5 font-semibold" style={{ color: 'var(--text-muted)' }}>Warranty</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-3.5 text-xs border-l" style={{ borderColor: 'var(--border-subtle)' }}>
                    {p.warranty}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3.5 font-semibold" style={{ color: 'var(--text-muted)' }}>Stock Status</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-3.5 border-l" style={{ borderColor: 'var(--border-subtle)' }}>
                    {p.stock > 0 ? <Badge tone="success">{p.stock} Units Ready</Badge> : <Badge tone="danger">Out of Stock</Badge>}
                  </td>
                ))}
              </tr>
              {specLabels.map((label) => {
                const values = compared.map((p) => p.specs.find((s) => s.label === label)?.value ?? '—');
                const allSame = values.every((v) => v === values[0]);
                if (highlightDiffOnly && allSame) return null;
                return (
                  <tr key={label}>
                    <td className="p-3.5 font-semibold" style={{ color: 'var(--text-muted)' }}>
                      {label}
                    </td>
                    {values.map((val, idx) => (
                      <td
                        key={idx}
                        className="p-3.5 text-xs border-l"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          backgroundColor: !allSame ? 'var(--accent-primary-soft)' : undefined,
                        }}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
