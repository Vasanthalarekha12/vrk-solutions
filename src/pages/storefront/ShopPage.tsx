import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeDisplayPrice, formatINR, getStockStatus } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState, ProductCardSkeleton } from '../../components/ui/EmptyAndLoadingStates';
import { ProductCard } from '../../components/ui/ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

interface ShopPageProps {
  searchMode?: boolean;
}

export const ShopPage: React.FC<ShopPageProps> = ({ searchMode = false }) => {
  const {
    products,
    categories,
    brands,
    shopCategory,
    setShopCategory,
    shopSubcategory,
    setShopSubcategory,
    searchQuery,
    setSearchQuery,
    customerMode,
    compareIds,
    navigate,
  } = useApp();

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<'all' | 'under-50k' | '50k-150k' | 'above-150k'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock' | 'low-stock'>('all');
  const [specFilter, setSpecFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [previewSkeleton, setPreviewSkeleton] = useState(false);

  const pageSize = 8;
  const activeCatObj = categories.find((c) => c.id === shopCategory);

  const toggleBrand = (brandName: string) => {
    setPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
  };

  const resetFilters = () => {
    setShopCategory('all');
    setShopSubcategory('all');
    setSelectedBrands([]);
    setPriceRange('all');
    setStockFilter('all');
    setSpecFilter('all');
    setSearchQuery('');
    setPage(1);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (shopCategory !== 'all' && p.categoryId !== shopCategory) return false;
      if (shopSubcategory !== 'all' && p.subcategory !== shopSubcategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;

      const displayPrice = computeDisplayPrice(p.priceExclGst, p.gstRate, customerMode);
      if (priceRange === 'under-50k' && displayPrice >= 50000) return false;
      if (priceRange === '50k-150k' && (displayPrice < 50000 || displayPrice > 150000)) return false;
      if (priceRange === 'above-150k' && displayPrice <= 150000) return false;

      const status = getStockStatus(p);
      if (stockFilter === 'in-stock' && status === 'out-of-stock') return false;
      if (stockFilter === 'low-stock' && status !== 'low-stock') return false;

      if (specFilter !== 'all') {
        const blob = `${p.name} ${p.summary} ${p.highlights.join(' ')} ${p.specs.map((s) => s.value).join(' ')}`.toLowerCase();
        if (!blob.includes(specFilter.toLowerCase())) return false;
      }

      if (q) {
        const hay = `${p.name} ${p.brand} ${p.sku} ${p.hsnCode} ${p.subcategory} ${p.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.priceExclGst - b.priceExclGst;
        case 'price-desc':
          return b.priceExclGst - a.priceExclGst;
        case 'rating':
          return b.rating - a.rating;
        case 'discount': {
          const da = (a.mrpInclGst - a.priceExclGst * 1.18) / a.mrpInclGst;
          const db = (b.mrpInclGst - b.priceExclGst * 1.18) / b.mrpInclGst;
          return db - da;
        }
        default:
          return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      }
    });

    return list;
  }, [
    products,
    shopCategory,
    shopSubcategory,
    selectedBrands,
    priceRange,
    stockFilter,
    specFilter,
    searchQuery,
    customerMode,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const paginatedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  const FilterPanel = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-base flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Filter className="w-4 h-4" />
          Refine Hardware
        </h3>
        <button onClick={resetFilters} className="text-xs font-medium flex items-center gap-1 cursor-pointer hover:underline" style={{ color: 'var(--accent-primary)' }}>
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Category
        </p>
        <div className="space-y-1">
          <button
            onClick={() => {
              setShopCategory('all');
              setShopSubcategory('all');
              setPage(1);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
            style={{
              backgroundColor: shopCategory === 'all' ? 'var(--accent-primary-soft)' : 'transparent',
              color: shopCategory === 'all' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            All Categories ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setShopCategory(cat.id);
                setShopSubcategory('all');
                setPage(1);
              }}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer flex justify-between"
              style={{
                backgroundColor: shopCategory === cat.id ? 'var(--accent-primary-soft)' : 'transparent',
                color: shopCategory === cat.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              <span className="truncate">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-2 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Brand
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {brands.map((b) => {
            const checked = selectedBrands.includes(b.name);
            return (
              <label key={b.id} className="flex items-center gap-2 text-xs cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBrand(b.name)}
                  className="rounded accent-[var(--accent-primary)]"
                />
                <span style={{ color: checked ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{b.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Price ({customerMode === 'b2b' ? 'Excl. GST' : 'Incl. GST'})
        </p>
        <div className="space-y-1">
          {[
            { id: 'all', label: 'Any Price' },
            { id: 'under-50k', label: `Under ${formatINR(50000)}` },
            { id: '50k-150k', label: `${formatINR(50000)} – ${formatINR(150000)}` },
            { id: 'above-150k', label: `Above ${formatINR(150000)}` },
          ].map((opt) => (
            <label key={opt.id} className="flex items-center gap-2 text-xs cursor-pointer py-1">
              <input
                type="radio"
                name="priceRange"
                checked={priceRange === opt.id}
                onChange={() => {
                  setPriceRange(opt.id as typeof priceRange);
                  setPage(1);
                }}
              />
              <span style={{ color: 'var(--text-secondary)' }}>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Spec Quick Filter */}
      <div className="space-y-2 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Technical Spec Filter
        </p>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Any' },
            { id: '4K', label: '4K Display' },
            { id: 'RTX', label: 'NVIDIA RTX' },
            { id: 'DDR5', label: 'DDR5' },
            { id: 'Thunderbolt', label: 'Thunderbolt 4' },
            { id: 'PoE', label: 'PoE+' },
          ].map((sp) => (
            <button
              key={sp.id}
              onClick={() => {
                setSpecFilter(sp.id);
                setPage(1);
              }}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer"
              style={{
                borderColor: specFilter === sp.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                backgroundColor: specFilter === sp.id ? 'var(--accent-primary-soft)' : 'var(--bg-subtle)',
                color: specFilter === sp.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              {sp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Availability */}
      <div className="space-y-2 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Availability
        </p>
        <div className="space-y-1 text-xs">
          {[
            { id: 'all', label: 'Show All Inventory' },
            { id: 'in-stock', label: 'In Stock Ready to Ship' },
            { id: 'low-stock', label: 'Low Stock Alerts' },
          ].map((st) => (
            <label key={st.id} className="flex items-center gap-2 cursor-pointer py-1">
              <input
                type="radio"
                name="stockFilter"
                checked={stockFilter === st.id}
                onChange={() => {
                  setStockFilter(st.id as typeof stockFilter);
                  setPage(1);
                }}
              />
              <span style={{ color: 'var(--text-secondary)' }}>{st.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            <button onClick={() => navigate('home')} className="hover:underline cursor-pointer">
              Home
            </button>
            <span>/</span>
            <span style={{ color: 'var(--text-primary)' }}>
              {searchMode ? 'Search Results' : activeCatObj ? activeCatObj.name : 'All IT Hardware'}
            </span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
            {searchMode && searchQuery
              ? `Search: "${searchQuery}"`
              : activeCatObj
              ? activeCatObj.name
              : 'Enterprise Hardware Catalog'}
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Showing <strong>{filteredProducts.length}</strong> verified SKUs ·{' '}
            {customerMode === 'b2b' ? 'B2B Excl. GST Input Credit pricing' : 'Retail Incl. 18% GST pricing'}
          </p>
        </div>

        {/* Compare & Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {compareIds.length > 0 && (
            <Button
              variant="teal"
              size="sm"
              leftIcon={<ArrowLeftRight className="w-3.5 h-3.5" />}
              onClick={() => navigate('compare')}
            >
              Compare ({compareIds.length})
            </Button>
          )}
          <button
            onClick={() => setPreviewSkeleton((s) => !s)}
            className="h-9 px-3 rounded-lg border text-xs font-medium cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            {previewSkeleton ? 'Hide Skeleton' : 'Skeleton State'}
          </button>
        </div>
      </div>

      {/* Subcategory Pills */}
      {activeCatObj && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShopSubcategory('all')}
            className="px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
            style={{
              borderColor: shopSubcategory === 'all' ? 'var(--accent-primary)' : 'var(--border-subtle)',
              backgroundColor: shopSubcategory === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface)',
              color: shopSubcategory === 'all' ? '#fff' : 'var(--text-secondary)',
            }}
          >
            All {activeCatObj.name.split('&')[0].trim()}
          </button>
          {activeCatObj.subcategories.map((sub) => (
            <button
              key={sub}
              onClick={() => setShopSubcategory(sub)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
              style={{
                borderColor: shopSubcategory === sub ? 'var(--accent-primary)' : 'var(--border-subtle)',
                backgroundColor: shopSubcategory === sub ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: shopSubcategory === sub ? '#fff' : 'var(--text-secondary)',
              }}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3 surface-card rounded-2xl p-5 sticky top-28">
          {FilterPanel}
        </aside>

        {/* Product Results Column */}
        <div className="lg:col-span-9 min-w-0 space-y-4">
          {/* Toolbar */}
          <div className="surface-card rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden"
                leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
                onClick={() => setMobileFilterOpen(true)}
              >
                Filters
              </Button>
              {searchQuery && (
                <Badge tone="primary">
                  Query: {searchQuery}
                  <button onClick={() => setSearchQuery('')} className="ml-1 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {selectedBrands.map((b) => (
                <Badge key={b} tone="neutral">
                  {b}
                  <button onClick={() => toggleBrand(b)} className="ml-1 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 px-3 rounded-lg text-xs font-medium border outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="featured">Sort: Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="discount">Highest Discount</option>
              </select>

              <div className="hidden sm:flex rounded-lg border p-0.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  onClick={() => setLayout('grid')}
                  className="p-1.5 rounded-md cursor-pointer"
                  style={{
                    backgroundColor: layout === 'grid' ? 'var(--bg-subtle)' : 'transparent',
                    color: layout === 'grid' ? 'var(--accent-primary)' : 'var(--text-muted)',
                  }}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setLayout('list')}
                  className="p-1.5 rounded-md cursor-pointer"
                  style={{
                    backgroundColor: layout === 'list' ? 'var(--bg-subtle)' : 'transparent',
                    color: layout === 'list' ? 'var(--accent-primary)' : 'var(--text-muted)',
                  }}
                  aria-label="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          {previewSkeleton ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <EmptyState
              icon={<Search className="w-6 h-6" />}
              title="No matching hardware found"
              description="Try clearing a brand or specification filter, or submit a custom sourcing request via our Bulk Order desk."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
              secondaryLabel="Request Custom Sourcing"
              onSecondaryAction={() => navigate('bulk-order')}
            />
          ) : layout === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} layout="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} layout="list" />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className="w-9 h-9 rounded-lg text-xs font-mono-num font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: page === n ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: page === n ? '#ffffff' : 'var(--text-primary)',
                    borderColor: page === n ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  {n}
                </button>
              ))}
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/55 backdrop-blur-[2px]" onClick={() => setMobileFilterOpen(false)}>
          <div
            className="w-80 max-w-[85vw] h-full overflow-y-auto p-5"
            style={{ backgroundColor: 'var(--bg-surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-4 mb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="font-display font-bold">Filter Catalog</span>
              <button onClick={() => setMobileFilterOpen(false)} className="p-1.5 rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterPanel}
            <div className="mt-6">
              <Button fullWidth onClick={() => setMobileFilterOpen(false)}>
                Apply Filters ({filteredProducts.length})
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
