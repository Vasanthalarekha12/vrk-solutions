import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  Landmark,
  MapPin,
  ShieldCheck,
  Smartphone,
  Truck,
  XCircle,
} from 'lucide-react';
import type { PaymentMethod } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR, validateGSTIN } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    products,
    cartTotals,
    user,
    addresses,
    placeOrder,
    navigate,
    pushToast,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerType, setCustomerType] = useState<'Individual' | 'Business (B2B)'>(user.accountType);
  const [contactName, setContactName] = useState(user.name);
  const [contactEmail, setContactEmail] = useState(user.email);
  const [contactPhone, setContactPhone] = useState(user.phone);
  const [companyName, setCompanyName] = useState(user.companyName);
  const [gstin, setGstin] = useState(user.gstin);
  const [gstError, setGstError] = useState('');

  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id ?? 'new');
  const [newLabel, setNewLabel] = useState('Office / Home');
  const [newAddrLine1, setNewAddrLine1] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('Telangana');
  const [newPincode, setNewPincode] = useState('');
  const [saveNewAddr, setSaveNewAddr] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl">No items in checkout</h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Add IT hardware to your cart before proceeding to checkout.
        </p>
        <Button onClick={() => navigate('shop', { category: 'all' })}>Browse Catalog</Button>
      </div>
    );
  }

  const validateStep1 = () => {
    if (!contactName.trim() || !contactEmail.trim()) {
      pushToast({ type: 'error', title: 'Complete contact details' });
      return;
    }
    if (customerType === 'Business (B2B)' && !validateGSTIN(gstin)) {
      setGstError('Enter a valid 15-character Indian GSTIN');
      return;
    }
    setGstError('');
    setStep(2);
  };

  const resolveAddress = () => {
    const found = addresses.find((a) => a.id === selectedAddressId);
    if (found) return found;
    return {
      id: `addr-${Date.now()}`,
      label: newLabel || 'Delivery Address',
      recipientName: contactName,
      phone: contactPhone,
      line1: newAddrLine1.trim(),
      city: newCity.trim(),
      state: newState.trim(),
      pincode: newPincode.trim(),
      isDefault: addresses.length === 0,
      isBusiness: customerType === 'Business (B2B)',
      companyName,
      gstin,
    };
  };

  const validateStep2AndContinue = () => {
    if (selectedAddressId === 'new') {
      if (!newAddrLine1.trim() || !newCity.trim() || newPincode.trim().length !== 6) {
        pushToast({ type: 'error', title: 'Enter street address, city, and 6-digit pincode' });
        return;
      }
    }
    setStep(3);
  };

  const triggerOrder = (outcome: 'success' | 'failed' | 'cancelled') => {
    placeOrder({
      customerName: contactName,
      customerEmail: contactEmail,
      customerType,
      companyName: customerType === 'Business (B2B)' ? companyName : undefined,
      gstin: customerType === 'Business (B2B)' ? gstin.toUpperCase() : undefined,
      address: resolveAddress(),
      saveAddress: selectedAddressId === 'new' && saveNewAddr,
      paymentMethod,
      outcome,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Secure Checkout</h1>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Complete delivery, GST billing & payment details
          </p>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-2 text-xs font-semibold">
          {[
            { n: 1, label: '1. Contact & GST' },
            { n: 2, label: '2. Delivery' },
            { n: 3, label: '3. Payment' },
          ].map((s) => (
            <button
              key={s.n}
              onClick={() => setStep(s.n as 1 | 2 | 3)}
              className="px-3 py-1.5 rounded-full border cursor-pointer"
              style={{
                borderColor: step === s.n ? 'var(--accent-primary)' : 'var(--border-subtle)',
                backgroundColor: step === s.n ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: step === s.n ? '#fff' : 'var(--text-secondary)',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-8 min-w-0 space-y-5">
          {/* Step 1: Contact & GST */}
          {step === 1 && (
            <div className="surface-card rounded-2xl p-6 space-y-5">
              <h2 className="font-display font-bold text-lg">Customer & GST Billing Type</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['Individual', 'Business (B2B)'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setCustomerType(type)}
                    className="p-4 rounded-xl border text-left cursor-pointer transition-all"
                    style={{
                      borderColor: customerType === type ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      backgroundColor: customerType === type ? 'var(--accent-primary-soft)' : 'var(--bg-canvas)',
                    }}
                  >
                    <p className="font-bold text-sm">{type}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {type === 'Business (B2B)'
                        ? 'Claim 18% GST Input Tax Credit with GSTIN'
                        : 'Standard retail tax invoice'}
                    </p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Full Name" required value={contactName} onChange={(e) => setContactName(e.target.value)} />
                <Input label="Phone Number" required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
              </div>
              <Input label="Email for Invoice & Tracking" type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />

              {customerType === 'Business (B2B)' && (
                <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--accent-secondary)', backgroundColor: 'var(--accent-secondary-soft)' }}>
                  <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-secondary)' }}>
                    <Building2 className="w-4 h-4" /> GST Tax Credit Details
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input label="Registered Company Name" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                    <Input
                      label="15-Digit GSTIN"
                      required
                      value={gstin}
                      error={gstError}
                      onChange={(e) => {
                        setGstin(e.target.value.toUpperCase());
                        setGstError('');
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Button size="lg" onClick={validateStep1}>
                  Continue to Delivery Address →
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Delivery Address */}
          {step === 2 && (
            <div className="surface-card rounded-2xl p-6 space-y-5">
              <h2 className="font-display font-bold text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} /> Select Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className="p-4 rounded-xl border text-left cursor-pointer space-y-1"
                    style={{
                      borderColor: selectedAddressId === addr.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      backgroundColor: selectedAddressId === addr.id ? 'var(--accent-primary-soft)' : 'var(--bg-canvas)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{addr.label}</span>
                      {addr.isBusiness && <Badge tone="teal">B2B</Badge>}
                    </div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      {addr.phone}
                    </p>
                  </button>
                ))}
                <button
                  onClick={() => setSelectedAddressId('new')}
                  className="p-4 rounded-xl border border-dashed text-left cursor-pointer flex flex-col justify-center"
                  style={{
                    borderColor: selectedAddressId === 'new' ? 'var(--accent-primary)' : 'var(--border-strong)',
                    backgroundColor: selectedAddressId === 'new' ? 'var(--accent-primary-soft)' : 'transparent',
                  }}
                >
                  <p className="font-bold text-sm">+ Deliver to a New Address</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Enter custom office or home location
                  </p>
                </button>
              </div>

              {selectedAddressId === 'new' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Input label="Address Label" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Home / HQ Office" />
                  <Input label="6-Digit Pincode" maxLength={6} required value={newPincode} onChange={(e) => setNewPincode(e.target.value.replace(/\D/g, ''))} placeholder="500081" />
                  <Input label="Address Line 1" required className="sm:col-span-2" value={newAddrLine1} onChange={(e) => setNewAddrLine1(e.target.value)} placeholder="Plot / Building / Floor" />
                  <Input label="City" required value={newCity} onChange={(e) => setNewCity(e.target.value)} placeholder="Hyderabad" />
                  <Input label="State" required value={newState} onChange={(e) => setNewState(e.target.value)} placeholder="Telangana" />
                  {user.isAuthenticated && (
                    <label className="sm:col-span-2 flex items-center gap-2 text-xs cursor-pointer pt-1">
                      <input type="checkbox" checked={saveNewAddr} onChange={(e) => setSaveNewAddr(e.target.checked)} />
                      <span>Save this address to my profile for future orders</span>
                    </label>
                  )}
                </div>
              )}

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)}>
                  ← Back
                </Button>
                <Button size="lg" onClick={validateStep2AndContinue}>
                  Continue to Payment →
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="surface-card rounded-2xl p-6 space-y-5">
              <h2 className="font-display font-bold text-lg">Choose Payment Method</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'UPI' as const, label: 'UPI (GPay / PhonePe / BHIM)', desc: 'Zero fee instant settlement', icon: Smartphone },
                  { id: 'Card' as const, label: 'Credit / Corporate / Debit Card', desc: 'Visa, Mastercard, RuPay, Amex', icon: CreditCard },
                  { id: 'Corporate NEFT' as const, label: 'Corporate NEFT / RTGS', desc: 'Virtual account instant reconciliation', icon: Landmark },
                  { id: 'COD' as const, label: 'Cash on Delivery (COD)', desc: 'Available for eligible pin codes', icon: Truck },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className="p-4 rounded-xl border text-left flex items-start gap-3 cursor-pointer"
                      style={{
                        borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        backgroundColor: active ? 'var(--accent-primary-soft)' : 'var(--bg-canvas)',
                      }}
                    >
                      <Icon className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
                      <div>
                        <p className="font-bold text-sm">{m.label}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{m.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
                <p className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <ShieldCheck className="w-4 h-4" style={{ color: 'var(--status-success)' }} />
                  Interactive Payment State Simulator (UI/UX Prototype Controls)
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <Button size="lg" onClick={() => triggerOrder('success')}>
                    Pay & Place Order · {formatINR(cartTotals.totalPayable)}
                  </Button>
                  <Button size="md" variant="outline" onClick={() => triggerOrder('failed')}>
                    Simulate Payment Failed
                  </Button>
                  <Button size="md" variant="ghost" onClick={() => triggerOrder('cancelled')}>
                    Simulate Cancelled
                  </Button>
                </div>
              </div>

              <Button variant="outline" onClick={() => setStep(2)}>
                ← Back to Address
              </Button>
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-4 min-w-0 surface-card rounded-2xl p-5 sm:p-6 space-y-4 sticky top-24">
          <h3 className="font-display font-bold text-base">Order Summary</h3>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {cart.map((c) => {
              const p = products.find((pr) => pr.id === c.productId);
              if (!p) return null;
              return (
                <div key={`${c.productId}-${c.selectedVariant ?? ''}`} className="flex items-center gap-3 text-xs">
                  <img src={p.images[0]} alt="" className="w-11 h-9 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{p.shortName}</p>
                    <p style={{ color: 'var(--text-muted)' }}>Qty {c.quantity}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="space-y-1.5 text-xs pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>Taxable Value</span>
              <span className="font-mono-num">{formatINR(cartTotals.subtotalExclGst - cartTotals.bulkSavingsExclGst - cartTotals.couponDiscount)}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>GST (18%)</span>
              <span className="font-mono-num">{formatINR(cartTotals.gstAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>Delivery</span>
              <span className="font-mono-num">{cartTotals.deliveryCharge === 0 ? 'FREE' : formatINR(cartTotals.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t" style={{ borderColor: 'var(--border-strong)' }}>
              <span>Final Payable</span>
              <span className="font-mono-num" style={{ color: 'var(--accent-primary)' }}>{formatINR(cartTotals.totalPayable)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const PaymentStatusPage: React.FC = () => {
  const { lastPaymentResult, orders, setActiveInvoiceOrder, navigate } = useApp();

  const status = lastPaymentResult?.status ?? 'success';
  const order = orders.find((o) => o.id === lastPaymentResult?.orderId) ?? orders[0];

  if (status === 'failed') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="surface-card rounded-3xl p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'var(--status-danger-bg)', color: 'var(--status-danger)' }}>
            <XCircle className="w-9 h-9" />
          </div>
          <h1 className="font-display font-extrabold text-2xl">Payment Authorization Failed</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Your bank declined the {lastPaymentResult?.method ?? 'payment'} transaction of{' '}
            <strong className="font-mono-num">{formatINR(lastPaymentResult?.amount ?? 0)}</strong>. No amount was debited.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button onClick={() => navigate('checkout')}>Retry with Another Method</Button>
            <Button variant="outline" onClick={() => navigate('cart')}>Back to Cart</Button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'cancelled') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="surface-card rounded-3xl p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning)' }}>
            <AlertTriangle className="w-9 h-9" />
          </div>
          <h1 className="font-display font-extrabold text-2xl">Payment Cancelled</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            You cancelled the payment session. Your selected hardware remains reserved in your cart.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button onClick={() => navigate('checkout')}>Resume Checkout</Button>
            <Button variant="outline" onClick={() => navigate('shop', { category: 'all' })}>Continue Shopping</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="surface-card rounded-3xl p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}>
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <Badge tone="success">Order Confirmed · {order?.id}</Badge>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
          Thank You! Your Hardware Order is Confirmed
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Invoice <strong className="font-mono-num">{order?.invoiceNo}</strong> has been generated. Expected dispatch within 24 hours.
        </p>

        <div className="p-4 rounded-2xl text-left text-xs space-y-1.5" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-muted)' }}>Total Paid / Payable</span>
            <span className="font-mono-num font-bold">{formatINR(order?.totalPayable ?? 0)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-muted)' }}>Payment Method</span>
            <span className="font-semibold">{order?.paymentMethod} ({order?.paymentStatus})</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-muted)' }}>Tracking ID</span>
            <span className="font-mono-num">{order?.trackingId}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {order && (
            <Button variant="teal" leftIcon={<FileText className="w-4 h-4" />} onClick={() => setActiveInvoiceOrder(order)}>
              View GST Tax Invoice
            </Button>
          )}
          <Button onClick={() => navigate('dashboard')}>Go to Order History</Button>
          <Button variant="outline" onClick={() => navigate('home')}>Back to Storefront</Button>
        </div>
      </div>
    </div>
  );
};
