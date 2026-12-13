import React, { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import type { BulkEnquiry, CustomerEnquiry } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const AdminCommerceModules: React.FC<{
  module:
    | 'bulk-enquiries'
    | 'gst-invoices'
    | 'coupons'
    | 'banners'
    | 'payments'
    | 'reports'
    | 'enquiries'
    | 'settings';
}> = ({ module }) => {
  const {
    bulkEnquiries,
    setBulkEnquiries,
    customerEnquiries,
    setCustomerEnquiries,
    orders,
    setActiveInvoiceOrder,
    coupons,
    setCoupons,
    banners,
    setBanners,
    storeSettings,
    setStoreSettings,
    theme,
    toggleTheme,
    pushToast,
  } = useApp();

  const [newCode, setNewCode] = useState('');
  const [newVal, setNewVal] = useState('10');

  if (module === 'bulk-enquiries') {
    return (
      <div className="surface-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
              <th className="p-3.5">RFQ ID</th>
              <th className="p-3.5">Company & GSTIN</th>
              <th className="p-3.5">Requested Hardware</th>
              <th className="p-3.5 text-right">Est. Value</th>
              <th className="p-3.5">Wholesale %</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {bulkEnquiries.map((rfq) => (
              <tr key={rfq.id}>
                <td className="p-3.5 font-mono-num font-bold">{rfq.id}</td>
                <td className="p-3.5">
                  <p className="font-semibold">{rfq.companyName}</p>
                  <p className="font-mono-num text-[11px]" style={{ color: 'var(--text-muted)' }}>{rfq.gstin}</p>
                </td>
                <td className="p-3.5 max-w-xs">{rfq.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}</td>
                <td className="p-3.5 text-right font-mono-num font-bold">{formatINR(rfq.estimatedValue)}</td>
                <td className="p-3.5">
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={rfq.assignedDiscountPercent}
                    onChange={(e) => {
                      const v = Math.max(0, Math.min(30, Number(e.target.value) || 0));
                      setBulkEnquiries((prev) =>
                        prev.map((x) => (x.id === rfq.id ? { ...x, assignedDiscountPercent: v } : x))
                      );
                    }}
                    className="w-16 h-8 px-2 rounded-lg border font-mono-num"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                  />
                </td>
                <td className="p-3.5">
                  <select
                    value={rfq.status}
                    onChange={(e) => {
                      const next = e.target.value as BulkEnquiry['status'];
                      setBulkEnquiries((prev) => prev.map((x) => (x.id === rfq.id ? { ...x, status: next } : x)));
                      pushToast({ type: 'success', title: `${rfq.id} Status Updated`, description: next });
                    }}
                    className="h-8 px-2 rounded-lg border text-xs outline-none cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                  >
                    {['New', 'Under Review', 'Quoted', 'Approved', 'Converted'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (module === 'enquiries') {
    return (
      <div className="surface-card rounded-2xl overflow-x-auto">
        {customerEnquiries.length === 0 ? (
          <div className="p-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            No customer enquiries yet. Submissions from Contact Us or Customer Support appear here live.
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th className="p-3.5">Ticket ID</th>
                <th className="p-3.5">Sender</th>
                <th className="p-3.5">Topic & Message</th>
                <th className="p-3.5">Submitted</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {customerEnquiries.map((enq) => (
                <tr key={enq.id}>
                  <td className="p-3.5 font-mono-num font-bold">{enq.id}</td>
                  <td className="p-3.5">
                    <p className="font-semibold">{enq.name}</p>
                    <p style={{ color: 'var(--text-muted)' }}>{enq.email}</p>
                  </td>
                  <td className="p-3.5 max-w-md">
                    <Badge tone="primary" className="mb-1">{enq.topic}</Badge>
                    <p style={{ color: 'var(--text-secondary)' }}>{enq.message}</p>
                  </td>
                  <td className="p-3.5" style={{ color: 'var(--text-muted)' }}>{enq.createdAt}</td>
                  <td className="p-3.5">
                    <select
                      value={enq.status}
                      onChange={(e) => {
                        const next = e.target.value as CustomerEnquiry['status'];
                        setCustomerEnquiries((prev) => prev.map((x) => (x.id === enq.id ? { ...x, status: next } : x)));
                        pushToast({ type: 'success', title: `Ticket ${enq.id} marked ${next}` });
                      }}
                      className="h-8 px-2 rounded-lg border text-xs outline-none cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                    >
                      {['Open', 'In Progress', 'Resolved'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  }

  if (module === 'gst-invoices') {
    const totalTax = orders.reduce((s, o) => s + o.gstAmount, 0);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="surface-card rounded-2xl p-4">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Output GST (18%)</p>
            <p className="font-mono-num font-extrabold text-2xl mt-1">{formatINR(totalTax)}</p>
          </div>
          <div className="surface-card rounded-2xl p-4">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>B2B GSTIN Invoices</p>
            <p className="font-mono-num font-extrabold text-2xl mt-1">{orders.filter((o) => !!o.gstin).length}</p>
          </div>
          <div className="surface-card rounded-2xl p-4">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Seller GSTIN</p>
            <p className="font-mono-num font-bold text-base mt-1" style={{ color: 'var(--accent-secondary)' }}>
              {storeSettings.sellerGstin}
            </p>
          </div>
        </div>

        <div className="surface-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th className="p-3.5">Invoice No</th>
                <th className="p-3.5">Buyer / Entity</th>
                <th className="p-3.5">Buyer GSTIN</th>
                <th className="p-3.5 text-right">Taxable</th>
                <th className="p-3.5 text-right">GST (18%)</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3.5 font-mono-num font-bold">{o.invoiceNo}</td>
                  <td className="p-3.5">{o.companyName || o.customerName}</td>
                  <td className="p-3.5 font-mono-num">{o.gstin ?? 'Unregistered B2C'}</td>
                  <td className="p-3.5 text-right font-mono-num">{formatINR(o.subtotalExclGst - o.bulkDiscount - o.couponDiscount)}</td>
                  <td className="p-3.5 text-right font-mono-num font-semibold">{formatINR(o.gstAmount)}</td>
                  <td className="p-3.5 text-right">
                    <Button size="xs" variant="outline" onClick={() => setActiveInvoiceOrder(o)}>
                      Open Tax Invoice
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (module === 'coupons') {
    return (
      <div className="space-y-4">
        <div className="surface-card rounded-2xl p-4 flex flex-wrap items-end gap-3">
          <Input label="New Coupon Code" value={newCode} onChange={(e) => setNewCode(e.target.value.toUpperCase())} placeholder="SAVE15" />
          <Input label="Discount (%)" type="number" value={newVal} onChange={(e) => setNewVal(e.target.value)} className="w-32" />
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              if (!newCode.trim()) return;
              setCoupons((prev) => [
                ...prev,
                {
                  id: `c-${Date.now()}`,
                  code: newCode.trim(),
                  description: `${newVal}% promo discount`,
                  type: 'percent',
                  value: Number(newVal) || 10,
                  minOrderValue: 15000,
                  usageCount: 0,
                  maxUsage: 200,
                  active: true,
                  expiresAt: '2027-03-31',
                },
              ]);
              setNewCode('');
              pushToast({ type: 'success', title: 'Coupon Created' });
            }}
          >
            Create Coupon
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {coupons.map((c) => (
            <div key={c.id} className="surface-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono-num font-extrabold text-base">{c.code}</span>
                <Badge tone={c.active ? 'success' : 'neutral'}>{c.active ? 'Active' : 'Paused'}</Badge>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{c.description}</p>
              <div className="flex items-center justify-between pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="font-mono-num">{c.usageCount}/{c.maxUsage} used</span>
                <div className="flex gap-2">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => setCoupons((prev) => prev.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x)))}
                  >
                    {c.active ? 'Pause' : 'Enable'}
                  </Button>
                  <button
                    onClick={() => setCoupons((prev) => prev.filter((x) => x.id !== c.id))}
                    className="p-1 cursor-pointer"
                    style={{ color: 'var(--status-danger)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (module === 'banners') {
    return (
      <div className="space-y-4">
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Toggle promotional banners or edit headlines below — changes reflect immediately on the Customer Storefront.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((b) => (
            <div key={b.id} className="surface-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge tone="primary">{b.placement}</Badge>
                <Button
                  size="xs"
                  variant={b.active ? 'teal' : 'outline'}
                  onClick={() => {
                    setBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x)));
                    pushToast({ type: 'info', title: 'Storefront Banner Updated' });
                  }}
                >
                  {b.active ? 'Live on Storefront' : 'Hidden'}
                </Button>
              </div>
              <Input
                label="Headline"
                value={b.title}
                onChange={(e) => setBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, title: e.target.value } : x)))}
              />
              <Input
                label="CTA Button Label"
                value={b.ctaLabel}
                onChange={(e) => setBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, ctaLabel: e.target.value } : x)))}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (module === 'payments') {
    return (
      <div className="surface-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Method</th>
              <th className="p-3.5 text-right">Amount</th>
              <th className="p-3.5">Payment Status</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-3.5 font-mono-num font-bold">{o.id}</td>
                <td className="p-3.5">{o.companyName || o.customerName}</td>
                <td className="p-3.5">{o.paymentMethod}</td>
                <td className="p-3.5 text-right font-mono-num font-bold">{formatINR(o.totalPayable)}</td>
                <td className="p-3.5">
                  <Badge tone={o.paymentStatus === 'Paid' ? 'success' : o.paymentStatus === 'Failed' ? 'danger' : 'warning'} dot>
                    {o.paymentStatus}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (module === 'reports') {
    const b2bRev = orders.filter((o) => o.customerType === 'Business (B2B)').reduce((s, o) => s + o.totalPayable, 0);
    const b2cRev = orders.filter((o) => o.customerType === 'Individual').reduce((s, o) => s + o.totalPayable, 0);

    const exportCsv = () => {
      const rows = [
        ['Order ID', 'Invoice No', 'Date', 'Customer', 'Type', 'GSTIN', 'Taxable Excl GST', 'GST Amount', 'Total Payable', 'Status'],
        ...orders.map((o) => [
          o.id,
          o.invoiceNo,
          o.createdAt,
          `"${(o.companyName || o.customerName).replace(/"/g, '""')}"`,
          o.customerType,
          o.gstin || '',
          String(o.subtotalExclGst - o.bulkDiscount - o.couponDiscount),
          String(o.gstAmount),
          String(o.totalPayable),
          o.status,
        ]),
      ];
      const csv = rows.map((r) => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `VRK_Sales_GST_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast({ type: 'success', title: 'CSV Export Downloaded' });
    };

    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button leftIcon={<Download className="w-4 h-4" />} onClick={exportCsv}>
            Export Sales & GST CSV
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-6 space-y-2">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>B2B Enterprise Revenue</p>
            <p className="font-mono-num font-extrabold text-3xl" style={{ color: 'var(--accent-secondary)' }}>{formatINR(b2bRev)}</p>
          </div>
          <div className="surface-card rounded-2xl p-6 space-y-2">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Individual Retail Revenue</p>
            <p className="font-mono-num font-extrabold text-3xl" style={{ color: 'var(--accent-primary)' }}>{formatINR(b2cRev)}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        pushToast({ type: 'success', title: 'Store & GST Settings Saved', description: 'Live across Cart, Checkout & Tax Invoices.' });
      }}
      className="surface-card rounded-2xl p-6 max-w-2xl space-y-5"
    >
      <h2 className="font-display font-bold text-lg">Storefront & GST Configuration</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Business Entity Name"
          value={storeSettings.entityName}
          onChange={(e) => setStoreSettings((s) => ({ ...s, entityName: e.target.value }))}
        />
        <Input
          label="Seller GSTIN"
          value={storeSettings.sellerGstin}
          onChange={(e) => setStoreSettings((s) => ({ ...s, sellerGstin: e.target.value.toUpperCase() }))}
        />
        <Input
          label="Free Shipping Threshold (₹)"
          type="number"
          value={String(storeSettings.freeShippingThreshold)}
          onChange={(e) => setStoreSettings((s) => ({ ...s, freeShippingThreshold: Math.max(0, Number(e.target.value) || 0) }))}
        />
        <Input
          label="Standard Shipping Fee (₹)"
          type="number"
          value={String(storeSettings.standardShippingFee)}
          onChange={(e) => setStoreSettings((s) => ({ ...s, standardShippingFee: Math.max(0, Number(e.target.value) || 0) }))}
        />
      </div>
      <div className="flex items-center justify-between p-4 rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <p className="font-semibold text-sm">Interface Appearance</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Active theme: {theme.toUpperCase()}</p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={toggleTheme}>Toggle Light / Dark</Button>
      </div>
      <Button type="submit">Save Configuration</Button>
    </form>
  );
};
