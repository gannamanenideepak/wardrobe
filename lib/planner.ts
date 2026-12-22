import type { DayPlan } from './types';
import type { EngineWeather, Occasion, PlanResultDay } from './outfit-engine';

export const ISO_DATE = (date: Date) => date.toISOString().slice(0, 10);

export function todayISO() {
  const now = new Date();
  return ISO_DATE(new Date(now.getTime() - now.getTimezoneOffset() * 60_000));
}

/** The next seven days, starting today, as ISO dates. */
export function weekDates(start = new Date()): string[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return ISO_DATE(date);
  });
}

export function dayName(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString(undefined, { weekday: 'long' });
}

export function shortDay(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3);
}

export function dayNumber(iso: string) {
  return new Date(`${iso}T12:00:00`).getDate();
}

export const DEFAULT_OCCASIONS: Record<number, Occasion> = {
  0: 'work', 1: 'work', 2: 'college', 3: 'work', 4: 'travel', 5: 'function', 6: 'casual',
};

export function defaultOccasion(index: number): Occasion {
  return DEFAULT_OCCASIONS[index] ?? 'casual';
}

export const FALLBACK_WEATHER: EngineWeather = { temp: 27, code: 1, label: 'Mild' };

export function toDayPlan(day: PlanResultDay, existing?: DayPlan): DayPlan {
  return {
    id: existing?.id ?? `day-${day.date}`,
    date: day.date,
    occasion: day.occasion,
    topId: day.topId,
    bottomId: day.bottomId,
    footwearId: day.footwearId,
    accessoryId: day.accessoryId,
    locked: existing?.locked ?? false,
    worn: existing?.worn ?? false,
    reason: day.reason,
  };
}

export function emptyDay(date: string, occasion: Occasion): DayPlan {
  return {
    id: `day-${date}`, date, occasion,
    topId: null, bottomId: null, footwearId: null, accessoryId: null,
    locked: false, worn: false, reason: '',
  };
}

export const OCCASION_LABELS: Record<string, string> = {
  work: 'Work', college: 'College', gym: 'Gym', travel: 'Travel', function: 'Function', casual: 'Everyday',
};
