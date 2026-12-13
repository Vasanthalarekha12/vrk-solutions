import React, { useState } from 'react';
import {
  Building2,
  Check,
  FileText,
  Heart,
  Headphones,
  LogOut,
  MapPin,
  Package,
  Plus,
  Settings,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, validateGSTIN } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyAndLoadingStates';
import { Input, Select } from '../../components/ui/Input';
import { ProductCard } from '../../components/ui/ProductCard';

type DashTab = 'orders' | 'profile' | 'addresses' | 'wishlist' | 'support' | 'settings';

export const CustomerDashboardPage: React.FC = () => {
  const {
    user,
    updateUserProfile,
    logout,
    userOrders,
    cancelMyOrder,
    addresses,
    saveAddresses,
    wishlist,
    products,
    customerEnquiries,
    submitCustomerEnquiry,
    setActiveInvoiceOrder,
    navigate,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<DashTab>('orders');

  // Local controlled profile fields
  const [profName, setProfName] = useState(user.name);
  const [profPhone, setProfPhone] = useState(user.phone);
  const [profType, setProfType] = useState<'Individual' | 'Business (B2B)'>(user.accountType);
  const [profCompany, setProfCompany] = useState(user.companyName);
  const [profGstin, setProfGstin] = useState(user.gstin);

  // New Address state
  const [newLabel, setNewLabel] = useState('');
  const [newLine1, setNewLine1] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('Telangana');
  const [newPincode, setNewPincode] = useState('');

  // Support ticket
  const [supportTopic, setSupportTopic] = useState('Order & Delivery');
  const [supportMsg, setSupportMsg] = useState('');

  if (!user.isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div
          className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
          style={{ backgroundColor: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}
        >
          <User className="w-7 h-7" />
        </div>
        <h2 className="font-display font-bold text-2xl">Sign In to Access Your Account</h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Sign in or create a free Retail / B2B account to view your orders, GST invoices, saved addresses, and wishlist.
        </p>
        <div className="flex justify-center gap-3">
          <Button size="lg" onClick={() => navigate('auth')}>
            Sign In / Create Account
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('shop', { category: 'all' })}>
            Browse Catalog
          </Button>
        </div>
      </div>
    );
  }

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const myTickets = customerEnquiries.filter(
    (e) => e.userId === user.uid || e.email.toLowerCase() === user.email.toLowerCase()
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profType === 'Business (B2B)' && profGstin && !validateGSTIN(profGstin)) {
      pushToast({ type: 'error', title: 'Invalid 15-digit GSTIN format' });
      return;
    }
    await updateUserProfile({
      name: profName,
      phone: profPhone,
      accountType: profType,
      companyName: profType === 'Business (B2B)' ? profCompany : '',
      gstin: profType === 'Business (B2B)' ? profGstin.toUpperCase() : '',
    });
  };

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newLine1.trim() || !newCity.trim() || newPincode.trim().length !== 6) {
      pushToast({ type: 'error', title: 'Enter label, street, city, and 6-digit pincode' });
      return;
    }
    const next = [
      ...addresses,
      {
        id: `addr-${Date.now()}`,
        label: newLabel.trim(),
        recipientName: user.name,
        phone: user.phone || '+91',
        line1: newLine1.trim(),
        city: newCity.trim(),
        state: newState.trim(),
        pincode: newPincode.trim(),
        isDefault: addresses.length === 0,
        isBusiness: user.accountType === 'Business (B2B)',
        companyName: user.companyName || undefined,
        gstin: user.gstin || undefined,
      },
    ];
    await saveAddresses(next);
    setNewLabel('');
    setNewLine1('');
    setNewCity('');
    setNewPincode('');
    pushToast({ type: 'success', title: 'Address Saved to Profile' });
  };

  const setDefaultAddress = async (id: string) => {
    await saveAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
    pushToast({ type: 'success', title: 'Default Address Updated' });
  };

  const deleteAddress = async (id: string) => {
    await saveAddresses(addresses.filter((a) => a.id !== id));
    pushToast({ type: 'info', title: 'Address Removed' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Navigation */}
        <aside className="lg:col-span-3 min-w-0 surface-card rounded-2xl p-4 space-y-4">
          <div className="p-3 rounded-xl space-y-1" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-display font-bold text-sm truncate">{user.name}</p>
              {user.accountType === 'Business (B2B)' && <Badge tone="teal">B2B</Badge>}
            </div>
            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
              {user.email}
            </p>
            {user.gstin && (
              <p className="text-[11px] font-mono-num font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                GSTIN: {user.gstin}
              </p>
            )}
          </div>

          <nav className="space-y-1 text-xs font-medium">
            {[
              { id: 'orders', label: `Orders & Invoices (${userOrders.length})`, icon: Package },
              { id: 'profile', label: 'Profile & GST Details', icon: User },
              { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
              { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
              { id: 'support', label: 'Support Tickets', icon: Headphones },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as DashTab)}
                  className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary-soft)' : 'transparent',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              onClick={async () => {
                await logout();
                navigate('home');
              }}
              className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer hover:bg-[var(--status-danger-bg)]"
              style={{ color: 'var(--status-danger)' }}
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Right Content */}
        <div className="lg:col-span-9 min-w-0 space-y-6">
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="font-display font-extrabold text-2xl">Your Orders & GST Invoices</h1>
                <Button size="sm" variant="outline" leftIcon={<Truck className="w-3.5 h-3.5" />} onClick={() => navigate('track-order')}>
                  Track Shipment
                </Button>
              </div>
              {userOrders.length === 0 ? (
                <EmptyState
                  icon={<Package className="w-6 h-6" />}
                  title="No orders placed yet"
                  description="Once you complete checkout, your hardware orders, shipment tracking, and GST tax invoices will appear here."
                  actionLabel="Browse Hardware Catalog"
                  onAction={() => navigate('shop', { category: 'all' })}
                />
              ) : (
                userOrders.map((order) => (
                  <div key={order.id} className="surface-card rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-bold text-sm">{order.id}</span>
                          <Badge tone={order.status === 'Delivered' ? 'success' : order.status === 'Cancelled' ? 'danger' : 'primary'} dot>
                            {order.status}
                          </Badge>
                          {order.gstin && <Badge tone="teal">GST ITC</Badge>}
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {order.createdAt} · {order.paymentMethod} ({order.paymentStatus})
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num font-extrabold text-base">{formatINR(order.totalPayable)}</span>
                        <Button size="xs" variant="outline" leftIcon={<FileText className="w-3.5 h-3.5" />} onClick={() => setActiveInvoiceOrder(order)}>
                          GST Invoice
                        </Button>
                        {order.status === 'Confirmed' && (
                          <Button size="xs" variant="ghost" onClick={() => cancelMyOrder(order.id)}>
                            Cancel Order
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-xs">
                          <img src={item.image} alt="" className="w-12 h-9 rounded-lg object-cover" />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate">{item.name}</p>
                            <p style={{ color: 'var(--text-muted)' }}>
                              Qty {item.quantity} · SKU {item.sku} · HSN {item.hsnCode}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="surface-card rounded-2xl p-6 space-y-4">
              <h2 className="font-display font-bold text-xl">Personal & Business Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Full Name" required value={profName} onChange={(e) => setProfName(e.target.value)} />
                <Input label="Phone Number" value={profPhone} onChange={(e) => setProfPhone(e.target.value)} placeholder="+91 98XXXXXXXX" />
                <Input label="Registered Email" value={user.email} disabled hint="Linked to Firebase Auth" />
                <Select
                  label="Account Type"
                  value={profType}
                  onChange={(e) => setProfType(e.target.value as 'Individual' | 'Business (B2B)')}
                  options={[
                    { value: 'Individual', label: 'Individual (Retail)' },
                    { value: 'Business (B2B)', label: 'Business (B2B GST)' },
                  ]}
                />
                {profType === 'Business (B2B)' && (
                  <>
                    <Input label="Company Name" value={profCompany} onChange={(e) => setProfCompany(e.target.value)} placeholder="Legal entity name" />
                    <Input label="15-Digit GSTIN" value={profGstin} onChange={(e) => setProfGstin(e.target.value.toUpperCase())} placeholder="36AABCD1429M1Z5" />
                  </>
                )}
              </div>
              <Button type="submit">Save Profile to Cloud</Button>
            </form>
          )}

          {tab === 'addresses' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl">Saved Delivery Addresses</h2>
              {addresses.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  No saved addresses yet. Add your delivery address below.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div key={addr.id} className="surface-card rounded-2xl p-4 space-y-2.5">
                      <div className="flex justify-between items-center gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">{addr.label}</span>
                          {addr.isDefault && <Badge tone="primary">Default</Badge>}
                          {addr.isBusiness && <Badge tone="teal"><Building2 className="w-3 h-3" /> B2B</Badge>}
                        </div>
                        <button
                          onClick={() => deleteAddress(addr.id)}
                          className="p-1 rounded cursor-pointer"
                          style={{ color: 'var(--status-danger)' }}
                          aria-label="Delete address"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                      {!addr.isDefault && (
                        <button
                          onClick={() => setDefaultAddress(addr.id)}
                          className="text-[11px] font-semibold flex items-center gap-1 cursor-pointer hover:underline"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          <Check className="w-3 h-3" /> Set as Default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={addAddress} className="surface-card rounded-2xl p-5 space-y-3">
                <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Add New Delivery Address
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input label="Label (e.g., Office / Home)" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} required />
                  <Input label="City" value={newCity} onChange={(e) => setNewCity(e.target.value)} required />
                  <Input label="Street / Building" value={newLine1} onChange={(e) => setNewLine1(e.target.value)} required />
                  <Input label="State" value={newState} onChange={(e) => setNewState(e.target.value)} required />
                  <Input label="6-Digit Pincode" maxLength={6} value={newPincode} onChange={(e) => setNewPincode(e.target.value.replace(/\D/g, ''))} required />
                </div>
                <Button type="submit" size="sm">Save Address</Button>
              </form>
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl">Saved Hardware Wishlist</h2>
              {wishlistProducts.length === 0 ? (
                <EmptyState
                  icon={<Heart className="w-6 h-6" />}
                  title="No Wishlist Items"
                  description="Save products while browsing to compare or buy later."
                  actionLabel="Browse Hardware"
                  onAction={() => navigate('shop', { category: 'all' })}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'support' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!supportMsg.trim()) return;
                  submitCustomerEnquiry({
                    name: user.name,
                    email: user.email,
                    topic: supportTopic,
                    message: supportMsg.trim(),
                  });
                  setSupportMsg('');
                }}
                className="surface-card rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display font-bold text-xl">Raise a Support Ticket</h2>
                <Select
                  label="Topic"
                  value={supportTopic}
                  onChange={(e) => setSupportTopic(e.target.value)}
                  options={[
                    { value: 'Order & Delivery', label: 'Order & Delivery' },
                    { value: 'GST Invoice Amendment', label: 'GST Invoice Amendment' },
                    { value: 'Warranty / RMA', label: 'Warranty / RMA' },
                    { value: 'Technical Support', label: 'Technical Support' },
                  ]}
                />
                <textarea
                  rows={3}
                  required
                  value={supportMsg}
                  onChange={(e) => setSupportMsg(e.target.value)}
                  placeholder="Describe your order ID, serial number, or question..."
                  className="w-full p-3 rounded-xl border text-sm outline-none"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                />
                <Button type="submit">Submit Support Ticket</Button>
              </form>

              {myTickets.length > 0 && (
                <div className="surface-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-bold text-base">Your Submitted Tickets</h3>
                  <div className="divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                    {myTickets.map((t) => (
                      <div key={t.id} className="py-3 flex items-start justify-between gap-4">
                        <div>
                          <p className="font-bold">
                            {t.id} · {t.topic}
                          </p>
                          <p className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>{t.message}</p>
                        </div>
                        <Badge tone={t.status === 'Resolved' ? 'success' : 'info'}>{t.status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <h2 className="font-display font-bold text-xl">Notification & Invoice Preferences</h2>
              <label className="flex items-center justify-between p-3.5 rounded-xl border cursor-pointer" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="text-sm font-medium">Receive automated GST e-Invoice copies via Email</span>
                <input
                  type="checkbox"
                  checked={user.emailInvoices}
                  onChange={(e) => updateUserProfile({ emailInvoices: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between p-3.5 rounded-xl border cursor-pointer" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="text-sm font-medium">WhatsApp dispatch & tracking alerts</span>
                <input
                  type="checkbox"
                  checked={user.whatsappAlerts}
                  onChange={(e) => updateUserProfile({ whatsappAlerts: e.target.checked })}
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
