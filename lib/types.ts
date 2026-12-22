export type Category = 'top' | 'bottom' | 'footwear' | 'accessory' | 'outerwear';
export type ItemStatus = 'clean' | 'laundry' | 'retired';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'all';
export type Formality = 'casual' | 'smart' | 'formal';
export type Fit = 'relaxed' | 'regular' | 'fitted' | 'oversized';
export type Theme = 'day' | 'night';
export type Slot = 'topId' | 'bottomId' | 'footwearId' | 'accessoryId';

export interface ClothingItem {
  id: string;
  name: string;
  category: Category;
  subType: string;
  colour: string;
  colourName: string;
  pattern: string;
  fabric: string;
  seasons: Season[];
  formality: Formality;
  fit: Fit;
  favourite: boolean;
  status: ItemStatus;
  image: string;
  dominantColours: string[];
  createdAt: string;
  lastWorn?: string;
  notes?: string;
  isDemo?: boolean;
}

export interface Profile {
  id: 'me';
  name: string;
  style: string;
  personality: string[];
  skinTone: string;
  undertone: string;
  hairColour: string;
  hairstyle: string;
  bodyShape: string;
  heightCm: number | null;
  fitPreference: Fit;
  favouriteColours: string[];
  avoidedColours: string[];
  favouriteItems: string[];
  lifestyle: string[];
  typicalWeek: string;
  comfortRules: string[];
  traditionalWear: string;
  climate: string;
  city: string;
  profilePhoto?: string;
}

export interface DayPlan {
  id: string;
  date: string;
  occasion: string;
  topId: string | null;
  bottomId: string | null;
  footwearId: string | null;
  accessoryId: string | null;
  locked: boolean;
  worn: boolean;
  reason: string;
}

export interface SavedLook {
  id: string;
  name: string;
  itemIds: string[];
  createdAt: string;
}

export interface AppSettings {
  id: 'settings';
  theme: Theme;
  initialized: boolean;
  city: string;
  weather?: WeatherDay[];
  weights: {
    colour: number;
    formality: number;
    pattern: number;
    undertone: number;
    personality: number;
    fit: number;
    favourite: number;
    novelty: number;
    comfort: number;
  };
}

export interface WeatherDay {
  date: string;
  temp: number;
  code: number;
  label: string;
}

export interface BackupFile {
  app: 'almirah';
  version: 1;
  exportedAt: string;
  profile: Profile | null;
  items: ClothingItem[];
  days: DayPlan[];
  looks: SavedLook[];
  settings: AppSettings;
}

export const COLOUR_OPTIONS = [
  { id: 'cream', name: 'Cream', hex: '#e8ddc8' },
  { id: 'ivory', name: 'Ivory', hex: '#f1e8d7' },
  { id: 'white', name: 'White', hex: '#f5f3ed' },
  { id: 'black', name: 'Ink black', hex: '#292927' },
  { id: 'charcoal', name: 'Charcoal', hex: '#55534f' },
  { id: 'grey', name: 'Soft grey', hex: '#999790' },
  { id: 'navy', name: 'Navy', hex: '#26364e' },
  { id: 'denim', name: 'Denim blue', hex: '#617c95' },
  { id: 'sage', name: 'Sage', hex: '#89947a' },
  { id: 'olive', name: 'Olive', hex: '#686b46' },
  { id: 'terracotta', name: 'Terracotta', hex: '#b66e52' },
  { id: 'rust', name: 'Rust', hex: '#9b4e36' },
  { id: 'mustard', name: 'Mustard', hex: '#c49a45' },
  { id: 'maroon', name: 'Maroon', hex: '#703b42' },
  { id: 'brown', name: 'Cognac', hex: '#8b6247' },
  { id: 'teal', name: 'Deep teal', hex: '#376c68' },
] as const;

export const colourHex = (id: string) => COLOUR_OPTIONS.find((colour) => colour.id === id)?.hex ?? '#8b8175';

export const emptyProfile = (): Profile => ({
  id: 'me',
  name: '',
  style: 'Effortless everyday',
  personality: ['quiet'],
  skinTone: '',
  undertone: 'unsure',
  hairColour: '',
  hairstyle: '',
  bodyShape: '',
  heightCm: null,
  fitPreference: 'regular',
  favouriteColours: ['cream', 'navy'],
  avoidedColours: [],
  favouriteItems: [],
  lifestyle: ['work'],
  typicalWeek: '',
  comfortRules: ['soft-fabrics'],
  traditionalWear: 'Optional',
  climate: 'variable',
  city: '',
});

export const defaultSettings = (): AppSettings => ({
  id: 'settings',
  theme: 'day',
  initialized: false,
  city: '',
  weights: { colour: 1.5, formality: 1.4, pattern: 0.9, undertone: 0.4, personality: 0.7, fit: 0.6, favourite: 0.8, novelty: 0.9, comfort: 1.2 },
});
