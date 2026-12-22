'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClothingItem, DayPlan, WeatherDay } from '@/lib/types';
import { useAlmirah } from '@/lib/store';
import { GarmentImage } from '@/components/garment';
import { CheckIcon, CloseIcon, HeartIcon, LockIcon, MirrorIcon, RefreshIcon, ShuffleIcon, WeatherIcon } from './icons-extra';
import { Hanger } from '@/components/garment';
import { OCCASIONS, itemEligibility, learnFromFeedback, planWeek, type Occasion } from '@/lib/outfit-engine';
import {
  FALLBACK_WEATHER, OCCASION_LABELS, dayName, dayNumber, defaultOccasion, emptyDay, todayISO, toDayPlan, weekDates,
} from '@/lib/planner';
import { fetchForecast, geocodeCity, getBrowserLocation, weatherLabel } from '@/lib/weather';
import './planner.css';

const SLOTS = [
  { key: 'topId', label: 'Top', category: 'top' },
  { key: 'bottomId', label: 'Bottom', category: 'bottom' },
  { key: 'footwearId', label: 'Shoes', category: 'footwear' },
  { key: 'accessoryId', label: 'Extra', category: 'accessory' },
] as const;

type SlotKey = typeof SLOTS[number]['key'];

export function PlannerScreen() {
  const items = useAlmirah((state) => state.items);
  const profile = useAlmirah((state) => state.profile);
  const days = useAlmirah((state) => state.days);
  const settings = useAlmirah((state) => state.settings);
  const saveDays = useAlmirah((state) => state.saveDays);
  const saveDay = useAlmirah((state) => state.saveDay);
  const saveLook = useAlmirah((state) => state.saveLook);
  const updateSettings = useAlmirah((state) => state.updateSettings);
  const hydrated = useAlmirah((state) => state.hydrated);

  const today = todayISO();
  const week = useMemo(() => weekDates(), []);
  const [working, setWorking] = useState(false);
  const [weather, setWeather] = useState<WeatherDay[] | null>(settings.weather ?? null);
  const [weatherNote, setWeatherNote] = useState('');
  const [city, setCity] = useState(settings.city ?? '');
  const [swap, setSwap] = useState<{ date: string; slot: SlotKey } | null>(null);
  const [notice, setNotice] = useState('');
  const planned = useRef(false);

  const dayFor = (date: string) => days.find((day) => day.date === date) ?? emptyDay(date, defaultOccasion(week.indexOf(date)));

  const weatherFor = (date: string) => {
    const match = weather?.find((entry) => entry.date === date);
    if (match) return { temp: match.temp, code: match.code, label: match.label };
    return FALLBACK_WEATHER;
  };

  const runPlan = useCallback(async (silent = false) => {
    if (items.length === 0) {
      setNotice('Add a few clothes first, then I can plan.');
      return;
    }
    setWorking(true);
    const result = planWeek({
      items,
      profile,
      weights: settings.weights,
      days: week.map((date, index) => {
        const existing = days.find((day) => day.date === date);
        return {
          date,
          occasion: (existing?.occasion as Occasion) ?? defaultOccasion(index),
          weather: weatherFor(date),
          locked: existing?.locked && existing.topId
            ? { topId: existing.topId, bottomId: existing.bottomId, footwearId: existing.footwearId, accessoryId: existing.accessoryId }
            : undefined,
        };
      }),
    });
    const next: DayPlan[] = result.days.map((day) => toDayPlan(day, days.find((entry) => entry.date === day.date)));
    await saveDays(next);
    setWorking(false);
    if (!silent) {
      setNotice(result.notes[0] ?? 'Drafted a week around your wardrobe, the weather and your rules.');
      window.setTimeout(() => setNotice(''), 6000);
    }
  }, [items, profile, settings.weights, week, days, saveDays]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!hydrated || planned.current) return;
    if (days.length === 0 && items.length > 0 && !planned.current) {
      planned.current = true;
      // Deliberately not cancelled on re-render: the first draft must survive a fast state change.
      window.setTimeout(() => void runPlan(true), 0);
    }
  }, [hydrated, days.length, items.length, runPlan]);

  const loadWeather = async (mode: 'location' | 'city') => {
    setWeatherNote('Reading the sky…');
    let place = null;
    if (mode === 'location') {
      const position = await getBrowserLocation();
      if (position) place = { name: 'here', ...position };
      else setWeatherNote('Location was not shared, so weather will use mild defaults. Add a city instead.');
    } else if (city.trim()) {
      place = await geocodeCity(city.trim());
      if (!place) setWeatherNote('Could not find that city. Try a nearby larger town.');
    }
    if (!place) {
      if (mode === 'location' && !city.trim()) setWeatherNote('Weather unavailable — planning with mild weather.');
      return;
    }
    const forecast = await fetchForecast(place);
    if (!forecast) {
      setWeatherNote('Weather service unreachable. Planning with mild weather.');
      return;
    }
    setWeather(forecast);
    await updateSettings({ weather: forecast, city: mode === 'city' ? city.trim() : place.name });
    setWeatherNote(`Weather for ${place.name} is in.`);
  };

  const patchDay = async (day: DayPlan, patch: Partial<DayPlan>) => {
    await saveDay({ ...day, ...patch });
  };

  const shuffleDay = async (day: DayPlan) => {
    const context = { occasion: day.occasion as Occasion, weather: weatherFor(day.date), date: day.date };
    const eligibleItems = items.filter((item) => itemEligibility(item, { ...context, profile }).ok);
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
    const pool = (category: string) => eligibleItems.filter((item) => item.category === category);
    const tops = pool('top');
    const bottoms = pool('bottom');
    const shoes = pool('footwear');
    const extras = pool('accessory');
    if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) {
      setNotice(`Not enough clean pieces for ${dayName(day.date)}. Add a ${tops.length === 0 ? 'top' : bottoms.length === 0 ? 'bottom' : 'pair of shoes'}.`);
      return;
    }
    const top = pick(tops);
    const bottom = pick(bottoms);
    const shoe = pick(shoes);
    await saveDay({
      ...day,
      topId: top.id,
      bottomId: bottom.id,
      footwearId: shoe.id,
      accessoryId: extras.length ? pick(extras).id : null,
      reason: `${top.name} with ${bottom.name.toLowerCase()} — shuffled by you, so I will learn from this. ${shoe.name} finishes it.`,
    });
    const weights = learnFromFeedback(settings.weights as never, 'swapped');
    await updateSettings({ weights });
    setNotice('Shuffled — likes and swaps nudge future suggestions.');
  };

  const markWorn = async (day: DayPlan) => {
    const nextWorn = !day.worn;
    await patchDay(day, { worn: nextWorn });
    if (nextWorn) {
      const stamp = todayISO();
      await Promise.all(
        [day.topId, day.bottomId, day.footwearId, day.accessoryId]
          .filter((id): id is string => Boolean(id))
          .map((id) => {
            const item = items.find((entry) => entry.id === id);
            return item ? useAlmirah.getState().updateItem({ ...item, lastWorn: stamp }) : Promise.resolve();
          }),
      );
      setNotice('Marked worn — worn dates now feed the planner.');
    }
  };

  const saveAsLook = async (day: DayPlan) => {
    const ids = [day.topId, day.bottomId, day.footwearId, day.accessoryId].filter((id): id is string => Boolean(id));
    if (ids.length === 0) return;
    await saveLook({
      id: `look-${day.date}-${Date.now()}`,
      name: `${dayName(day.date)} — ${OCCASION_LABELS[day.occasion] ?? day.occasion}`,
      itemIds: ids,
      createdAt: new Date().toISOString(),
    });
    const weights = learnFromFeedback(settings.weights as never, 'like');
    await updateSettings({ weights });
    setNotice('Saved to favourite looks. The Mirror and Insights both use this.');
  };

  const notForMe = async (day: DayPlan) => {
    const weights = learnFromFeedback(settings.weights as never, 'dislike');
    await updateSettings({ weights });
    await patchDay(day, { locked: false });
    setNotice('Noted. I will lean away from this kind of combination.');
  };

  const replaceSlot = async (day: DayPlan, slot: SlotKey, itemId: string) => {
    const patch: Partial<DayPlan> = { [slot]: itemId } as Partial<DayPlan>;
    const updated = { ...day, ...patch };
    const names = [updated.topId, updated.bottomId, updated.footwearId]
      .map((id) => items.find((item) => item.id === id)?.name)
      .filter(Boolean);
    await saveDay({ ...updated, reason: `${names.join(' with ')} — put together by you.` });
    setSwap(null);
    setNotice('Swapped. That choice is remembered.');
  };

  if (!hydrated) {
    return (
      <div aria-busy="true">
        <div className="skeleton" style={{ height: 28, width: 220, marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 300, borderRadius: 18 }} />
      </div>
    );
  }

  const swapDay = swap ? dayFor(swap.date) : null;
  const swapOptions: ClothingItem[] = swap
    ? items.filter((item) => {
        const slot = SLOTS.find((entry) => entry.key === swap.slot);
        if (!slot || item.category !== slot.category) return false;
        const day = dayFor(swap.date);
        return itemEligibility(item, { occasion: day.occasion as Occasion, weather: weatherFor(swap.date), profile }).ok;
      })
    : [];

  return (
    <div>
      <header className="section-head">
        <div>
          <p className="eyebrow">The week ahead</p>
          <h1 className="section-title" style={{ marginTop: '0.25rem' }}>Seven days, seven looks</h1>
          <p className="small muted" style={{ margin: '0.35rem 0 0' }}>
            Each outfit comes with an honest reason. Lock a day, shuffle a piece, or let me redraw the week.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="gooey" onClick={() => void runPlan()} disabled={working}>
            <span className="gooey-drip" style={{ left: '22%', top: '70%' }} aria-hidden="true" />
            <span className="gooey-drip" style={{ right: '26%', top: '62%', animationDelay: '0.5s' }} aria-hidden="true" />
            {working ? 'Planning…' : 'Plan my week'}
          </button>
        </div>
      </header>

      <div className="weather-bar">
        <WeatherIcon width={18} height={18} />
        <span className="small" style={{ flex: 1, minWidth: 180 }}>
          {weather ? `Weather ready for ${settings.city || 'your area'}. ${weather[0]?.label}, ${weather[0]?.temp}°` : 'Weather not loaded. Use my location or type a city — no account needed.'}
        </span>
        <button type="button" className="btn btn-ghost" style={{ minHeight: 36 }} onClick={() => void loadWeather('location')}>Use my location</button>
        <label className="sr-only" htmlFor="city-input">City for weather</label>
        <input id="city-input" className="input" style={{ maxWidth: 170, minHeight: 36 }} placeholder="Or type a city" value={city} onChange={(event) => setCity(event.target.value)} />
        <button type="button" className="btn btn-ghost" style={{ minHeight: 36 }} onClick={() => void loadWeather('city')}>Use city</button>
        {weatherNote && <span className="tiny faint" role="status" style={{ flexBasis: '100%' }}>{weatherNote}</span>}
      </div>

      {notice && (
        <p className="card-soft" role="status" style={{ padding: '0.55rem 0.8rem', marginBottom: '0.8rem', fontSize: '0.84rem' }}>{notice}</p>
      )}

      {items.length === 0 ? (
        <div className="card" style={{ padding: '2rem', textAlign: 'center', display: 'grid', gap: '0.6rem', justifyItems: 'center' }}>
          <h2 style={{ fontSize: '1.35rem' }}>Nothing to plan with yet</h2>
          <p className="small muted" style={{ maxWidth: 380, margin: 0 }}>Add a few tops, bottoms and shoes — even six pieces is enough to start.</p>
          <Link href="/add" className="btn btn-primary">Add clothes</Link>
        </div>
      ) : (
        <div className="week-grid">
          {week.map((date, index) => {
            const day = dayFor(date);
            const isToday = date === today;
            return (
              <article key={date} className="day-card" data-today={isToday} data-worn={day.worn} data-locked={day.locked}>
                <div className="day-head">
                  <span className="day-hanger" aria-hidden="true"><Hanger scale={0.55} /></span>
                  <div>
                    <h2 className="day-name">{isToday ? 'Today' : dayName(date)}</h2>
                    <span className="day-date">{dayName(date)} {dayNumber(date)}</span>
                  </div>
                  <span className="day-weather">
                    <WeatherIcon width={14} height={14} />
                    {weatherFor(date).temp}° {weather ? weatherFor(date).label ?? weatherLabel(weatherFor(date).code ?? 0) : ''}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <label className="sr-only" htmlFor={`occ-${date}`}>Occasion for {dayName(date)}</label>
                  <select
                    id={`occ-${date}`}
                    className="day-occasion"
                    value={day.occasion}
                    onChange={(event) => void patchDay(day, { occasion: event.target.value, locked: false })}
                  >
                    {OCCASIONS.map((occasion) => <option key={occasion.id} value={occasion.id}>{occasion.label}</option>)}
                  </select>
                  {day.locked && <span className="tiny" style={{ color: 'var(--brass)' }}><LockIcon width={13} height={13} /> locked</span>}
                </div>

                <div className="look-row">
                  {SLOTS.map((slot) => {
                    const item = items.find((entry) => entry.id === day[slot.key]);
                    return (
                      <button
                        key={slot.key}
                        type="button"
                        className="look-slot"
                        data-empty={!item}
                        onClick={() => setSwap({ date, slot: slot.key })}
                        aria-label={item ? `Change ${slot.label.toLowerCase()}: currently ${item.name}` : `Choose ${slot.label.toLowerCase()}`}
                      >
                        {item ? <GarmentImage item={item} sizes="90px" /> : <span>+ {slot.label}</span>}
                        <span className="look-slot-label">{slot.label}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="day-reason">{day.reason || 'Not planned yet — press Plan my week.'}</p>
                {day.reason.includes('Not enough clean pieces') && <p className="day-warning">Missing pieces are listed above.</p>}

                <div className="day-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => void shuffleDay(day)} aria-label={`Shuffle ${dayName(date)}`}>
                    <ShuffleIcon width={14} height={14} /> Shuffle
                  </button>
                  <button type="button" className="btn btn-ghost" aria-pressed={day.locked} onClick={() => void patchDay(day, { locked: !day.locked })}>
                    <LockIcon width={14} height={14} /> {day.locked ? 'Locked' : 'Lock'}
                  </button>
                  <button type="button" className="btn btn-ghost" aria-pressed={day.worn} onClick={() => void markWorn(day)}>
                    <CheckIcon width={14} height={14} /> {day.worn ? 'Worn' : 'Mark worn'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => void saveAsLook(day)}>
                    <HeartIcon width={14} height={14} /> Save look
                  </button>
                  <Link href={`/mirror?day=${date}`} className="btn btn-ghost">
                    <MirrorIcon width={14} height={14} /> Mirror
                  </Link>
                  <button type="button" className="btn btn-quiet" onClick={() => void notForMe(day)} style={{ fontSize: '0.72rem' }}>
                    Not for me
                  </button>
                </div>
                {index === 0 && !day.topId && <p className="day-warning">Choose a top to start this day.</p>}
              </article>
            );
          })}
        </div>
      )}

      {swap && swapDay && (
        <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSwap(null); }}>
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="swap-title" style={{ maxWidth: 620 }}>
            <div style={{ padding: '1rem 1.1rem', display: 'grid', gap: '0.7rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                <div>
                  <p className="eyebrow">{dayName(swap.date)}</p>
                  <h2 id="swap-title" style={{ fontSize: '1.25rem' }}>Choose a {SLOTS.find((slot) => slot.key === swap.slot)?.label.toLowerCase()}</h2>
                </div>
                <button type="button" className="btn btn-quiet" onClick={() => setSwap(null)} aria-label="Close swap picker" style={{ width: 40, minHeight: 40, padding: 0 }}>
                  <CloseIcon width={18} height={18} />
                </button>
              </div>
              <p className="tiny faint" style={{ margin: 0 }}>Only pieces that are clean and right for the day are shown.</p>
              <div className="swap-grid">
                {swapOptions.length === 0 && (
                  <p className="small muted" style={{ gridColumn: '1 / -1' }}>
                    No eligible pieces. Something in laundry may need washing first.
                  </p>
                )}
                {swapOptions.map((item) => {
                  const selectedId = swapDay[swap.slot];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="swap-item"
                      aria-pressed={selectedId === item.id}
                      onClick={() => void replaceSlot(swapDay, swap.slot, item.id)}
                    >
                      <GarmentImage item={item} sizes="80px" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ marginTop: '1.2rem', display: 'flex', justifyContent: 'space-between', gap: '0.6rem', flexWrap: 'wrap' }}>
        <p className="tiny faint" style={{ margin: 0 }}>
          <RefreshIcon width={13} height={13} /> Weather from Open-Meteo · no key, no tracking · plan saved on this device.
        </p>
        <Link href="/insights" className="btn btn-quiet" style={{ fontSize: '0.8rem' }}>See what your wardrobe says →</Link>
      </div>
    </div>
  );
}
