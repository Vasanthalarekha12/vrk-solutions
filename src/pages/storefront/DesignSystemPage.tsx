import React, { useState } from 'react';
import { Moon, Search, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState, ProductCardSkeleton } from '../../components/ui/EmptyAndLoadingStates';
import { Input, Select } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { ProductCard } from '../../components/ui/ProductCard';

export const DesignSystemPage: React.FC = () => {
  const { theme, toggleTheme, products, pushToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  const colorTokens = [
    { name: 'Canvas Background', varName: '--bg-canvas' },
    { name: 'Surface Card', varName: '--bg-surface' },
    { name: 'Subtle Surface', varName: '--bg-subtle' },
    { name: 'Accent Primary (Cobalt)', varName: '--accent-primary' },
    { name: 'Accent Secondary (B2B Teal)', varName: '--accent-secondary' },
    { name: 'Success', varName: '--status-success' },
    { name: 'Warning', varName: '--status-warning' },
    { name: 'Danger', varName: '--status-danger' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <Badge tone="primary">VRK Design System v1.0</Badge>
          <h1 className="font-display font-extrabold text-3xl mt-2">
            Enterprise UI Component Library & Theme Tokens
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Interactive token & component reference across Light ("Precision Alabaster") and Dark ("Carbon Silicon") modes.
          </p>
        </div>
        <Button leftIcon={theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} onClick={toggleTheme}>
          Switch to {theme === 'light' ? 'Dark' : 'Light'} Theme
        </Button>
      </div>

      {/* Color Tokens */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl">1. Semantic Color Tokens ({theme.toUpperCase()})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {colorTokens.map((c) => (
            <div key={c.varName} className="surface-card rounded-2xl p-3.5 space-y-2.5">
              <div className="h-14 rounded-xl border" style={{ backgroundColor: `var(${c.varName})`, borderColor: 'var(--border-strong)' }} />
              <div>
                <p className="font-semibold text-xs">{c.name}</p>
                <p className="font-mono-num text-[11px]" style={{ color: 'var(--text-muted)' }}>{c.varName}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl">2. Typography Scale</h2>
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <div>
            <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>Display H1 · Plus Jakarta Sans 800</span>
            <p className="font-display font-extrabold text-3xl sm:text-4xl">Precision Enterprise Hardware</p>
          </div>
          <div>
            <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>Section H2 · Plus Jakarta Sans 700</span>
            <p className="font-display font-bold text-2xl">Workstation & Fleet Procurement</p>
          </div>
          <div>
            <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>Body · Inter 400/500</span>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Balanced body copy optimized for technical specifications, GST breakdown clarity, and mobile readability.
            </p>
          </div>
          <div>
            <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>Monospace Tabular · JetBrains Mono</span>
            <p className="font-mono-num font-bold text-lg">₹1,35,500 · GSTIN 36AABCV9941K1Z4 · HSN 84713010</p>
          </div>
        </div>
      </section>

      {/* Buttons & Badges */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl">3. Buttons, Badges & Interactive States</h2>
        <div className="surface-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary Action</Button>
            <Button variant="teal">B2B Teal Action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Destructive</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <Badge tone="primary">Enterprise Choice</Badge>
            <Badge tone="teal" dot>B2B GST Ready</Badge>
            <Badge tone="success" dot>In Stock</Badge>
            <Badge tone="warning" dot>Low Stock</Badge>
            <Badge tone="danger" dot>Out of Stock</Badge>
            <Badge tone="info">New Arrival</Badge>
          </div>
          <div className="flex flex-wrap gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <Button size="sm" variant="outline" onClick={() => pushToast({ type: 'success', title: 'Success Toast Triggered', description: 'Action saved cleanly.' })}>
              Trigger Success Toast
            </Button>
            <Button size="sm" variant="outline" onClick={() => pushToast({ type: 'error', title: 'Error Toast Triggered', description: 'Network or validation alert.' })}>
              Trigger Error Toast
            </Button>
            <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
              Open Sample Dialog Modal
            </Button>
          </div>
        </div>
      </section>

      {/* Inputs */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl">4. Form Controls & Validation States</h2>
        <div className="surface-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          <Input label="Standard Search Input" placeholder="Search SKU or model..." leftIcon={<Search className="w-4 h-4" />} />
          <Input label="Error Validation State" defaultValue="INVALID-GST" error="Enter valid 15-character GSTIN" />
          <Select
            label="Dropdown Select"
            options={[
              { value: 'b2b', label: 'Business (Excl. 18% GST)' },
              { value: 'b2c', label: 'Retail (Incl. 18% GST)' },
            ]}
          />
        </div>
      </section>

      {/* Product Card, Skeleton & Empty State */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl">5. Product Card, Skeleton Loader & Empty State</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <ProductCard product={products[0]} />
          <ProductCardSkeleton />
          <EmptyState
            icon={<Search className="w-6 h-6" />}
            title="Empty State Pattern"
            description="Used consistently for empty cart, empty wishlist, and zero search results."
            actionLabel="Primary Recovery"
            onAction={() => pushToast({ type: 'info', title: 'Recovery Action Clicked' })}
          />
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Reusable Dialog Component" subtitle="Accessible modal with keyboard ESC support">
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          All confirmation dialogs, GST invoice previews, product zoom views, and admin edit forms share this uniform
          elevation and spacing system.
        </p>
      </Modal>
    </div>
  );
};
