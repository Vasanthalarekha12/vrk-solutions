import React, { useState } from 'react';
import {
  AlertOctagon,
  Building2,
  ChevronDown,
  Cpu,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { FAQ_ITEMS } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const AboutPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-3">
        <Badge tone="primary">About VRK Solutions</Badge>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
          Enterprise IT Hardware & Custom Workstation Engineering
        </h1>
        <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Headquartered at Secunderabad's Chenoy Trade Center technology corridor with Pan-India logistics, VRK Solutions
          delivers precision-built AI workstations, commercial laptop fleets, printers, and Wi-Fi 7 infrastructure for
          startups, R&D labs, architects, and individual creators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { icon: Cpu, title: 'Custom Workstation Lab', desc: 'Every bespoke rig receives 72-hour thermal, MemTest86, and GPU stress validation.' },
          { icon: Building2, title: 'B2B GST Procurement', desc: '100% HSN-compliant GST invoices with automated bulk tiers and corporate credit workflows.' },
          { icon: ShieldCheck, title: 'Authorized OEM Partner', desc: 'Direct channel sourcing from Lenovo, Dell, HP, ASUS, NVIDIA, AMD, Ubiquiti, and APC.' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="surface-card rounded-2xl p-6 space-y-2.5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base">{card.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate('shop', { category: 'all' })}>Browse Hardware</Button>
        <Button variant="teal" onClick={() => navigate('bulk-order')}>Request Corporate Quote</Button>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { user, submitCustomerEnquiry } = useApp();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [topic, setTopic] = useState('B2B Bulk Quote');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCustomerEnquiry({ name, email, topic, message });
    setMessage('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 min-w-0 space-y-5">
        <Badge tone="teal">24/7 Enterprise Support Desk</Badge>
        <h1 className="font-display font-extrabold text-3xl">Contact VRK Solutions</h1>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Reach out for custom workstation builds, multi-city IT deployments, GST billing queries, or warranty support.
        </p>

        <div className="space-y-3 text-xs">
          <div className="surface-card rounded-xl p-4 flex items-start gap-3">
            <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <p className="font-bold text-sm">Hyderabad HQ & Experience Lab</p>
              <p style={{ color: 'var(--text-secondary)' }}>Chenoy Trade Center, Parklane, Secunderabad, Telangana 500003</p>
            </div>
          </div>
          <div className="surface-card rounded-xl p-4 flex items-start gap-3">
            <Phone className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <p className="font-bold text-sm">Sales & B2B Desk</p>
              <p style={{ color: 'var(--text-secondary)' }}>+91 40 2789 4410 · +91 98490 44120 (Mon–Sat, 9:30 AM – 7:30 PM)</p>
            </div>
          </div>
          <div className="surface-card rounded-xl p-4 flex items-start gap-3">
            <Mail className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <p className="font-bold text-sm">Email & RFQ Desk</p>
              <p style={{ color: 'var(--text-secondary)' }}>procurement@vrksolutions.in · support@vrksolutions.in</p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-7 min-w-0 surface-card rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display font-bold text-xl">Send an Enquiry</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Your Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Work / Personal Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium">Topic</label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="h-10 px-3 rounded-lg border text-sm outline-none"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
          >
            <option>B2B Bulk Quote</option>
            <option>Custom AI / CAD Workstation Consultation</option>
            <option>GST Invoice & Input Credit</option>
            <option>Warranty & RMA Support</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium">Message</label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="p-3 rounded-xl border text-sm outline-none"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
            placeholder="Share required hardware specs, quantity, or order ID..."
          />
        </div>
        <Button type="submit" size="lg" leftIcon={<Send className="w-4 h-4" />}>
          Submit Enquiry
        </Button>
      </form>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const filtered = FAQ_ITEMS.filter(
    (f) => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <Badge tone="primary">Help Center</Badge>
        <h1 className="font-display font-extrabold text-3xl">Frequently Asked Questions</h1>
      </div>

      <div className="relative flex items-center">
        <Search className="w-4 h-4 absolute left-3.5" style={{ color: 'var(--text-muted)' }} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search GST billing, bulk discounts, burn-in testing, COD..."
          className="w-full h-11 pl-10 pr-4 rounded-xl border text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
        />
      </div>

      <div className="space-y-3">
        {filtered.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="surface-card rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="font-display font-bold text-sm sm:text-base">{item.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="px-5 pb-5 text-xs sm:text-sm leading-relaxed border-t pt-3" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ kind: 'shipping' | 'returns' | 'privacy' | 'terms' }> = ({ kind }) => {
  const copy = {
    shipping: {
      title: 'Shipping & Delivery Policy',
      badge: 'Pan-India Insured Logistics',
      sections: [
        ['Dispatch Timeline', 'In-stock laptops, monitors, peripherals, and networking hardware ship within 24 business hours from our Hyderabad hub. Custom VRK AI Workstations ship after 72-hour burn-in certification.'],
        ['Shipping Charges', 'Free insured courier shipping on all orders above ₹25,000. Orders below ₹25,000 carry a flat ₹499 insured transit fee.'],
        ['Transit Insurance', 'Every shipment is 100% insured against physical transit damage until signed delivery.'],
      ],
    },
    returns: {
      title: 'Returns, DOA & Warranty Policy',
      badge: '7-Day DOA Guarantee',
      sections: [
        ['Dead-on-Arrival (DOA) Replacement', 'Report physical damage or hardware defects within 7 days of delivery with unboxing video for immediate advance replacement.'],
        ['Sealed Product Returns', 'Unopened retail items with intact manufacturer security seals may be returned within 7 days subject to verification.'],
        ['OEM Warranty Coverage', 'All hardware includes official 1 to 5-year brand India warranty. B2B enterprise clients receive priority RMA facilitation.'],
      ],
    },
    privacy: {
      title: 'Privacy & Data Protection Policy',
      badge: 'DPDP Act Compliant',
      sections: [
        ['Data Collected', 'We collect only order fulfillment, GSTIN tax compliance, and delivery address records necessary to process hardware purchases and warranty registration.'],
        ['Zero Third-Party Sale', 'VRK Solutions never sells customer or corporate procurement data to third-party brokers.'],
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      badge: 'Commercial & Retail Terms',
      sections: [
        ['Pricing & GST', 'Retail mode displays prices inclusive of 18% GST. B2B mode displays base taxable price excluding GST for Input Tax Credit planning.'],
        ['Bulk Proforma Validity', 'Formal RFQ quotes are valid for 7 calendar days unless extended by your VRK account manager.'],
      ],
    },
  }[kind];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <Badge tone="primary">{copy.badge}</Badge>
        <h1 className="font-display font-extrabold text-3xl">{copy.title}</h1>
      </div>
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
        {copy.sections.map(([heading, body]) => (
          <div key={heading} className="space-y-1.5">
            <h2 className="font-display font-bold text-base flex items-center gap-2">
              <Truck className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              {heading}
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center" style={{ backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning)' }}>
        <AlertOctagon className="w-8 h-8" />
      </div>
      <p className="font-mono-num text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent-primary)' }}>
        Error 404 · Route Not Found
      </p>
      <h1 className="font-display font-extrabold text-3xl">Hardware Page Unavailable</h1>
      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        The SKU or page you requested has moved or is no longer active. Explore our current catalog or return home.
      </p>
      <div className="flex justify-center gap-3">
        <Button onClick={() => navigate('home')}>Return to Homepage</Button>
        <Button variant="outline" onClick={() => navigate('shop', { category: 'all' })}>Browse Catalog</Button>
      </div>
    </div>
  );
};
