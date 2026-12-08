import { ITEM_TEMPLATES } from './items.js';
import type { ItemInstance, MarketCategory } from './types.js';

export const MAX_MARKET_LISTINGS_PER_PLAYER = 8;
export const MARKET_MIN_PRICE = 1;
export const MARKET_MAX_PRICE = 9_999_999;
export const MARKET_FEE_RATE = 0.05; // 5% Grand Exchange convenience fee on sales >= 20g
export const MAX_MARKET_RECENT_SALES = 20;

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
