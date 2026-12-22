/**
 * Almirah outfit engine — pure TypeScript, no React and no I/O.
 * A future AI model can implement `OutfitSuggester` without touching the UI.
 */
import type { Category, ClothingItem, Formality, Profile, Season } from './types';

export type Occasion = 'work' | 'college' | 'gym' | 'travel' | 'function' | 'casual';

export const OCCASIONS: { id: Occasion; label: string; formality: Formality; note: string }[] = [
  { id: 'work', label: 'Work', formality: 'smart', note: 'polished but easy to move in' },
  { id: 'college', label: 'College', formality: 'casual', note: 'comfortable across a long day' },
  { id: 'gym', label: 'Gym', formality: 'casual', note: 'movement first' },
  { id: 'travel', label: 'Travel', formality: 'casual', note: 'layers and easy shoes' },
  { id: 'function', label: 'Function', formality: 'formal', note: 'dressed for photographs' },
  { id: 'casual', label: 'Everyday', formality: 'casual', note: 'unhurried and familiar' },
];

export interface EngineWeather {
  temp: number;
  code?: number;
  label?: string;
}

export interface EngineContext {
  occasion: Occasion;
  weather: EngineWeather;
  date?: string;
}

export interface OutfitSlots {
  topId: string | null;
  bottomId: string | null;
  footwearId: string | null;
  accessoryId: string | null;
}

export type Outfit = OutfitSlots;

export interface ScoreBreakdown {
  colour: number;
  formality: number;
  pattern: number;
  undertone: number;
  personality: number;
  fit: number;
  favourite: number;
  novelty: number;
  comfort: number;
}

export interface ScoredOutfit extends Outfit {
  score: number;
  breakdown: ScoreBreakdown;
  reason: string;
  missing: string[];
  warnings: string[];
}

export interface EngineWeights {
  colour: number;
  formality: number;
  pattern: number;
  undertone: number;
  personality: number;
  fit: number;
  favourite: number;
  novelty: number;
  comfort: number;
}

export const DEFAULT_WEIGHTS: EngineWeights = {
  colour: 1.5,
  formality: 1.4,
  pattern: 0.9,
  undertone: 0.4,
  personality: 0.7,
  fit: 0.6,
  favourite: 0.8,
  novelty: 0.9,
  comfort: 1.2,
};

export interface PlanInput {
  items: ClothingItem[];
  profile: Partial<Profile> | null;
  days: { date: string; occasion: Occasion; weather: EngineWeather; locked?: Outfit }[];
  weights?: Partial<EngineWeights>;
  usedTopIds?: string[];
  seed?: number;
}

export interface PlanResultDay extends ScoredOutfit {
  date: string;
  occasion: Occasion;
  weather: EngineWeather;
}

export interface PlanResult {
  days: PlanResultDay[];
  notes: string[];
}

/** Clean seam so an AI model can be dropped in later. */
export interface OutfitSuggester {
  plan(input: PlanInput): PlanResult;
  suggestFor(context: EngineContext, item: ClothingItem, items: ClothingItem[], profile: Partial<Profile> | null): ScoredOutfit[];
}

/* ------------------------------------------------------------------ */
/* colour science                                                      */
/* ------------------------------------------------------------------ */

const HUES: Record<string, number> = {
  cream: 42, ivory: 44, white: 45, black: 30, charcoal: 35, grey: 40, navy: 222,
  denim: 210, sage: 92, olive: 74, terracotta: 18, rust: 14, mustard: 46,
  maroon: 350, brown: 28, teal: 176,
};

const NEUTRALS = new Set(['cream', 'ivory', 'white', 'black', 'charcoal', 'grey', 'navy', 'brown']);
const WARM = new Set(['cream', 'ivory', 'terracotta', 'rust', 'mustard', 'brown', 'olive', 'maroon', 'sage']);
const COOL = new Set(['navy', 'denim', 'teal', 'white', 'grey', 'black', 'charcoal']);

const hueOf = (colour: string) => HUES[colour] ?? 40;

const hueGap = (a: number, b: number) => {
  const gap = Math.abs(a - b) % 360;
  return gap > 180 ? 360 - gap : gap;
};

/** 0..1 — how kindly two colours sit together. */
export function colourHarmony(a: string, b: string): number {
  if (!a || !b) return 0.5;
  if (a === b) return 0.78;
  const neutralA = NEUTRALS.has(a);
  const neutralB = NEUTRALS.has(b);
  if (neutralA && neutralB) return 0.88;
  if (neutralA || neutralB) return 0.9;
  const gap = hueGap(hueOf(a), hueOf(b));
  if (gap <= 30) return 0.74;
  if (gap <= 70) return 0.6;
  if (gap >= 150) return 0.66;
  return 0.4;
}

const FORMALITY_ORDER: Formality[] = ['casual', 'smart', 'formal'];
export function formalityMatch(a: Formality, b: Formality): number {
  const distance = Math.abs(FORMALITY_ORDER.indexOf(a) - FORMALITY_ORDER.indexOf(b));
  return [1, 0.62, 0.18][distance] ?? 0.18;
}

const FORMALITY_OF_OCCASION: Record<Occasion, Formality> = {
  work: 'smart', college: 'casual', gym: 'casual',
  travel: 'casual', function: 'formal', casual: 'casual',
};

/** 1 when patterns are calm, lower when two busy patterns compete. */
export function patternHarmony(items: ClothingItem[]): number {
  const busy = items.filter((item) => item.pattern && item.pattern.toLowerCase() !== 'solid');
  if (busy.length === 0) return 1;
  if (busy.length === 1) return 0.95;
  const unique = new Set(busy.map((item) => item.pattern.toLowerCase()));
  return unique.size === 1 ? 0.5 : 0.32;
}

export function undertoneFit(colour: string, undertone: string | undefined): number {
  if (!undertone || undertone === 'unsure' || undertone === 'neutral') return 0.75;
  if (undertone === 'warm') return WARM.has(colour) ? 1 : COOL.has(colour) ? 0.55 : 0.7;
  if (undertone === 'cool') return COOL.has(colour) ? 1 : WARM.has(colour) ? 0.6 : 0.7;
  return 0.75;
}

export function personalityFit(items: ClothingItem[], personality: string[] = []): number {
  if (personality.length === 0) return 0.7;
  const accents = items.filter((item) => !NEUTRALS.has(item.colour)).length;
  const wantsCalm = personality.some((trait) => ['quiet', 'classic', 'minimal', 'understated'].includes(trait));
  const wantsBold = personality.some((trait) => ['bold', 'playful', 'expressive', 'experimental'].includes(trait));
  if (wantsCalm && wantsBold) return 0.8;
  if (wantsCalm) return accents <= 1 ? 1 : accents === 2 ? 0.7 : 0.45;
  if (wantsBold) return accents >= 1 ? 0.95 : 0.6;
  return 0.75;
}

const SOFT_FABRICS = ['linen', 'cotton', 'silk', 'merino', 'chambray', 'cotton silk', 'pearl'];
export function comfortFit(items: ClothingItem[], profile: Partial<Profile> | null): number {
  const rules = profile?.comfortRules ?? [];
  if (rules.length === 0) return 0.85;
  let score = 1;
  for (const item of items) {
    const fabric = item.fabric.toLowerCase();
    const soft = SOFT_FABRICS.some((f) => fabric.includes(f)) || fabric.includes('cotton') || fabric.includes('blend');
    if (rules.includes('soft-fabrics') && !soft) score -= 0.16;
    if (rules.includes('loose-fit') && item.fit === 'fitted') score -= 0.3;
    if (rules.includes('loose-fit') && item.fit === 'relaxed') score += 0.05;
    if (rules.includes('easy-shoes') && item.category === 'footwear' && item.subType.toLowerCase().includes('boot')) score -= 0.25;
    if (rules.includes('no-wool') && fabric.includes('wool')) score -= 0.5;
  }
  return Math.max(0.1, Math.min(1, score));
}

const daysBetween = (from: string | undefined, to: string): number => {
  if (!from) return 400;
  const a = Date.parse(from);
  const b = Date.parse(to);
  if (Number.isNaN(a) || Number.isNaN(b)) return 400;
  return Math.max(0, Math.round((b - a) / 86_400_000));
};

export function noveltyFit(item: ClothingItem, date: string): number {
  const gap = daysBetween(item.lastWorn, date);
  if (gap >= 21) return 1;
  if (gap >= 10) return 0.85;
  if (gap >= 4) return 0.6;
  if (gap >= 2) return 0.3;
  return 0.1;
}

/* ------------------------------------------------------------------ */
/* eligibility                                                         */
/* ------------------------------------------------------------------ */

export function seasonForTemperature(temp: number): Season {
  if (temp >= 29) return 'summer';
  if (temp >= 21) return 'spring';
  if (temp >= 15) return 'autumn';
  return 'winter';
}

export interface EligibilityOptions {
  occasion: Occasion;
  weather: EngineWeather;
  profile: Partial<Profile> | null;
}

export function itemEligibility(item: ClothingItem, { occasion, weather, profile }: EligibilityOptions): { ok: boolean; reason?: string } {
  if (item.status !== 'clean') {
    return { ok: false, reason: item.status === 'laundry' ? `${item.name} is in the laundry` : `${item.name} is retired` };
  }
  if (profile?.avoidedColours?.includes(item.colour)) {
    return { ok: false, reason: `${item.name} is a colour you avoid` };
  }
  const season = seasonForTemperature(weather.temp);
  const seasonal = item.seasons.includes(season) || item.seasons.includes('all');
  const cold = weather.temp <= 20;
  const heavy = /wool|canvas|corduroy|leather/i.test(item.fabric);
  if (!seasonal && !(cold && item.seasons.includes('winter'))) return { ok: false, reason: `${item.name} is not right for this weather` };
  if (heavy && weather.temp >= 31 && item.category !== 'footwear') return { ok: false, reason: `${item.name} is too heavy for ${Math.round(weather.temp)}°` };
  const target = FORMALITY_OF_OCCASION[occasion];
  if (formalityMatch(item.formality, target) < 0.3) {
    return { ok: false, reason: `${item.name} does not suit a ${occasion} day` };
  }
  if (occasion === 'gym' && !/jersey|athletic|track|sports/i.test(`${item.fabric} ${item.subType}`)) {
    return { ok: false, reason: `${item.name} is not gym wear` };
  }
  return { ok: true };
}

const byCategory = (items: ClothingItem[], category: Category) => items.filter((item) => item.category === category);

/* ------------------------------------------------------------------ */
/* scoring                                                             */
/* ------------------------------------------------------------------ */

export function scoreOutfit(
  outfit: Outfit,
  items: ClothingItem[],
  context: EngineContext,
  profile: Partial<Profile> | null,
  weights: EngineWeights = DEFAULT_WEIGHTS,
): ScoredOutfit {
  const chosen = [outfit.topId, outfit.bottomId, outfit.footwearId, outfit.accessoryId]
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is ClothingItem => Boolean(item));

  const date = context.date ?? new Date().toISOString().slice(0, 10);
  const target = FORMALITY_OF_OCCASION[context.occasion];

  const colourPairs: number[] = [];
  for (let i = 0; i < chosen.length; i += 1) {
    for (let j = i + 1; j < chosen.length; j += 1) {
      colourPairs.push(colourHarmony(chosen[i].colour, chosen[j].colour));
    }
  }
  const colour = colourPairs.length ? colourPairs.reduce((sum, value) => sum + value, 0) / colourPairs.length : 0.5;
  const formality = chosen.length
    ? chosen.reduce((sum, item) => sum + formalityMatch(item.formality, target), 0) / chosen.length
    : 0;
  const pattern = patternHarmony(chosen);
  const undertone = chosen.length
    ? chosen.reduce((sum, item) => sum + undertoneFit(item.colour, profile?.undertone), 0) / chosen.length
    : 0.5;
  const personality = personalityFit(chosen, profile?.personality);
  const fit = chosen.length
    ? chosen.reduce((sum, item) => {
        const preferred = profile?.fitPreference ?? 'regular';
        if (item.fit === preferred) return sum + 1;
        if (item.fit === 'regular') return sum + 0.85;
        return sum + 0.55;
      }, 0) / chosen.length
    : 0.5;
  const favourite = chosen.length ? chosen.filter((item) => item.favourite).length / chosen.length : 0;
  const novelty = chosen.length
    ? chosen.reduce((sum, item) => sum + noveltyFit(item, date), 0) / chosen.length
    : 0.5;
  const comfort = comfortFit(chosen, profile);

  const breakdown: ScoreBreakdown = { colour, formality, pattern, undertone, personality, fit, favourite, novelty, comfort };
  const total = Object.entries(breakdown).reduce((sum, [key, value]) => {
    return sum + value * (weights[key as keyof ScoreBreakdown] ?? 0);
  }, 0);
  const ceiling = Object.values(weights).reduce((sum, value) => sum + value, 0) || 1;
  const filled = [outfit.topId, outfit.bottomId, outfit.footwearId].filter(Boolean).length;
  const completeness = filled === 3 ? 1 : filled === 2 ? 0.8 : filled === 1 ? 0.58 : 0.3;
  const score = Math.round((total / ceiling) * completeness * 1000) / 10;

  const missing: string[] = [];
  if (!outfit.topId) missing.push('a top');
  if (!outfit.bottomId) missing.push('a bottom');
  if (!outfit.footwearId) missing.push('shoes');

  return { ...outfit, score, breakdown, reason: describeReason(chosen, breakdown, context), missing, warnings: [] };
}

const COLOUR_WORDS: Record<string, string> = {
  cream: 'cream', ivory: 'ivory', white: 'white', black: 'black', charcoal: 'charcoal',
  grey: 'grey', navy: 'navy', denim: 'blue', sage: 'sage', olive: 'olive',
  terracotta: 'terracotta', rust: 'rust', mustard: 'mustard', maroon: 'maroon',
  brown: 'cognac', teal: 'teal',
};

export function describeReason(items: ClothingItem[], breakdown: ScoreBreakdown, context: EngineContext): string {
  if (items.length === 0) return 'Nothing selected yet.';
  const colours = Array.from(new Set(items.map((item) => COLOUR_WORDS[item.colour] ?? item.colour))).slice(0, 3);
  const capitalise = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
  const colourLine = colours.length === 1
    ? `Tonal ${colours[0]} keeps the whole look quiet.`
    : colours.length === 2
      ? `${capitalise(colours[0])} with ${colours[1]} sits calmly together.`
      : `${capitalise(colours[0])}, ${colours[1]} and ${colours[2]} read as one outfit.`;
  const occasionNotes: Record<Occasion, string> = {
    work: 'Smart enough for work without feeling stiff.',
    college: 'Easy enough to sit through a long day.',
    gym: 'Built for movement.',
    travel: 'Layers and easy shoes for a day in transit.',
    function: 'Dressed up enough for a photograph.',
    casual: 'An unforced everyday combination.',
  };
  // One extra note at most, so a card never turns into a paragraph.
  let extra = '';
  if (breakdown.comfort < 0.7) extra = 'One piece pushes against your comfort rules.';
  else if (breakdown.pattern < 0.6) extra = 'Patterns compete a little — try one busy piece.';
  else if (breakdown.novelty > 0.8) extra = `${items[0].name} has been resting, so it feels fresh again.`;
  return [colourLine, occasionNotes[context.occasion], extra].filter(Boolean).join(' ');
}

/* ------------------------------------------------------------------ */
/* generation                                                          */
/* ------------------------------------------------------------------ */

const targetFormality: Record<Occasion, Formality> = {
  work: 'smart', college: 'casual', gym: 'casual',
  travel: 'casual', function: 'formal', casual: 'casual',
};

/** Cheap per-piece ranking so the combination loop only sees a shortlist. */
function rankPieces(
  pieces: ClothingItem[],
  context: EngineContext,
  profile: Partial<Profile> | null,
  date: string,
): ClothingItem[] {
  const target = targetFormality[context.occasion];
  return [...pieces]
    .map((item) => {
      let value = 0;
      value += formalityMatch(item.formality, target) * 2;
      value += undertoneFit(item.colour, profile?.undertone);
      value += comfortFit([item], profile);
      value += item.favourite ? 0.8 : 0;
      value += noveltyFit(item, date) * 0.9;
      value += item.status === 'clean' ? 0 : -4;
      return { item, value };
    })
    .sort((a, b) => b.value - a.value)
    .map((entry) => entry.item);
}

export function buildOutfit(
  tops: ClothingItem[],
  bottoms: ClothingItem[],
  footwear: ClothingItem[],
  accessories: ClothingItem[],
  context: EngineContext,
  profile: Partial<Profile> | null,
  weights: EngineWeights = DEFAULT_WEIGHTS,
  options: { usedTopIds?: string[]; jeanUses?: number; usedBottomIds?: string[]; usedShoeIds?: string[]; lockedItemId?: string } = {},
): ScoredOutfit {
  const usedTops = new Set(options.usedTopIds ?? []);
  const usedBottoms = options.usedBottomIds ?? [];
  const usedShoes = options.usedShoeIds ?? [];
  let best: ScoredOutfit | null = null;
  const date = context.date ?? new Date().toISOString().slice(0, 10);
  const isJeans = (item: ClothingItem) => item.subType.toLowerCase().includes('jeans');
  const nonJeans = bottoms.filter((item) => !isJeans(item));
  const jeanCapped = (options.jeanUses ?? 0) >= 2 && nonJeans.length > 0;

  // A shortlist keeps planning fast on phones while still exploring real choice.
  const head = rankPieces(tops, context, profile, date).slice(0, 5);
  const legs = rankPieces(jeanCapped ? nonJeans : bottoms, context, profile, date).slice(0, 4);
  const shoes = rankPieces(footwear, context, profile, date).slice(0, 4);
  const extras = rankPieces(accessories, context, profile, date).slice(0, 3);

  for (const top of head) {
    for (const bottom of legs) {
      for (const shoe of shoes) {
        const accessoryOptions = [null, ...extras];
        for (const accessory of accessoryOptions) {
          const candidate: Outfit = {
            topId: top.id, bottomId: bottom.id,
            footwearId: shoe.id, accessoryId: accessory?.id ?? null,
          };
          const scored = scoreOutfit(candidate, [...head, ...legs, ...shoes, ...extras], { ...context, date: context.date }, profile, weights);
          let adjusted = scored.score;
          if (usedTops.has(top.id)) adjusted -= tops.length > 2 ? 14 : 4;
          if (isJeans(bottom) && (options.jeanUses ?? 0) >= 1) adjusted -= 4;
          if (usedBottoms.includes(bottom.id)) adjusted -= 2.5;
          if (usedShoes.includes(shoe.id)) adjusted -= 1.5;
          if (options.lockedItemId && top.id !== options.lockedItemId && bottom.id !== options.lockedItemId) adjusted -= 3;
          if (!best || adjusted > best.score + 0.0001) {
            best = { ...scored, score: Math.round(adjusted * 10) / 10 };
          }
        }
      }
    }
  }

  if (best) return best;

  // Nothing complete — return the closest partial outfit and say what is missing.
  const top = tops[0] ?? null;
  const bottom = bottoms[0] ?? null;
  const shoe = footwear[0] ?? null;
  const partial: Outfit = { topId: top?.id ?? null, bottomId: bottom?.id ?? null, footwearId: shoe?.id ?? null, accessoryId: null };
  return scoreOutfit(partial, itemsUniverse([...tops, ...bottoms, ...footwear, ...accessories]), { ...context }, profile, weights);
}

const itemsUniverse = (items: ClothingItem[]) => items;

export function planWeek(input: PlanInput): PlanResult {
  const weights = { ...DEFAULT_WEIGHTS, ...(input.weights ?? {}) };
  const notes: string[] = [];
  const eligible = (context: EligibilityOptions) =>
    input.items.filter((item) => itemEligibility(item, context).ok);

  const usedTopIds: string[] = [...(input.usedTopIds ?? [])];
  const usedBottomIds: string[] = [];
  const usedShoeIds: string[] = [];
  let jeanUses = 0;
  const result: PlanResultDay[] = [];

  input.days.forEach((day, index) => {
    const context: EngineContext = { occasion: day.occasion, weather: day.weather, date: day.date };
    const eligibleItems = eligible({ ...context, profile: input.profile });
    const tops = byCategory(eligibleItems, 'top');
    const bottoms = byCategory(eligibleItems, 'bottom');
    const footwear = byCategory(eligibleItems, 'footwear');
    const accessories = byCategory(eligibleItems, 'accessory');

    if (day.locked && day.locked.topId) {
      const scored = scoreOutfit(day.locked, input.items, context, input.profile, weights);
      usedTopIds.push(day.locked.topId);
      if (day.locked.bottomId) usedBottomIds.push(day.locked.bottomId);
      if (day.locked.footwearId) usedShoeIds.push(day.locked.footwearId);
      result.push({ ...scored, date: day.date, occasion: day.occasion, weather: day.weather });
      return;
    }

    const topPool = tops.length > 0 ? tops : byCategory(input.items.filter((item) => item.status === 'clean'), 'top');
    const bottomPool = bottoms.length > 0 ? bottoms : byCategory(input.items.filter((item) => item.status === 'clean'), 'bottom');
    const shoePool = footwear.length > 0 ? footwear : byCategory(input.items.filter((item) => item.status === 'clean'), 'footwear');
    const accessoryPool = accessories.length > 0 ? accessories : byCategory(input.items.filter((item) => item.status === 'clean'), 'accessory');

    const outfit = buildOutfit(topPool, bottomPool, shoePool, accessoryPool, context, input.profile, weights, {
      usedTopIds, jeanUses, usedBottomIds, usedShoeIds,
    });
    if (outfit.topId) usedTopIds.push(outfit.topId);
    if (outfit.bottomId) usedBottomIds.push(outfit.bottomId);
    if (outfit.footwearId) usedShoeIds.push(outfit.footwearId);
    const chosenBottom = input.items.find((item) => item.id === outfit.bottomId);
    if (chosenBottom?.subType.toLowerCase().includes('jeans')) jeanUses += 1;

    let reason = outfit.reason;
    const missing: string[] = [...outfit.missing];
    const warnings: string[] = [];
    if (tops.length === 0) {
      missing.length = 0;
      missing.push(`a clean top for ${day.occasion}`);
    }
    if (bottoms.length === 0) missing.push(`a clean bottom for ${day.occasion}`);
    if (footwear.length === 0) missing.push('shoes that suit the day');
    if (missing.length > 0) {
      reason = `Not enough clean pieces: add ${missing.join(', ')}. Showing the closest match from your wardrobe.`;
    }
    if (usedTopIds.filter((id) => id === outfit.topId).length > 1 && tops.length > 2) {
      warnings.push('This top repeats because your other options were filtered out.');
    }
    if (index === 0 && shoesHasNoMatch(footwear, day.weather)) {
      warnings.push('No weather-friendly shoes were found today.');
    }
    result.push({ ...outfit, reason, missing, warnings, date: day.date, occasion: day.occasion, weather: day.weather });
  });

  const uniqueTops = new Set(result.map((day) => day.topId).filter(Boolean));
  if (uniqueTops.size < result.length && input.items.filter((item) => item.category === 'top' && item.status === 'clean').length > 2) {
    notes.push('A top repeats this week — a couple of pieces are unavailable.');
  }
  if (result.some((day) => day.missing.length > 0)) {
    notes.push('Some days are missing pieces. Open the day to see exactly what to add.');
  }
  return { days: result, notes };
}

const shoesHasNoMatch = (footwear: ClothingItem[], weather: EngineWeather) =>
  footwear.length === 0 || (weather.temp > 30 && footwear.every((item) => /boot|wool/i.test(item.fabric)));

/** Suggest complete outfits that include a specific piece ("style this"). */
export function suggestWithItem(
  item: ClothingItem,
  items: ClothingItem[],
  context: EngineContext,
  profile: Partial<Profile> | null,
  limit = 3,
): ScoredOutfit[] {
  const eligibleItems = items
    .filter((other): other is ClothingItem => Boolean(other && other.id))
    .filter((other) => itemEligibility(other, { ...context, profile }).ok || other.id === item.id);
  const tops = byCategory(eligibleItems, 'top');
  const bottoms = byCategory(eligibleItems, 'bottom');
  const footwear = byCategory(eligibleItems, 'footwear');
  const accessories = byCategory(eligibleItems, 'accessory');
  const fixedTop = item.category === 'top' ? item : null;
  const fixedBottom = item.category === 'bottom' ? item : null;
  const fixedShoe = item.category === 'footwear' ? item : null;
  const fixedAccessory = item.category === 'accessory' ? item : null;
  const outer = item.category === 'outerwear' ? item : null;

  const pool = (fixedTop ? [fixedTop] : tops);
  const legs = (fixedBottom ? [fixedBottom] : bottoms);
  const shoes = (fixedShoe ? [fixedShoe] : footwear);
  const extras = (fixedAccessory ? [fixedAccessory] : accessories.slice(0, 3));

  const scored: ScoredOutfit[] = [];
  for (const top of pool) {
    for (const bottom of legs) {
      for (const shoe of shoes) {
        const outfit: Outfit = {
          topId: top.id,
          bottomId: bottom.id,
          footwearId: shoe.id,
          accessoryId: outer ? null : extras[0]?.id ?? null,
        };
        const universe = [...items];
        const result = scoreOutfit(outfit, universe, context, profile);
        if (outer) {
          result.reason = `${outer.name} layers over ${top.name.toLowerCase()}. ${result.reason}`;
        }
        scored.push(result);
      }
    }
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Nudge weights from a like / dislike / swap signal. */
export function learnFromFeedback(
  weights: EngineWeights,
  signal: 'like' | 'dislike' | 'swapped',
  breakdown?: Partial<ScoreBreakdown>,
): EngineWeights {
  const next = { ...weights };
  const bump = (key: keyof EngineWeights, amount: number) => {
    next[key] = Math.max(0.2, Math.min(3, Math.round((next[key] + amount) * 100) / 100));
  };
  if (signal === 'like') {
    bump('favourite', 0.12);
    bump('colour', 0.06);
  } else if (signal === 'dislike') {
    bump('favourite', -0.1);
    bump('novelty', 0.1);
    bump('comfort', 0.08);
  } else {
    bump('novelty', 0.1);
    if (breakdown?.formality !== undefined && breakdown.formality < 0.6) bump('formality', 0.1);
    if (breakdown?.comfort !== undefined && breakdown.comfort < 0.6) bump('comfort', 0.1);
    if (breakdown?.colour !== undefined && breakdown.colour < 0.6) bump('colour', 0.08);
    if (breakdown?.pattern !== undefined && breakdown.pattern < 0.6) bump('pattern', 0.08);
  }
  return next;
}

export const engine: OutfitSuggester = {
  plan: planWeek,
  suggestFor: (context, item, items, profile) => suggestWithItem(item, items, context, profile),
};
