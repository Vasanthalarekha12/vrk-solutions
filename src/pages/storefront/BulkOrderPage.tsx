import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeUnitPriceExclGst, formatINR, validateGSTIN } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

interface BulkLine {
  productId: string;
  quantity: number;
}

export const BulkOrderPage: React.FC = () => {
  const {
    products,
    user,
    setCustomerMode,
    addToCart,
    navigate,
    submitBulkEnquiry,
    bulkEnquiries,
    pushToast,
  } = useApp();

  const [lines, setLines] = useState<BulkLine[]>([
    { productId: 'vrk-lap-02', quantity: 15 },
    { productId: 'vrk-mon-01', quantity: 15 },
  ]);
  const [selectedAddId, setSelectedAddId] = useState(products[0].id);

  const [companyName, setCompanyName] = useState(user.isAuthenticated ? user.companyName : '');
  const [contactName, setContactName] = useState(user.isAuthenticated ? user.name : '');
  const [email, setEmail] = useState(user.isAuthenticated ? user.email : '');
  const [phone, setPhone] = useState(user.isAuthenticated ? user.phone : '');
  const [gstin, setGstin] = useState(user.isAuthenticated ? user.gstin : '');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [notes, setNotes] = useState('');
  const [gstinError, setGstinError] = useState('');

  const lineBreakdowns = useMemo(() => {
    return lines
      .map((line) => {
        const prod = products.find((p) => p.id === line.productId);
        if (!prod) return null;
        const { unitExclGst, discountPercent, tier } = computeUnitPriceExclGst(
          prod.priceExclGst,
          0,
          prod.bulkTiers,
          line.quantity
        );
        const lineExclGst = unitExclGst * line.quantity;
        const rawLineExcl = prod.priceExclGst * line.quantity;
        const savings = rawLineExcl - lineExclGst;
        const gst = Math.round(lineExclGst * (prod.gstRate / 100));
        return { prod, quantity: line.quantity, unitExclGst, discountPercent, tier, lineExclGst, savings, gst };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [lines, products]);

  const totals = useMemo(() => {
    const taxable = lineBreakdowns.reduce((s, l) => s + l.lineExclGst, 0);
    const savings = lineBreakdowns.reduce((s, l) => s + l.savings, 0);
    const gst = lineBreakdowns.reduce((s, l) => s + l.gst, 0);
    return { taxable, savings, gst, grandTotal: taxable + gst };
  }, [lineBreakdowns]);

  const addLine = () => {
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === selectedAddId);
      if (existing) {
        return prev.map((l) => (l.productId === selectedAddId ? { ...l, quantity: l.quantity + 5 } : l));
      }
      return [...prev, { productId: selectedAddId, quantity: 5 }];
    });
  };

  const handleDirectB2BCheckout = () => {
    if (lines.length === 0) return;
    if (!validateGSTIN(gstin)) {
      setGstinError('Please enter a valid 15-character GSTIN (e.g., 36AABCD1429M1Z5)');
      return;
    }
    setGstinError('');
    setCustomerMode('b2b');
    for (const l of lines) {
      addToCart(l.productId, l.quantity, undefined, false);
    }
    pushToast({
      type: 'success',
      title: 'Bulk Items Added for B2B Checkout',
      description: 'Tiered wholesale pricing & GST mode applied.',
    });
    navigate('checkout');
  };

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      pushToast({ type: 'error', title: 'Add at least one product line item' });
      return;
    }
    if (!validateGSTIN(gstin)) {
      setGstinError('Invalid 15-character Indian GSTIN format');
      return;
    }
    setGstinError('');
    submitBulkEnquiry({
      companyName,
      contactName,
      email,
      phone,
      gstin: gstin.toUpperCase(),
      deliveryCity,
      items: lineBreakdowns.map((l) => ({
        productId: l.prod.id,
        productName: l.prod.shortName,
        sku: l.prod.sku,
        quantity: l.quantity,
        targetPrice: l.unitExclGst,
      })),
      notes,
      estimatedValue: totals.grandTotal,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Banner Header */}
      <div
        className="rounded-3xl p-6 sm:p-8 border grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
      >
        <div className="lg:col-span-8 space-y-2">
          <Badge tone="teal">B2B Wholesale & GST Desk</Badge>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
            Bulk Hardware & GST Proforma Builder
          </h1>
          <p className="text-sm max-w-xl" style={{ color: 'var(--text-secondary)' }}>
            Configure multi-SKU orders with automated volume tiers and 18% GST Input Tax Credit.
          </p>
        </div>
        <div className="lg:col-span-4 grid grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <p style={{ color: 'var(--text-muted)' }}>Volume Savings</p>
            <p className="font-mono-num font-extrabold text-lg mt-0.5" style={{ color: 'var(--accent-secondary)' }}>
              {formatINR(totals.savings)}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <p style={{ color: 'var(--text-muted)' }}>18% GST ITC</p>
            <p className="font-mono-num font-extrabold text-lg mt-0.5" style={{ color: 'var(--accent-primary)' }}>
              {formatINR(totals.gst)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left: Line Items */}
        <div className="lg:col-span-7 min-w-0 space-y-4">
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                1. Configure Hardware Quantities
              </h2>
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <select
                  value={selectedAddId}
                  onChange={(e) => setSelectedAddId(e.target.value)}
                  className="h-9 px-2.5 rounded-lg border text-xs flex-1 sm:flex-initial sm:max-w-[220px] min-w-0 outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} · {p.shortName}
                    </option>
                  ))}
                </select>
                <Button size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />} onClick={addLine}>
                  Add SKU
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              {lineBreakdowns.map(({ prod, quantity, unitExclGst, discountPercent, lineExclGst, savings }) => (
                <div
                  key={prod.id}
                  className="p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={prod.images[0]} alt={prod.shortName} className="w-16 h-12 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                        {prod.name}
                      </p>
                      <p className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                        SKU: {prod.sku} · HSN {prod.hsnCode} · Unit Excl. GST: {formatINR(unitExclGst)}
                      </p>
                      {discountPercent > 0 && (
                        <Badge tone="teal" className="mt-1">
                          -{discountPercent}% Bulk Tier ({formatINR(savings)} saved)
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Qty:</span>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        value={quantity}
                        onChange={(e) => {
                          const v = Math.max(1, Number(e.target.value) || 1);
                          setLines((prev) =>
                            prev.map((l) => (l.productId === prod.id ? { ...l, quantity: v } : l))
                          );
                        }}
                        className="w-20 h-9 px-2.5 rounded-lg border font-mono-num text-sm font-semibold outline-none"
                        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                      />
                    </div>
                    <div className="text-right min-w-[95px]">
                      <p className="font-mono-num font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                        {formatINR(lineExclGst)}
                      </p>
                      <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Excl. GST</p>
                    </div>
                    <button
                      onClick={() => setLines((prev) => prev.filter((l) => l.productId !== prod.id))}
                      className="p-2 rounded-lg cursor-pointer hover:bg-[var(--status-danger-bg)]"
                      style={{ color: 'var(--status-danger)' }}
                      aria-label="Remove line"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary Strip */}
            <div className="p-4 rounded-xl space-y-1.5 text-xs" style={{ backgroundColor: 'var(--bg-subtle)' }}>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>Net Taxable Value (after bulk discount)</span>
                <span className="font-mono-num font-semibold">{formatINR(totals.taxable)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>GST @ 18% (Input Tax Credit Claimable)</span>
                <span className="font-mono-num font-semibold">{formatINR(totals.gst)}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t" style={{ borderColor: 'var(--border-strong)' }}>
                <span>Estimated Total Payable</span>
                <span className="font-mono-num" style={{ color: 'var(--accent-primary)' }}>
                  {formatINR(totals.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Company & GSTIN Form */}
        <form onSubmit={handleSubmitQuote} className="lg:col-span-5 min-w-0 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
            <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
              2. Business & GSTIN Details
            </h2>
          </div>

          <Input label="Company / Legal Entity Name" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          <Input
            label="15-Digit GSTIN"
            required
            value={gstin}
            onChange={(e) => {
              setGstin(e.target.value.toUpperCase());
              setGstinError('');
            }}
            error={gstinError}
            hint="Example: 36AABCD1429M1Z5 (Telangana)"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Authorized Contact" required value={contactName} onChange={(e) => setContactName(e.target.value)} />
            <Input label="Delivery City" required value={deliveryCity} onChange={(e) => setDeliveryCity(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Work Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Phone / WhatsApp" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium">Deployment / PO Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
            />
          </div>

          <div className="space-y-2.5 pt-2">
            <Button type="submit" fullWidth variant="teal" size="lg" leftIcon={<Send className="w-4 h-4" />}>
              Submit Formal Proforma Quote (RFQ)
            </Button>
            <Button
              type="button"
              fullWidth
              variant="primary"
              size="md"
              leftIcon={<ShoppingBag className="w-4 h-4" />}
              onClick={handleDirectB2BCheckout}
            >
              Proceed Directly to B2B Checkout
            </Button>
          </div>
        </form>
      </div>

      {/* Bulk Order Approval & Status Interface */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-display font-bold text-lg">Bulk Quote & Approval Tracker</h2>
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Synced live with Admin Bulk Enquiries module
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th className="py-2.5 pr-4">RFQ ID</th>
                <th className="py-2.5 px-3">Company & GSTIN</th>
                <th className="py-2.5 px-3">Items</th>
                <th className="py-2.5 px-3 text-right">Est. Value</th>
                <th className="py-2.5 px-3">Wholesale Tier</th>
                <th className="py-2.5 pl-3">Approval Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {bulkEnquiries.map((rfq) => (
                <tr key={rfq.id}>
                  <td className="py-3 pr-4 font-mono-num font-bold">{rfq.id}</td>
                  <td className="py-3 px-3">
                    <p className="font-semibold">{rfq.companyName}</p>
                    <p className="font-mono-num text-[11px]" style={{ color: 'var(--text-muted)' }}>{rfq.gstin}</p>
                  </td>
                  <td className="py-3 px-3">
                    {rfq.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-num font-bold">{formatINR(rfq.estimatedValue)}</td>
                  <td className="py-3 px-3">-{rfq.assignedDiscountPercent}% Approved</td>
                  <td className="py-3 pl-3">
                    <Badge
                      tone={
                        rfq.status === 'Approved' || rfq.status === 'Converted'
                          ? 'success'
                          : rfq.status === 'Quoted'
                          ? 'teal'
                          : 'info'
                      }
                      dot
                    >
                      {rfq.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
          <span>Approved quotes can be converted directly into GST Tax Invoices by your VRK account manager.</span>
        </div>
      </section>
    </div>
  );
};
