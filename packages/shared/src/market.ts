import { ITEM_TEMPLATES } from './items.js';
import type { ItemInstance, MarketCategory, MarketItemPriceStat, MarketSaleRecord } from './types.js';

export const MAX_MARKET_LISTINGS_PER_PLAYER = 8;
export const MAX_MARKET_BUY_ORDERS_PER_PLAYER = 6;
export const MARKET_MIN_PRICE = 1;
export const MARKET_MAX_PRICE = 9_999_999;
export const MARKET_FEE_RATE = 0.05; // 5% Grand Exchange convenience fee on sales >= 20g
export const MAX_MARKET_RECENT_SALES = 60;
export const MARKET_LISTING_TTL_MS = 72 * 60 * 60 * 1000; // 72 hours
export const PLAYER_MAIL_POSTAGE_FEE = 10;
export const MAX_PLAYER_MAIL_INBOX = 30;
export const MAX_BLOCKED_PLAYERS = 50;

export const MARKET_CATEGORY_META: Array<{ id: MarketCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'equipment', label: 'Gear' },
  { id: 'consumable', label: 'Elixirs & Food' },
  { id: 'material', label: 'Herbs & Mats' },
  { id: 'scroll', label: 'Scrolls & Charms' },
  { id: 'tool', label: 'Tools' }
];

export function classifyMarketCategory(item: Pick<ItemInstance, 'templateId' | 'kind'>): MarketCategory {
  const tpl = ITEM_TEMPLATES[item.templateId];
  if (
    tpl?.scrollSpec ||
    item.templateId === 'safe_charm' ||
    item.templateId === 'starlight_stone' ||
    item.templateId.includes('scroll')
  ) {
    return 'scroll';
  }
  if (item.kind === 'equipment') return 'equipment';
  if (item.kind === 'consumable') return 'consumable';
  if (item.kind === 'tool') return 'tool';
  return 'material';
}

export function computeMarketSalePayout(priceGold: number): { feeGold: number; sellerNetGold: number } {
  const gross = Math.max(1, Math.floor(priceGold));
  const feeGold = gross >= 20 ? Math.max(1, Math.floor(gross * MARKET_FEE_RATE)) : 0;
  return {
    feeGold,
    sellerNetGold: Math.max(1, gross - feeGold)
  };
}

export function computeMarketPriceStats(sales: readonly MarketSaleRecord[]): Record<string, MarketItemPriceStat> {
  const grouped = new Map<string, { unitPrices: number[]; volume: number; lastSoldAt: number }>();
  for (const s of sales) {
    const qty = Math.max(1, s.quantity || 1);
    const unit = Math.max(1, Math.round(s.priceGold / qty));
    let bucket = grouped.get(s.templateId);
    if (!bucket) {
      bucket = { unitPrices: [], volume: 0, lastSoldAt: 0 };
      grouped.set(s.templateId, bucket);
    }
    bucket.unitPrices.push(unit);
    bucket.volume += qty;
    if (s.soldAt > bucket.lastSoldAt) bucket.lastSoldAt = s.soldAt;
  }

  const stats: Record<string, MarketItemPriceStat> = {};
  for (const [templateId, bucket] of grouped.entries()) {
    const sorted = [...bucket.unitPrices].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const medianUnitPrice =
      sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
    const avgUnitPrice = Math.round(sorted.reduce((sum, p) => sum + p, 0) / sorted.length);
    stats[templateId] = {
      templateId,
      medianUnitPrice,
      avgUnitPrice,
      volume: bucket.volume,
      lastSoldAt: bucket.lastSoldAt
    };
  }
  return stats;
}
