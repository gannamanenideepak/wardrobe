import type { Category, ClothingItem, Formality, Fit, Profile, Season } from './types';
import { emptyProfile } from './types';

export const DEMO_PROFILE: Profile = {
  ...emptyProfile(),
  name: 'Aarav',
  style: 'Quietly polished, with room to move',
  personality: ['quiet', 'classic'],
  skinTone: 'warm medium',
  undertone: 'warm',
  hairColour: 'soft black',
  hairstyle: 'short and natural',
  bodyShape: 'not specified',
  heightCm: 175,
  fitPreference: 'regular',
  favouriteColours: ['cream', 'navy', 'olive', 'terracotta'],
  avoidedColours: ['mustard'],
  favouriteItems: ['demo-01', 'demo-13', 'demo-21'],
  lifestyle: ['work', 'college', 'travel'],
  typicalWeek: 'Workdays, a college day and occasional dinners. I like comfortable layers and clean lines.',
  comfortRules: ['soft-fabrics', 'loose-fit'],
  traditionalWear: 'Occasional kurta sets',
  climate: 'warm with occasional rain',
  city: '',
};

type DemoRow = [
  name: string,
  category: Category,
  subType: string,
  colour: string,
  colourName: string,
  pattern: string,
  fabric: string,
  seasons: Season[],
  formality: Formality,
  fit: Fit,
];

const rows: DemoRow[] = [
  ['Cream linen shirt', 'top', 'Button-up shirt', 'cream', 'Cream', 'Solid', 'Linen', ['spring', 'summer', 'autumn'], 'smart', 'regular'],
  ['White cotton tee', 'top', 'Classic T-shirt', 'white', 'White', 'Solid', 'Cotton', ['spring', 'summer', 'autumn'], 'casual', 'regular'],
  ['Sage overshirt', 'outerwear', 'Overshirt', 'sage', 'Sage', 'Solid', 'Cotton twill', ['spring', 'autumn'], 'smart', 'relaxed'],
  ['Navy button shirt', 'top', 'Button-up shirt', 'navy', 'Navy', 'Solid', 'Cotton poplin', ['spring', 'summer', 'autumn'], 'formal', 'regular'],
  ['Terracotta kurta', 'top', 'Kurta', 'terracotta', 'Terracotta', 'Solid', 'Cotton', ['spring', 'summer', 'autumn'], 'smart', 'relaxed'],
  ['Black fine knit', 'top', 'Fine gauge knit', 'black', 'Ink black', 'Solid', 'Merino blend', ['autumn', 'winter'], 'smart', 'fitted'],
  ['Ivory silk shirt', 'top', 'Silk shirt', 'ivory', 'Ivory', 'Solid', 'Silk', ['spring', 'summer'], 'formal', 'regular'],
  ['Olive utility jacket', 'outerwear', 'Utility jacket', 'olive', 'Olive', 'Solid', 'Canvas', ['autumn', 'winter'], 'casual', 'relaxed'],
  ['Dusty blue chambray', 'top', 'Chambray shirt', 'denim', 'Denim blue', 'Solid', 'Chambray', ['spring', 'summer', 'autumn'], 'casual', 'regular'],
  ['Mustard casual tee', 'top', 'Classic T-shirt', 'mustard', 'Mustard', 'Solid', 'Cotton', ['spring', 'summer'], 'casual', 'relaxed'],
  ['Wine linen kurta', 'top', 'Kurta', 'maroon', 'Maroon', 'Solid', 'Linen', ['spring', 'autumn'], 'smart', 'relaxed'],
  ['Grey merino layer', 'outerwear', 'Light layer', 'grey', 'Soft grey', 'Solid', 'Merino', ['autumn', 'winter'], 'smart', 'regular'],
  ['Indigo straight jeans', 'bottom', 'Straight jeans', 'navy', 'Indigo', 'Solid', 'Denim', ['spring', 'summer', 'autumn', 'winter'], 'casual', 'regular'],
  ['Black tailored trousers', 'bottom', 'Tailored trousers', 'black', 'Ink black', 'Solid', 'Wool blend', ['autumn', 'winter'], 'formal', 'regular'],
  ['Sand linen trousers', 'bottom', 'Linen trousers', 'cream', 'Sand', 'Solid', 'Linen', ['spring', 'summer'], 'smart', 'relaxed'],
  ['Olive cargo trousers', 'bottom', 'Cargo trousers', 'olive', 'Olive', 'Solid', 'Cotton canvas', ['autumn', 'winter'], 'casual', 'relaxed'],
  ['Charcoal denim jeans', 'bottom', 'Slim jeans', 'charcoal', 'Charcoal', 'Solid', 'Denim', ['spring', 'summer', 'autumn'], 'casual', 'fitted'],
  ['Cream churidar', 'bottom', 'Churidar', 'cream', 'Cream', 'Solid', 'Cotton', ['spring', 'summer', 'autumn'], 'smart', 'regular'],
  ['Cognac corduroy trousers', 'bottom', 'Corduroy trousers', 'brown', 'Cognac', 'Ribbed', 'Corduroy', ['autumn', 'winter'], 'smart', 'regular'],
  ['Navy pleated trousers', 'bottom', 'Pleated trousers', 'navy', 'Navy', 'Solid', 'Wool blend', ['autumn', 'winter'], 'formal', 'regular'],
  ['Tan leather loafers', 'footwear', 'Loafers', 'brown', 'Cognac', 'Solid', 'Leather', ['spring', 'summer', 'autumn'], 'smart', 'regular'],
  ['White canvas sneakers', 'footwear', 'Sneakers', 'white', 'White', 'Solid', 'Canvas', ['spring', 'summer', 'autumn'], 'casual', 'regular'],
  ['Black derby shoes', 'footwear', 'Derby shoes', 'black', 'Ink black', 'Solid', 'Leather', ['autumn', 'winter'], 'formal', 'regular'],
  ['Brown leather sandals', 'footwear', 'Sandals', 'brown', 'Cognac', 'Solid', 'Leather', ['spring', 'summer'], 'casual', 'regular'],
  ['Cream ballet flats', 'footwear', 'Ballet flats', 'cream', 'Cream', 'Solid', 'Leather', ['spring', 'summer', 'autumn'], 'smart', 'regular'],
  ['Dark green ankle boots', 'footwear', 'Ankle boots', 'olive', 'Deep olive', 'Solid', 'Leather', ['autumn', 'winter'], 'smart', 'regular'],
  ['Brass wrist watch', 'accessory', 'Watch', 'brown', 'Brass / brown', 'Solid', 'Metal & leather', ['all'], 'smart', 'regular'],
  ['Woven leather belt', 'accessory', 'Belt', 'brown', 'Cognac', 'Woven', 'Leather', ['all'], 'smart', 'regular'],
  ['Sage silk scarf', 'accessory', 'Scarf', 'sage', 'Sage', 'Solid', 'Silk', ['autumn', 'winter'], 'smart', 'regular'],
  ['Natural canvas tote', 'accessory', 'Tote bag', 'cream', 'Natural', 'Solid', 'Canvas', ['all'], 'casual', 'regular'],
  ['Pearl stud earrings', 'accessory', 'Stud earrings', 'ivory', 'Pearl', 'Solid', 'Pearl', ['all'], 'formal', 'regular'],
  ['Navy cotton cap', 'accessory', 'Cap', 'navy', 'Navy', 'Solid', 'Cotton', ['spring', 'summer', 'autumn'], 'casual', 'regular'],
  ['Rust wool coat', 'outerwear', 'Wool coat', 'rust', 'Rust', 'Solid', 'Wool', ['autumn', 'winter'], 'formal', 'relaxed'],
  ['Ivory kurta set', 'top', 'Kurta set', 'ivory', 'Ivory', 'Solid', 'Cotton silk', ['spring', 'summer'], 'smart', 'relaxed'],
  ['Maroon tailored blazer', 'outerwear', 'Blazer', 'maroon', 'Maroon', 'Solid', 'Wool blend', ['autumn', 'winter'], 'formal', 'regular'],
  ['Linen camp collar shirt', 'top', 'Camp collar shirt', 'terracotta', 'Terracotta', 'Solid', 'Linen', ['spring', 'summer'], 'casual', 'relaxed'],
];

const palettes: Record<string, string> = {
  cream: '#d8c9ae', ivory: '#e9dfcc', white: '#f4f1e8', black: '#292a28', charcoal: '#55534f',
  grey: '#96958e', navy: '#293b54', denim: '#66839b', sage: '#8b957d', olive: '#6d7050',
  terracotta: '#b56e52', rust: '#9b5038', mustard: '#c49a45', maroon: '#713d44', brown: '#8b6247', teal: '#376c68',
};

export function createDemoItems(): ClothingItem[] {
  return rows.map((row, index) => {
    const [name, category, subType, colour, colourName, pattern, fabric, seasons, formality, fit] = row;
    const id = `demo-${String(index + 1).padStart(2, '0')}`;
    return {
      id, name, category, subType, colour, colourName, pattern, fabric, seasons, formality, fit,
      favourite: ['demo-01', 'demo-05', 'demo-13', 'demo-21', 'demo-34'].includes(id),
      status: 'clean', image: `/demo/garment-${String(index + 1).padStart(2, '0')}.svg`,
      dominantColours: [palettes[colour] ?? '#8b8175', '#f4ead9', '#5c4636'],
      createdAt: new Date('2026-01-01T00:00:00.000Z').toISOString(), isDemo: true,
      lastWorn: index % 4 === 0 ? '2026-12-10' : undefined,
    };
  });
}
