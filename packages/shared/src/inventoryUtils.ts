import { ITEM_TEMPLATES } from './items.js';
import { MAX_QUEST_INVENTORY_SIZE, type ItemInstance, type PlayerState } from './types.js';

export const MAX_INVENTORY_SIZE = 32;
export const AUTO_GOLD_PICKUP_RADIUS = 1.5;

export function canFitItemInInventory(
  player: Pick<PlayerState, 'inventory'> & Partial<Pick<PlayerState, 'questItems'>>,
  item: Pick<ItemInstance, 'templateId'> & Partial<Pick<ItemInstance, 'kind' | 'id'>>
): boolean {
  const tpl = ITEM_TEMPLATES[item.templateId];
  if (item.kind === 'quest' || tpl?.kind === 'quest') {
    const pouch = player.questItems ?? [];
    const key = item.templateId || item.id;
    if (key && pouch.some((q) => q.templateId === key || q.id === key)) {
      return true;
    }
    return pouch.length < MAX_QUEST_INVENTORY_SIZE;
  }
  if (tpl?.stackable && player.inventory.some((i) => i.templateId === item.templateId)) {
    return true;
  }
  return player.inventory.length < MAX_INVENTORY_SIZE;
}
