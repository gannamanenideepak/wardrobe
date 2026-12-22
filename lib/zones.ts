import type { ClothingItem } from './types';

export type Zone = 'rail' | 'clip' | 'shelf' | 'drawer' | 'rack';

/** Where a piece lives inside the wardrobe. */
export function zoneFor(item: ClothingItem): Zone {
  if (item.category === 'footwear') return 'rack';
  if (item.category === 'accessory') return 'drawer';
  if (/knit|layer/i.test(item.subType)) return 'shelf';
  if (item.category === 'bottom') return 'clip';
  return 'rail';
}

export const ZONE_LABEL: Record<Zone, string> = {
  rail: 'Hanging rail',
  clip: 'Clip hangers',
  shelf: 'Folded shelves',
  drawer: 'Accessory drawers',
  rack: 'Shoe rack',
};
