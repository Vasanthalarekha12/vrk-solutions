import React, { useState } from 'react';
import { Edit2, Plus, Search, Trash2, Upload } from 'lucide-react';
import type { OrderStatus, Product } from '../../types';
import { CLOUDINARY_CLOUD_NAME, uploadToCloudinary } from '../../lib/cloudinary';
import { useApp } from '../../context/AppContext';
import { formatINR, getStockStatus } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export const AdminCatalogAndOps: React.FC<{
  module: 'products' | 'categories' | 'inventory' | 'orders' | 'customers';
}> = ({ module }) => {
  const {
    products,
    setProducts,
    categories,
    setCategories,
    brands,
    setBrands,
    orders,
    updateOrderStatus,
    setActiveInvoiceOrder,
    customers,
    pushToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formHsn, setFormHsn] = useState('84713010');
  const [formBrand, setFormBrand] = useState('Lenovo');
  const [formCat, setFormCat] = useState('laptops');
  const [formPrice, setFormPrice] = useState('85000');
  const [formStock, setFormStock] = useState('20');
  const [formImage, setFormImage] = useState('/images/prod-laptop.jpg');
  const [uploadingImg, setUploadingImg] = useState(false);

  const [newCatName, setNewCatName] = useState('');
  const [newBrandName, setNewBrandName] = useState('');
  const [invFilter, setInvFilter] = useState<'all' | 'low'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  const openAddProduct = () => {
    setEditingProd(null);
    setFormName('');
    setFormSku(`VRK-NEW-${Math.floor(100 + Math.random() * 899)}`);
    setFormHsn('84713010');
    setFormBrand('Lenovo');
    setFormCat('laptops');
    setFormPrice('85000');
    setFormStock('20');
    setFormImage('/images/prod-laptop.jpg');
    setEditModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProd(p);
    setFormName(p.name);
    setFormSku(p.sku);
    setFormHsn(p.hsnCode);
    setFormBrand(p.brand);
    setFormCat(p.categoryId);
    setFormPrice(String(p.priceExclGst));
    setFormStock(String(p.stock));
    setFormImage(p.images[0]);
    setEditModalOpen(true);
  };

  const handleCloudinaryUpload = async (file: File) => {
    setUploadingImg(true);
    try {
      const url = await uploadToCloudinary(file);
      setFormImage(url);
      pushToast({ type: 'success', title: `Uploaded to Cloudinary (${CLOUDINARY_CLOUD_NAME})` });
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setFormImage(reader.result);
      };
      reader.readAsDataURL(file);
      pushToast({
        type: 'info',
        title: 'Local Image Preview Attached',
        description: `To upload directly to Cloudinary (${CLOUDINARY_CLOUD_NAME}), create an unsigned preset named vrk_unsigned.`,
      });
    } finally {
      setUploadingImg(false);
    }
  };

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Math.max(500, Number(formPrice) || 10000);
    const stockNum = Math.max(0, Number(formStock) || 0);
    if (editingProd) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProd.id
            ? {
                ...p,
                name: formName,
                shortName: formName.slice(0, 34),
                sku: formSku,
                hsnCode: formHsn,
                brand: formBrand,
                categoryId: formCat,
                priceExclGst: priceNum,
                stock: stockNum,
                images: [formImage, ...p.images.slice(1)],
              }
            : p
        )
      );
      pushToast({ type: 'success', title: 'Product Updated', description: formName });
    } else {
      const created: Product = {
        ...products[0],
        id: `vrk-custom-${Date.now()}`,
        sku: formSku,
        hsnCode: formHsn,
        name: formName,
        shortName: formName.slice(0, 34),
        brand: formBrand,
        categoryId: formCat,
        priceExclGst: priceNum,
        mrpInclGst: Math.round(priceNum * 1.32),
        stock: stockNum,
        images: [formImage],
        badge: 'New Arrival',
        isNewArrival: true,
        reviews: [],
      };
      setProducts((prev) => [created, ...prev]);
      pushToast({ type: 'success', title: 'New Product Published', description: formName });
    }
    setEditModalOpen(false);
  };

  if (module === 'products') {
    const list = products.filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.sku.toLowerCase().includes(query.toLowerCase()) ||
        p.brand.toLowerCase().includes(query.toLowerCase())
    );
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3" style={{ color: 'var(--text-muted)' }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SKU, name or brand..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
            />
          </div>
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openAddProduct}>
            Add Hardware SKU
          </Button>
        </div>

        <div className="surface-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">SKU / HSN</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5 text-right">Base (Excl. GST)</th>
                <th className="p-3.5 text-right">Stock</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {list.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5 flex items-center gap-3">
                    <img src={p.images[0]} alt="" className="w-11 h-9 rounded-lg object-cover shrink-0" />
                    <div>
                      <p className="font-semibold">{p.shortName}</p>
                      <p style={{ color: 'var(--text-muted)' }}>{p.brand}</p>
                    </div>
                  </td>
                  <td className="p-3.5 font-mono-num">
                    {p.sku}
                    <span className="block text-[10px]" style={{ color: 'var(--text-muted)' }}>HSN {p.hsnCode}</span>
                  </td>
                  <td className="p-3.5 capitalize">{p.categoryId}</td>
                  <td className="p-3.5 text-right font-mono-num font-bold">{formatINR(p.priceExclGst)}</td>
                  <td className="p-3.5 text-right font-mono-num">
                    <Badge tone={p.stock <= 0 ? 'danger' : p.stock <= p.lowStockThreshold ? 'warning' : 'success'}>
                      {p.stock}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        onClick={() => openEditProduct(p)}
                        className="p-1.5 rounded-lg border cursor-pointer"
                        style={{ borderColor: 'var(--border-subtle)' }}
                        aria-label="Edit product"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(p)}
                        className="p-1.5 rounded-lg border cursor-pointer"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--status-danger)' }}
                        aria-label="Delete product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Modal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={editingProd ? `Edit ${editingProd.shortName}` : 'Add New Hardware SKU'}
        >
          <form onSubmit={saveProduct} className="space-y-4">
            <Input label="Product Title" required value={formName} onChange={(e) => setFormName(e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="SKU" required value={formSku} onChange={(e) => setFormSku(e.target.value)} />
              <Input label="HSN Code" required value={formHsn} onChange={(e) => setFormHsn(e.target.value)} />
              <Input label="Brand" required value={formBrand} onChange={(e) => setFormBrand(e.target.value)} />
              <Select
                label="Category"
                value={formCat}
                onChange={(e) => setFormCat(e.target.value)}
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
              />
              <Input label="Base Price (Excl. GST)" type="number" required value={formPrice} onChange={(e) => setFormPrice(e.target.value)} />
              <Input label="Stock Units" type="number" required value={formStock} onChange={(e) => setFormStock(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Input label="Product Image URL" value={formImage} onChange={(e) => setFormImage(e.target.value)} />
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer" style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-subtle)' }}>
                <Upload className="w-3.5 h-3.5" />
                {uploadingImg ? 'Uploading to Cloudinary...' : `Upload via Cloudinary (${CLOUDINARY_CLOUD_NAME})`}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleCloudinaryUpload(f);
                  }}
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" type="button" onClick={() => setEditModalOpen(false)}>Cancel</Button>
              <Button type="submit">Save Hardware</Button>
            </div>
          </form>
        </Modal>

        <Modal
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          title="Confirm SKU Deletion"
          maxWidth="sm"
          footer={
            <>
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button
                variant="danger"
                onClick={() => {
                  if (!deleteTarget) return;
                  setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
                  pushToast({ type: 'info', title: 'SKU Removed', description: deleteTarget.shortName });
                  setDeleteTarget(null);
                }}
              >
                Delete SKU
              </Button>
            </>
          }
        >
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Remove <strong>{deleteTarget?.name}</strong> from the active catalog?
          </p>
        </Modal>
      </div>
    );
  }

  if (module === 'categories') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base">Hardware Categories</h2>
            <div className="flex gap-2">
              <input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category..."
                className="h-8 px-2.5 rounded-lg border text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
              />
              <Button
                size="xs"
                onClick={() => {
                  if (!newCatName.trim()) return;
                  setCategories((prev) => [
                    ...prev,
                    {
                      id: newCatName.toLowerCase().replace(/\s+/g, '-'),
                      name: newCatName,
                      slug: newCatName.toLowerCase().replace(/\s+/g, '-'),
                      description: 'Enterprise hardware category',
                      iconName: 'Cpu',
                      image: '/images/prod-workstation.jpg',
                      productCount: 0,
                      subcategories: ['Standard'],
                      active: true,
                    },
                  ]);
                  setNewCatName('');
                  pushToast({ type: 'success', title: 'Category Added' });
                }}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            {categories.map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p style={{ color: 'var(--text-muted)' }}>{c.subcategories.join(' · ')}</p>
                </div>
                <Button
                  size="xs"
                  variant={c.active ? 'teal' : 'outline'}
                  onClick={() =>
                    setCategories((prev) => prev.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x)))
                  }
                >
                  {c.active ? 'Active' : 'Hidden'}
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base">Authorized Brands</h2>
            <div className="flex gap-2">
              <input
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                placeholder="Add brand..."
                className="h-8 px-2.5 rounded-lg border text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
              />
              <Button
                size="xs"
                onClick={() => {
                  if (!newBrandName.trim()) return;
                  setBrands((prev) => [
                    ...prev,
                    {
                      id: newBrandName.toLowerCase(),
                      name: newBrandName,
                      tagline: 'Enterprise Partner',
                      categoryFocus: 'Hardware',
                      active: true,
                    },
                  ]);
                  setNewBrandName('');
                  pushToast({ type: 'success', title: 'Brand Added' });
                }}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            {brands.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{b.name}</p>
                  <p style={{ color: 'var(--text-muted)' }}>{b.categoryFocus}</p>
                </div>
                <Button
                  size="xs"
                  variant={b.active ? 'primary' : 'outline'}
                  onClick={() => setBrands((prev) => prev.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x)))}
                >
                  {b.active ? 'Visible' : 'Disabled'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (module === 'inventory') {
    const invList = products.filter((p) => (invFilter === 'low' ? p.stock <= p.lowStockThreshold : true));
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button size="sm" variant={invFilter === 'all' ? 'primary' : 'outline'} onClick={() => setInvFilter('all')}>
            All Inventory ({products.length})
          </Button>
          <Button size="sm" variant={invFilter === 'low' ? 'primary' : 'outline'} onClick={() => setInvFilter('low')}>
            Low / Out of Stock Alerts
          </Button>
        </div>

        <div className="surface-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th className="p-3.5">SKU & Hardware</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Current Units</th>
                <th className="p-3.5 text-right">Quick Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {invList.map((p) => {
                const st = getStockStatus(p);
                return (
                  <tr key={p.id}>
                    <td className="p-3.5">
                      <p className="font-semibold">{p.shortName}</p>
                      <p className="font-mono-num text-[11px]" style={{ color: 'var(--text-muted)' }}>{p.sku}</p>
                    </td>
                    <td className="p-3.5">
                      <Badge tone={st === 'in-stock' ? 'success' : st === 'low-stock' ? 'warning' : 'danger'} dot>
                        {st}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-right font-mono-num font-bold text-sm">{p.stock}</td>
                    <td className="p-3.5 text-right space-x-1.5">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, stock: x.stock + 10 } : x)));
                          pushToast({ type: 'success', title: `Restocked +10`, description: p.shortName });
                        }}
                      >
                        +10 Units
                      </Button>
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => {
                          setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, stock: x.stock + 25 } : x)));
                          pushToast({ type: 'success', title: `Restocked +25`, description: p.shortName });
                        }}
                      >
                        +25
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (module === 'orders') {
    const filteredOrders = orders.filter((o) => (orderStatusFilter === 'all' ? true : o.status === orderStatusFilter));
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {['all', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
            <Button
              key={s}
              size="xs"
              variant={orderStatusFilter === s ? 'primary' : 'outline'}
              onClick={() => setOrderStatusFilter(s)}
            >
              {s === 'all' ? 'All Orders' : s}
            </Button>
          ))}
        </div>

        <div className="surface-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th className="p-3.5">Order / Invoice</th>
                <th className="p-3.5">Customer & GSTIN</th>
                <th className="p-3.5 text-right">Total</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Fulfillment Status</th>
                <th className="p-3.5 text-right">Tax Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {filteredOrders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3.5 font-mono-num">
                    <span className="font-bold block">{o.id}</span>
                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{o.invoiceNo}</span>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold">{o.companyName || o.customerName}</p>
                    <p className="font-mono-num text-[11px]" style={{ color: 'var(--text-muted)' }}>{o.gstin || 'Retail'}</p>
                  </td>
                  <td className="p-3.5 text-right font-mono-num font-bold">{formatINR(o.totalPayable)}</td>
                  <td className="p-3.5">{o.paymentMethod} · {o.paymentStatus}</td>
                  <td className="p-3.5">
                    <select
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                      className="h-8 px-2 rounded-lg border text-xs outline-none cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                    >
                      {['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5 text-right">
                    <Button size="xs" variant="outline" onClick={() => setActiveInvoiceOrder(o)}>
                      Inspect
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

  return (
    <div className="surface-card rounded-2xl overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
            <th className="p-3.5">Customer / Entity</th>
            <th className="p-3.5">Segment</th>
            <th className="p-3.5">GSTIN</th>
            <th className="p-3.5">City</th>
            <th className="p-3.5 text-right">Orders</th>
            <th className="p-3.5 text-right">Lifetime Spend</th>
            <th className="p-3.5">Account Tier</th>
          </tr>
        </thead>
        <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {customers.map((c) => (
            <tr key={c.id}>
              <td className="p-3.5">
                <p className="font-semibold">{c.companyName || c.name}</p>
                <p style={{ color: 'var(--text-muted)' }}>{c.email}</p>
              </td>
              <td className="p-3.5"><Badge tone={c.type === 'Business (B2B)' ? 'teal' : 'neutral'}>{c.type}</Badge></td>
              <td className="p-3.5 font-mono-num">{c.gstin ?? '—'}</td>
              <td className="p-3.5">{c.city}</td>
              <td className="p-3.5 text-right font-mono-num">{c.totalOrders}</td>
              <td className="p-3.5 text-right font-mono-num font-bold">{formatINR(c.totalSpend)}</td>
              <td className="p-3.5"><Badge tone={c.status === 'VIP' ? 'primary' : c.status === 'Pending KYC' ? 'warning' : 'success'}>{c.status}</Badge></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
