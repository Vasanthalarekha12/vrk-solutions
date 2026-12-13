import React from 'react';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/BrandLogo';

export const Footer: React.FC = () => {
  const { navigate, categories } = useApp();

  return (
    <footer
      className="border-t mt-16 pb-20 md:pb-8 no-print"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <BrandLogo />
          <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'var(--text-secondary)' }}>
            Enterprise IT hardware, custom AI & CAD workstations, commercial laptops, networking infrastructure, and
            GST-compliant corporate procurement across India.
          </p>
          <div className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              Chenoy Trade Center, Parklane, Secunderabad, Telangana 500003
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              +91 40 2789 4410 · Enterprise Desk: +91 98490 44120
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              procurement@vrksolutions.in
            </p>
          </div>
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
            style={{ backgroundColor: 'var(--accent-secondary-soft)', color: 'var(--accent-secondary)' }}
          >
            <ShieldCheck className="w-4 h-4" />
            Registered GSTIN: 36AABCV9941K1Z4
          </div>
        </div>

        <div>
          <h4 className="font-display font-bold text-sm mb-3.5" style={{ color: 'var(--text-primary)' }}>
            Hardware Catalog
          </h4>
          <ul className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => navigate('shop', { category: c.id })}
                  className="hover:underline cursor-pointer text-left"
                >
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-sm mb-3.5" style={{ color: 'var(--text-primary)' }}>
            Business & Account
          </h4>
          <ul className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <li><button onClick={() => navigate('bulk-order')} className="hover:underline cursor-pointer">Bulk Order & RFQ</button></li>
            <li><button onClick={() => navigate('dashboard')} className="hover:underline cursor-pointer">Customer Dashboard</button></li>
            <li><button onClick={() => navigate('track-order')} className="hover:underline cursor-pointer">Track Shipment</button></li>
            <li><button onClick={() => navigate('compare')} className="hover:underline cursor-pointer">Compare Hardware</button></li>
            <li><button onClick={() => navigate('design-system')} className="hover:underline cursor-pointer">UI Design System</button></li>
            <li><button onClick={() => navigate('admin')} className="hover:underline cursor-pointer">Admin Dashboard</button></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-sm mb-3.5" style={{ color: 'var(--text-primary)' }}>
            Company & Policies
          </h4>
          <ul className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <li><button onClick={() => navigate('about')} className="hover:underline cursor-pointer">About VRK Solutions</button></li>
            <li><button onClick={() => navigate('contact')} className="hover:underline cursor-pointer">Contact & Branches</button></li>
            <li><button onClick={() => navigate('faq')} className="hover:underline cursor-pointer">Frequently Asked Questions</button></li>
            <li><button onClick={() => navigate('shipping-policy')} className="hover:underline cursor-pointer">Shipping & Delivery Policy</button></li>
            <li><button onClick={() => navigate('returns-policy')} className="hover:underline cursor-pointer">Returns & Warranty Policy</button></li>
            <li><button onClick={() => navigate('privacy-policy')} className="hover:underline cursor-pointer">Privacy Policy</button></li>
            <li><button onClick={() => navigate('terms')} className="hover:underline cursor-pointer">Terms & Conditions</button></li>
          </ul>
        </div>
      </div>

      <div className="border-t py-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          <p>© 2026 VRK Solutions Enterprise Systems Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>UPI · Cards · Corporate NEFT · COD</span>
            <button onClick={() => navigate('not-found')} className="hover:underline cursor-pointer">
              Preview 404 State
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
