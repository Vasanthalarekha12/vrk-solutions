import React from 'react';
import { Download, Printer, ShieldCheck } from 'lucide-react';
import type { Order } from '../../types';
import { formatINR } from '../../utils/format';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';
import { Button } from './Button';

interface GstInvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export const GstInvoiceModal: React.FC<GstInvoiceModalProps> = ({ order, onClose }) => {
  const { storeSettings, pushToast } = useApp();

  if (!order) return null;

  const isInterState = order.shippingAddress.state.toLowerCase() !== 'telangana';
  const cgst = isInterState ? 0 : Math.round(order.gstAmount / 2);
  const sgst = isInterState ? 0 : order.gstAmount - cgst;
  const igst = isInterState ? order.gstAmount : 0;

  const handleDownloadHtml = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${order.invoiceNo}</title>
<style>body{font-family:Arial,sans-serif;padding:32px;color:#111}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ccc;padding:8px;text-align:left;font-size:13px}.right{text-align:right}</style>
</head><body>
<h2>${storeSettings.entityName} — TAX INVOICE</h2>
<p>${storeSettings.hqAddress}<br>Seller GSTIN: <b>${storeSettings.sellerGstin}</b> | PAN: ${storeSettings.sellerPan}</p>
<hr>
<p><b>Invoice:</b> ${order.invoiceNo} | <b>Order:</b> ${order.id} | <b>Date:</b> ${order.createdAt}</p>
<p><b>Billed To:</b> ${order.companyName || order.customerName} ${order.gstin ? `(GSTIN: ${order.gstin})` : ''}<br>
${order.shippingAddress.line1}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}</p>
<table><thead><tr><th>Item</th><th>SKU</th><th>HSN</th><th class="right">Qty</th><th class="right">Taxable</th><th class="right">GST</th><th class="right">Total</th></tr></thead><tbody>
${order.items
  .map((i) => {
    const t = i.unitPriceExclGst * i.quantity;
    const g = Math.round(t * (i.gstRate / 100));
    return `<tr><td>${i.name}</td><td>${i.sku}</td><td>${i.hsnCode}</td><td class="right">${i.quantity}</td><td class="right">₹${t}</td><td class="right">₹${g}</td><td class="right">₹${t + g}</td></tr>`;
  })
  .join('')}
</tbody></table>
<h3 class="right">Grand Total: ₹${order.totalPayable}</h3>
</body></html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.invoiceNo.replace(/\//g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ type: 'success', title: 'Tax Invoice Downloaded' });
  };

  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={`GST Tax Invoice · ${order.invoiceNo}`}
      subtitle={`Order ${order.id} · Issued ${order.createdAt}`}
      maxWidth="2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button variant="secondary" leftIcon={<Download className="w-4 h-4" />} onClick={handleDownloadHtml}>
            Download Invoice
          </Button>
          <Button leftIcon={<Printer className="w-4 h-4" />} onClick={() => window.print()}>
            Print / Save PDF
          </Button>
        </>
      }
    >
      <div
        className="rounded-xl p-5 sm:p-7 space-y-6 border"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-col sm:flex-row justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-xl" style={{ color: 'var(--accent-primary)' }}>
                VRK SOLUTIONS
              </span>
              <span
                className="text-[10px] px-2 py-0.5 rounded font-semibold uppercase"
                style={{ backgroundColor: 'var(--accent-secondary-soft)', color: 'var(--accent-secondary)' }}
              >
                Tax Invoice
              </span>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {storeSettings.entityName} · {storeSettings.hqAddress}
            </p>
            <p className="text-xs font-mono-num mt-0.5" style={{ color: 'var(--text-primary)' }}>
              Seller GSTIN: <strong>{storeSettings.sellerGstin}</strong> · PAN: {storeSettings.sellerPan}
            </p>
          </div>
          <div className="sm:text-right text-xs space-y-1">
            <p style={{ color: 'var(--text-muted)' }}>Invoice Number</p>
            <p className="font-mono-num font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              {order.invoiceNo}
            </p>
            <p style={{ color: 'var(--text-secondary)' }}>Order ID: {order.id}</p>
            <p style={{ color: 'var(--text-secondary)' }}>Date: {order.createdAt}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <p className="font-semibold uppercase tracking-wider text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Billed To ({order.customerType})
            </p>
            <p className="font-bold text-sm mt-1" style={{ color: 'var(--text-primary)' }}>
              {order.companyName || order.customerName}
            </p>
            {order.gstin && (
              <p className="font-mono-num font-semibold mt-0.5" style={{ color: 'var(--accent-secondary)' }}>
                Buyer GSTIN: {order.gstin}
              </p>
            )}
            <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
              {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
              {order.shippingAddress.pincode}
            </p>
          </div>
          <div className="p-3.5 rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <p className="font-semibold uppercase tracking-wider text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Supply & Payment Summary
            </p>
            <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
              Place of Supply: <strong style={{ color: 'var(--text-primary)' }}>{order.shippingAddress.state}</strong>
            </p>
            <p className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Tax Regime:{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {isInterState ? 'IGST (18% Inter-State)' : 'CGST (9%) + SGST (9%) Intra-State'}
              </strong>
            </p>
            <p className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Payment: <strong style={{ color: 'var(--text-primary)' }}>{order.paymentMethod} ({order.paymentStatus})</strong>
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}>
                <th className="py-2 pr-3 font-semibold">Item & SKU</th>
                <th className="py-2 px-2 font-semibold">HSN</th>
                <th className="py-2 px-2 font-semibold text-right">Qty</th>
                <th className="py-2 px-2 font-semibold text-right">Taxable Unit</th>
                <th className="py-2 px-2 font-semibold text-right">GST (18%)</th>
                <th className="py-2 pl-2 font-semibold text-right">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => {
                const taxable = item.unitPriceExclGst * item.quantity;
                const tax = Math.round(taxable * (item.gstRate / 100));
                return (
                  <tr key={idx} className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {item.name}
                      </p>
                      <p className="font-mono-num text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        SKU: {item.sku} {item.variant ? `· ${item.variant}` : ''}
                      </p>
                    </td>
                    <td className="py-2.5 px-2 font-mono-num">{item.hsnCode}</td>
                    <td className="py-2.5 px-2 text-right font-mono-num">{item.quantity}</td>
                    <td className="py-2.5 px-2 text-right font-mono-num">{formatINR(item.unitPriceExclGst)}</td>
                    <td className="py-2.5 px-2 text-right font-mono-num">{formatINR(tax)}</td>
                    <td className="py-2.5 pl-2 text-right font-mono-num font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatINR(taxable + tax)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--accent-secondary)' }}>
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Digitally verified GST e-Invoice compliant for Input Tax Credit (ITC) claims.</span>
          </div>
          <div className="w-full sm:w-72 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>Taxable Subtotal</span>
              <span className="font-mono-num">{formatINR(order.subtotalExclGst - order.bulkDiscount - order.couponDiscount)}</span>
            </div>
            {isInterState ? (
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>IGST @ 18%</span>
                <span className="font-mono-num">{formatINR(igst)}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>CGST @ 9%</span>
                  <span className="font-mono-num">{formatINR(cgst)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>SGST @ 9%</span>
                  <span className="font-mono-num">{formatINR(sgst)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>Insured Delivery</span>
              <span className="font-mono-num">{order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}</span>
            </div>
            <div
              className="flex justify-between pt-2 border-t font-bold text-sm"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            >
              <span>Grand Total</span>
              <span className="font-mono-num">{formatINR(order.totalPayable)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
