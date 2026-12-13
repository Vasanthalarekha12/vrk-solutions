import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  Building2,
  CreditCard,
  FileSpreadsheet,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Sun,
  Tag,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type { AdminModule } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Button } from '../../components/ui/Button';
import { AdminCatalogAndOps } from './AdminCatalogAndOps';
import { AdminCommerceModules } from './AdminCommerceModules';

const NAV_ITEMS: { id: AdminModule; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'categories', label: 'Categories & Brands', icon: FolderTree },
  { id: 'inventory', label: 'Inventory & Stock', icon: Boxes },
  { id: 'orders', label: 'Order Management', icon: ShoppingCart },
  { id: 'customers', label: 'Customers & B2B', icon: Users },
  { id: 'bulk-enquiries', label: 'Bulk Enquiries (RFQ)', icon: Building2 },
  { id: 'gst-invoices', label: 'GST & Tax Invoices', icon: FileText },
  { id: 'coupons', label: 'Coupons & Offers', icon: Tag },
  { id: 'banners', label: 'Banners & Content', icon: ImageIcon },
  { id: 'payments', label: 'Payment Transactions', icon: CreditCard },
  { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
  { id: 'enquiries', label: 'Customer Enquiries', icon: MessageSquare },
  { id: 'settings', label: 'Admin Settings', icon: Settings },
];

export const AdminShell: React.FC = () => {
  const {
    theme,
    toggleTheme,
    adminModule,
    setAdminModule,
    navigate,
    products,
    orders,
    bulkEnquiries,
    setActiveInvoiceOrder,
  } = useApp();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chartWindow, setChartWindow] = useState<'7D' | '30D' | '90D'>('30D');

  const kpis = useMemo(() => {
    const grossRevenue = orders.reduce((s, o) => s + o.totalPayable, 0);
    const bulkPipeline = bulkEnquiries.reduce((s, b) => s + b.estimatedValue, 0);
    const lowStockCount = products.filter((p) => p.stock <= p.lowStockThreshold).length;
    const gstCollected = orders.reduce((s, o) => s + o.gstAmount, 0);
    return { grossRevenue, bulkPipeline, lowStockCount, gstCollected };
  }, [orders, bulkEnquiries, products]);

  const chartSeries = useMemo(() => {
    if (chartWindow === '7D') return [185, 240, 210, 340, 295, 410, 485];
    if (chartWindow === '90D') return [310, 420, 390, 510, 470, 620, 740];
    return [220, 290, 260, 380, 430, 510, 610];
  }, [chartWindow]);

  const maxSeries = Math.max(...chartSeries);

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
        <BrandLogo subtitle="Admin Console" />
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = adminModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setAdminModule(item.id);
                setSidebarOpen(false);
              }}
              className="w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent-primary-soft)' : 'transparent',
                color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.id === 'inventory' && kpis.lowStockCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning)' }}>
                  {kpis.lowStockCount}
                </span>
              )}
              {item.id === 'bulk-enquiries' && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: 'var(--accent-secondary-soft)', color: 'var(--accent-secondary)' }}>
                  {bulkEnquiries.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-3 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
        <Button fullWidth size="sm" variant="outline" leftIcon={<Store className="w-4 h-4" />} onClick={() => navigate('home')}>
          Return to Storefront
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-64 shrink-0 border-r sticky top-0 h-screen"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/55" onClick={() => setSidebarOpen(false)}>
          <aside
            className="w-64 h-full border-r"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className="h-16 px-4 sm:px-6 border-b flex items-center justify-between gap-3 sticky top-0 z-30"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display font-bold text-base sm:text-lg">
                {NAV_ITEMS.find((n) => n.id === adminModule)?.label}
              </h1>
              <p className="text-[11px] hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                VRK Solutions Operations · Real-time synchronized with Customer Storefront
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)' }}
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <Button size="sm" variant="teal" leftIcon={<Store className="w-3.5 h-3.5" />} onClick={() => navigate('home')}>
              View Storefront
            </Button>
          </div>
        </header>

        <main className="p-4 sm:p-6 space-y-6 flex-1">
          {adminModule === 'overview' && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Gross Order Revenue',
                    value: formatINR(kpis.grossRevenue),
                    sub: '+18.4% vs prior period',
                    icon: TrendingUp,
                    tone: 'primary' as const,
                  },
                  {
                    label: 'B2B RFQ Pipeline',
                    value: formatINR(kpis.bulkPipeline),
                    sub: `${bulkEnquiries.length} active corporate quotes`,
                    icon: Building2,
                    tone: 'teal' as const,
                  },
                  {
                    label: 'Output GST Collected',
                    value: formatINR(kpis.gstCollected),
                    sub: '100% HSN reconciled',
                    icon: FileSpreadsheet,
                    tone: 'success' as const,
                  },
                  {
                    label: 'Low / Out of Stock SKUs',
                    value: `${kpis.lowStockCount} SKUs`,
                    sub: 'Needs warehouse restock',
                    icon: AlertTriangle,
                    tone: 'warning' as const,
                  },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.label} className="surface-card rounded-2xl p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                          {k.label}
                        </span>
                        <Icon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                      </div>
                      <p className="font-mono-num font-extrabold text-2xl">{k.value}</p>
                      <Badge tone={k.tone}>{k.sub}</Badge>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Revenue Chart + Category Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 min-w-0 surface-card rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="font-display font-bold text-base">Sales & B2B Revenue Trajectory</h2>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Values in ₹ Thousands (Excl. GST)</p>
                    </div>
                    <div className="flex gap-1 p-1 rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                      {(['7D', '30D', '90D'] as const).map((w) => (
                        <button
                          key={w}
                          onClick={() => setChartWindow(w)}
                          className="px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer"
                          style={{
                            backgroundColor: chartWindow === w ? 'var(--bg-surface)' : 'transparent',
                            color: chartWindow === w ? 'var(--accent-primary)' : 'var(--text-secondary)',
                          }}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Clean Bar Chart */}
                  <div className="h-52 flex items-end gap-3 pt-4">
                    {chartSeries.map((val, idx) => {
                      const heightPct = Math.round((val / maxSeries) * 100);
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                          <span className="font-mono-num text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                            ₹{val}k
                          </span>
                          <div
                            className="w-full rounded-t-xl transition-all duration-300"
                            style={{
                              height: `${heightPct}%`,
                              backgroundColor: idx === chartSeries.length - 1 ? 'var(--accent-secondary)' : 'var(--accent-primary)',
                            }}
                          />
                          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            P{idx + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-4 min-w-0 surface-card rounded-2xl p-5 space-y-4">
                  <h2 className="font-display font-bold text-base">Revenue Mix by Segment</h2>
                  <div className="space-y-3.5 text-xs">
                    {[
                      { label: 'Enterprise Laptops & Fleets', pct: 42, color: 'var(--accent-primary)' },
                      { label: 'AI & CAD Workstations', pct: 28, color: 'var(--accent-secondary)' },
                      { label: '4K Monitors & Peripherals', pct: 16, color: 'var(--status-info)' },
                      { label: 'Networking & Printers', pct: 14, color: 'var(--status-warning)' },
                    ].map((seg) => (
                      <div key={seg.label} className="space-y-1.5">
                        <div className="flex justify-between font-medium">
                          <span>{seg.label}</span>
                          <span className="font-mono-num font-bold">{seg.pct}%</span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                          <div className="h-full rounded-full" style={{ width: `${seg.pct}%`, backgroundColor: seg.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders Snapshot */}
              <div className="surface-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-base">Latest Customer & B2B Orders</h2>
                  <Button size="xs" variant="outline" onClick={() => setAdminModule('orders')}>
                    Manage All Orders
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                        <th className="py-2 pr-3">Order ID</th>
                        <th className="py-2 px-3">Customer</th>
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3 text-right">Amount</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 pl-3 text-right">Invoice</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o.id}>
                          <td className="py-2.5 pr-3 font-mono-num font-bold">{o.id}</td>
                          <td className="py-2.5 px-3">{o.companyName || o.customerName}</td>
                          <td className="py-2.5 px-3">
                            <Badge tone={o.customerType === 'Business (B2B)' ? 'teal' : 'neutral'}>{o.customerType}</Badge>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono-num font-bold">{formatINR(o.totalPayable)}</td>
                          <td className="py-2.5 px-3"><Badge tone="primary">{o.status}</Badge></td>
                          <td className="py-2.5 pl-3 text-right">
                            <Button size="xs" variant="ghost" onClick={() => setActiveInvoiceOrder(o)}>
                              View
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {(adminModule === 'products' ||
            adminModule === 'categories' ||
            adminModule === 'inventory' ||
            adminModule === 'orders' ||
            adminModule === 'customers') && <AdminCatalogAndOps module={adminModule} />}

          {(adminModule === 'bulk-enquiries' ||
            adminModule === 'gst-invoices' ||
            adminModule === 'coupons' ||
            adminModule === 'banners' ||
            adminModule === 'payments' ||
            adminModule === 'reports' ||
            adminModule === 'enquiries' ||
            adminModule === 'settings') && <AdminCommerceModules module={adminModule} />}
        </main>
      </div>
    </div>
  );
};
