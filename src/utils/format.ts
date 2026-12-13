import type { BulkTier, CustomerMode, Product, StockStatus } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function getStockStatus(product: Pick<Product, 'stock' | 'lowStockThreshold'>): StockStatus {
  if (product.stock <= 0) return 'out-of-stock';
  if (product.stock <= product.lowStockThreshold) return 'low-stock';
  return 'in-stock';
}

export function getAppliedBulkTier(tiers: BulkTier[], qty: number): BulkTier | null {
  let matched: BulkTier | null = null;
  for (const tier of tiers) {
    if (qty >= tier.minQty && (tier.maxQty === null || qty <= tier.maxQty)) {
      matched = tier;
    }
  }
  return matched;
}

export function computeUnitPriceExclGst(
  baseExclGst: number,
  variantDelta: number,
  tiers: BulkTier[],
  qty: number
): { unitExclGst: number; discountPercent: number; tier: BulkTier | null } {
  const adjusted = baseExclGst + variantDelta;
  const tier = getAppliedBulkTier(tiers, qty);
  const discountPercent = tier ? tier.discountPercent : 0;
  const unitExclGst = Math.round(adjusted * (1 - discountPercent / 100));
  return { unitExclGst, discountPercent, tier };
}

export function computeDisplayPrice(
  priceExclGst: number,
  gstRate: number,
  mode: CustomerMode
): number {
  if (mode === 'b2b') return Math.round(priceExclGst);
  return Math.round(priceExclGst * (1 + gstRate / 100));
}

export function validateGSTIN(gstin: string): boolean {
  const cleaned = gstin.trim().toUpperCase();
  if (!cleaned) return false;
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(cleaned);
}
