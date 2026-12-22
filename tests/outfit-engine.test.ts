import { describe, expect, it } from 'vitest';
import {
  buildOutfit,
  colourHarmony,
  DEFAULT_WEIGHTS,
  formalityMatch,
  itemEligibility,
  learnFromFeedback,
  patternHarmony,
  planWeek,
  scoreOutfit,
  seasonForTemperature,
  suggestWithItem,
  type EngineWeather,
} from '../lib/outfit-engine';
import type { ClothingItem, Profile } from '../lib/types';
import { createDemoItems, DEMO_PROFILE } from '../lib/demo';

const items = createDemoItems();
const mild: EngineWeather = { temp: 24 };
const today = '2026-12-22';

const profile: Profile = DEMO_PROFILE;

const find = (namePart: string) => items.find((item) => item.name.toLowerCase().includes(namePart))!;

describe('colour harmony', () => {
  it('treats two neutrals as a calm pairing', () => {
    expect(colourHarmony('cream', 'navy')).toBeGreaterThan(0.8);
    expect(colourHarmony('white', 'black')).toBeGreaterThan(0.8);
  });

  it('scores clashing mid-hues lower than analogous ones', () => {
    expect(colourHarmony('terracotta', 'maroon')).toBeGreaterThan(colourHarmony('terracotta', 'sage'));
  });

  it('handles missing colours without throwing', () => {
    expect(colourHarmony('', 'navy')).toBe(0.5);
  });
});

describe('formality and pattern', () => {
  it('matches identical formality highest', () => {
    expect(formalityMatch('formal', 'formal')).toBe(1);
    expect(formalityMatch('casual', 'formal')).toBeLessThan(0.3);
  });

  it('penalises two competing patterns', () => {
    const base = find('tailored trousers');
    const solid = { ...base, pattern: 'Solid' };
    const striped = { ...base, pattern: 'Striped' };
    const checked = { ...base, pattern: 'Checked' };
    expect(patternHarmony([solid, solid])).toBe(1);
    expect(patternHarmony([solid, striped])).toBeGreaterThan(patternHarmony([striped, checked]));
  });
});

describe('eligibility', () => {
  it('removes laundry and retired pieces', () => {
    const shirt = find('linen shirt');
    expect(itemEligibility({ ...shirt, status: 'laundry' }, { occasion: 'work', weather: mild, profile }).ok).toBe(false);
    expect(itemEligibility({ ...shirt, status: 'retired' }, { occasion: 'work', weather: mild, profile }).ok).toBe(false);
  });

  it('respects avoided colours', () => {
    const mustard = items.find((item) => item.colour === 'mustard')!;
    expect(itemEligibility(mustard, { occasion: 'casual', weather: mild, profile }).ok).toBe(false);
  });

  it('filters by weather and occasion', () => {
    const coat = find('wool coat');
    expect(itemEligibility(coat, { occasion: 'casual', weather: { temp: 36 }, profile }).ok).toBe(false);
    const denim = find('straight jeans');
    expect(itemEligibility(denim, { occasion: 'function', weather: mild, profile }).ok).toBe(false);
  });

  it('maps temperature to a season', () => {
    expect(seasonForTemperature(34)).toBe('summer');
    expect(seasonForTemperature(12)).toBe('winter');
  });
});

describe('scoring and reasons', () => {
  it('scores a complete outfit higher than a partial one', () => {
    const complete = scoreOutfit(
      { topId: 'demo-01', bottomId: 'demo-15', footwearId: 'demo-21', accessoryId: 'demo-27' },
      items, { occasion: 'work', weather: mild, date: today }, profile,
    );
    const partial = scoreOutfit(
      { topId: 'demo-01', bottomId: null, footwearId: null, accessoryId: null },
      items, { occasion: 'work', weather: mild, date: today }, profile,
    );
    expect(complete.score).toBeGreaterThan(partial.score);
    expect(partial.missing).toContain('a bottom');
    expect(partial.missing).toContain('shoes');
  });

  it('writes a reason that mentions colour and the occasion', () => {
    const scored = scoreOutfit(
      { topId: 'demo-01', bottomId: 'demo-13', footwearId: 'demo-21', accessoryId: null },
      items, { occasion: 'work', weather: mild, date: today }, profile,
    );
    expect(scored.reason.toLowerCase()).toContain('cream');
    expect(scored.reason.toLowerCase()).toContain('work');
  });

  it('never picks an avoided colour', () => {
    const outfit = buildOutfit(
      items.filter((item) => item.category === 'top'),
      items.filter((item) => item.category === 'bottom'),
      items.filter((item) => item.category === 'footwear'),
      [], { occasion: 'casual', weather: mild, date: today }, profile,
    );
    const chosen = items.find((item) => item.id === outfit.topId);
    expect(chosen?.colour).not.toBe('mustard');
  });
});

describe('weekly planning', () => {
  const week = ['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28'];

  it('plans seven days without repeating tops when the wardrobe allows', () => {
    const plan = planWeek({
      items,
      profile,
      days: week.map((date, index) => ({
        date,
        occasion: index === 5 ? 'function' : index === 4 ? 'travel' : 'work',
        weather: mild,
      })),
    });
    const tops = plan.days.map((day) => day.topId).filter(Boolean);
    expect(plan.days).toHaveLength(7);
    expect(new Set(tops).size).toBeGreaterThanOrEqual(5);
  });

  it('keeps locked days untouched', () => {
    const locked = { topId: 'demo-04', bottomId: 'demo-14', footwearId: 'demo-23', accessoryId: 'demo-27' };
    const plan = planWeek({
      items, profile,
      days: [{ date: week[0], occasion: 'work', weather: mild, locked }, { date: week[1], occasion: 'work', weather: mild }],
    });
    expect(plan.days[0].topId).toBe('demo-04');
    expect(plan.days[0].footwearId).toBe('demo-23');
  });

  it('limits repeating the same jeans across a week', () => {
    const denim = items.filter((item) => item.category === 'bottom' && item.subType.toLowerCase().includes('jeans'));
    expect(denim.length).toBeGreaterThan(1);
    const plan = planWeek({
      items,
      profile,
      days: week.map((date) => ({ date, occasion: 'casual', weather: mild })),
    });
    const jeansDays = plan.days.filter((day) => {
      const bottom = items.find((item) => item.id === day.bottomId);
      return bottom?.subType.toLowerCase().includes('jeans');
    });
    expect(jeansDays.length).toBeLessThanOrEqual(2);
  });

  it('says plainly when pieces are missing', () => {
    const plan = planWeek({
      items: items.filter((item) => item.category !== 'footwear'),
      profile,
      days: [{ date: week[0], occasion: 'work', weather: mild }],
    });
    expect(plan.days[0].missing.length).toBeGreaterThan(0);
    expect(plan.days[0].reason.toLowerCase()).toContain('not enough clean pieces');
  });

  it('explains a gym day that has no gym clothes', () => {
    const plan = planWeek({
      items, profile,
      days: [{ date: week[0], occasion: 'gym', weather: mild }],
    });
    expect(plan.days[0].missing.join(' ')).toContain('top');
  });
});

describe('style this and learning', () => {
  it('suggests outfits containing the chosen piece', () => {
    const shirt = find('linen shirt');
    const suggestions = suggestWithItem(shirt, items, { occasion: 'work', weather: mild, date: today }, profile);
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.every((suggestion) => suggestion.topId === shirt.id)).toBe(true);
  });

  it('moves weights after feedback without losing bounds', () => {
    const liked = learnFromFeedback(DEFAULT_WEIGHTS, 'like');
    expect(liked.favourite).toBeGreaterThan(DEFAULT_WEIGHTS.favourite);
    const disliked = learnFromFeedback(DEFAULT_WEIGHTS, 'dislike');
    expect(disliked.favourite).toBeLessThan(DEFAULT_WEIGHTS.favourite);
    const swapped = learnFromFeedback(DEFAULT_WEIGHTS, 'swapped', { colour: 0.2, comfort: 0.4 });
    expect(swapped.colour).toBeGreaterThan(DEFAULT_WEIGHTS.colour);
    expect(swapped.comfort).toBeGreaterThan(DEFAULT_WEIGHTS.comfort);
    const extreme = Array.from({ length: 60 }).reduce<typeof DEFAULT_WEIGHTS>((acc, _value, index) => learnFromFeedback(acc, index % 2 ? 'like' : 'dislike'), DEFAULT_WEIGHTS);
    Object.values(extreme).forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(0.2);
      expect(value).toBeLessThanOrEqual(3);
    });
  });
});

describe('determinism', () => {
  it('produces the same plan for the same input', () => {
    const input = { items, profile, days: [{ date: today, occasion: 'work' as const, weather: mild }] };
    expect(planWeek(input).days[0].topId).toBe(planWeek(input).days[0].topId);
  });

  it('handles an empty wardrobe without throwing', () => {
    const plan = planWeek({ items: [], profile: null, days: [{ date: today, occasion: 'work', weather: mild }] });
    expect(plan.days[0].missing.length).toBeGreaterThan(0);
    expect(plan.days[0].topId).toBeNull();
  });
});

describe('demo wardrobe integrity', () => {
  it('ships at least 30 demo pieces across every category with images', () => {
    expect(items.length).toBeGreaterThanOrEqual(30);
    const categories = new Set(items.map((item) => item.category));
    ['top', 'bottom', 'footwear', 'accessory', 'outerwear'].forEach((category) => expect(categories.has(category as ClothingItem['category'])).toBe(true));
    expect(items.every((item) => item.image.startsWith('/demo/'))).toBe(true);
  });
});
