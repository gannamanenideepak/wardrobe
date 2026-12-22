'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useAlmirah } from '@/lib/store';
import { GarmentImage } from '@/components/garment';
import { CheckIcon, ChevronLeft, ChevronRight, HeartIcon } from '@/components/icons';
import { dayName, todayISO, weekDates } from '@/lib/planner';
import { OCCASION_LABELS } from '@/lib/planner';
import type { DayPlan } from '@/lib/types';
import './mirror.css';

const SILHOUETTE = (
  <svg viewBox="0 0 220 520" aria-hidden="true" fill="none" stroke="var(--ink-faint)" strokeWidth="1.4" strokeLinecap="round">
    <circle cx="110" cy="58" r="34" />
    <path d="M110 92c-26 0-44 16-50 40l-14 58c-3 12 6 22 18 22l6-1-6 96h92l-6-96 6 1c12 0 21-10 18-22l-14-58c-6-24-24-40-50-40z" />
    <path d="M62 190l-16 96c-2 12 4 18 12 18M158 190l16 96c2 12-4 18-12 18" />
    <path d="M86 306l-6 148h20l10-96 10 96h20l-6-148" />
  </svg>
);

export function MirrorScreen() {
  const params = useSearchParams();
  const days = useAlmirah((state) => state.days);
  const items = useAlmirah((state) => state.items);
  const saveDay = useAlmirah((state) => state.saveDay);
  const saveLook = useAlmirah((state) => state.saveLook);
  const hydrated = useAlmirah((state) => state.hydrated);
  const [notice, setNotice] = useState('');
  const requested = params.get('day');
  const week = useMemo(() => weekDates(), []);
  const [date, setDate] = useState(requested ?? todayISO());

  const planned = days.find((day) => day.date === date);
  const fallbackDay: DayPlan | null = planned ?? (days.length > 0 ? days[0] : null);
  const day = fallbackDay;
  const chosen = day
    ? [day.topId, day.bottomId, day.footwearId, day.accessoryId]
        .map((id) => items.find((item) => item.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
    : [];

  const shift = (direction: number) => {
    const index = week.indexOf(date);
    const nextIndex = index === -1 ? 0 : (index + direction + week.length) % week.length;
    setDate(week[nextIndex]);
  };

  if (!hydrated) return <div className="skeleton" style={{ height: 500, borderRadius: 22 }} aria-busy="true" />;

  if (!day || chosen.length === 0) {
    return (
      <section className="mirror-empty">
        <div className="mirror-empty-frame">
          <p className="eyebrow">The mirror</p>
          <h1>Nothing to hold up yet</h1>
          <p className="small muted" style={{ maxWidth: 380, margin: '0 auto' }}>
            Plan a week first. Then bring any day here and the pieces are laid out — with the
            colours and the reasoning beside them.
          </p>
          <Link href="/planner" className="btn btn-primary">Open the week planner</Link>
        </div>
      </section>
    );
  }

  const top = chosen.find((item) => item.category === 'top' || item.category === 'outerwear');
  const bottom = chosen.find((item) => item.category === 'bottom');
  const shoes = chosen.find((item) => item.category === 'footwear');
  const accessory = chosen.find((item) => item.category === 'accessory');

  return (
    <div>
      <header className="section-head">
        <div>
          <p className="eyebrow">The mirror</p>
          <h1 className="section-title" style={{ marginTop: '0.25rem' }}>{dayName(date)} · {OCCASION_LABELS[day.occasion] ?? day.occasion}</h1>
          <p className="small muted" style={{ margin: '0.35rem 0 0' }}>Every piece in the look, laid out flat together.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
          <button type="button" className="btn btn-ghost" onClick={() => shift(-1)} aria-label="Previous day" style={{ minHeight: 40, width: 40, padding: 0 }}>
            <ChevronLeft width={18} height={18} />
          </button>
          <span className="small">{[0, 1, 2, 3, 4, 5, 6].includes(week.indexOf(date)) ? `Day ${week.indexOf(date) + 1} of 7` : 'Saved look'}</span>
          <button type="button" className="btn btn-ghost" onClick={() => shift(1)} aria-label="Next day" style={{ minHeight: 40, width: 40, padding: 0 }}>
            <ChevronRight width={18} height={18} />
          </button>
        </div>
      </header>

      <div className="mirror-layout">
        <div className="mirror-stage" aria-label={`Flat lay of the ${dayName(date)} outfit`}>
          <span className="mirror-dither" aria-hidden="true" />
          <div className="flatlay">
            <div className="flatlay-figure">{SILHOUETTE}</div>
            {top && (
              <figure className="flat-piece flat-top">
                <GarmentImage item={top} sizes="240px" priority />
                <figcaption>{top.name}</figcaption>
              </figure>
            )}
            {bottom && (
              <figure className="flat-piece flat-bottom">
                <GarmentImage item={bottom} sizes="220px" />
                <figcaption>{bottom.name}</figcaption>
              </figure>
            )}
            {shoes && (
              <figure className="flat-piece flat-shoes">
                <GarmentImage item={shoes} sizes="200px" />
                <figcaption>{shoes.name}</figcaption>
              </figure>
            )}
            {accessory ? (
              <figure className="flat-piece flat-accessory">
                <GarmentImage item={accessory} sizes="150px" />
                <figcaption>{accessory.name}</figcaption>
              </figure>
            ) : (
              <span className="flat-missing">No extra chosen</span>
            )}
          </div>
        </div>

        <aside className="mirror-side">
          <section className="card" style={{ padding: '0.9rem 1rem' }}>
            <p className="eyebrow">Why this works</p>
            <p className="small" style={{ margin: '0.4rem 0 0' }}>{day.reason || 'This look is saved exactly as you arranged it.'}</p>
          </section>

          <section className="card" style={{ padding: '0.9rem 1rem' }}>
            <p className="eyebrow">Colour notes</p>
            <div className="colour-strip" style={{ marginTop: '0.5rem' }}>
              {chosen.map((item) => (
                <span key={item.id} className="colour-chip" style={{ background: item.dominantColours[0] ?? 'var(--brass)' }} title={`${item.colourName} — ${item.name}`} />
              ))}
            </div>
            <p className="tiny faint" style={{ margin: '0.5rem 0 0' }}>
              {Array.from(new Set(chosen.map((item) => item.colourName))).join(' · ')}
            </p>
          </section>

          <section style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                await saveDay({ ...day, worn: true });
                setNotice('Marked as worn today.');
              }}
            >
              <CheckIcon width={16} height={16} /> Mark worn
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={async () => {
                await saveLook({
                  id: `look-${date}-${Date.now()}`,
                  name: `${dayName(date)} — ${OCCASION_LABELS[day.occasion] ?? day.occasion}`,
                  itemIds: [day.topId, day.bottomId, day.footwearId, day.accessoryId].filter((id): id is string => Boolean(id)),
                  createdAt: new Date().toISOString(),
                });
                setNotice('Saved to favourite looks.');
              }}
            >
              <HeartIcon width={16} height={16} /> Save look
            </button>
            <Link href="/planner" className="btn btn-ghost">Back to the week</Link>
          </section>

          {notice && <p className="small" role="status" style={{ color: 'var(--sage)', margin: 0 }}>{notice}</p>}

          <p className="mirror-disclaimer">
            This is a flat lay — a calm way to see the pieces side by side. It is not a virtual try-on, and Almirah will never pretend it is.
          </p>
        </aside>
      </div>
    </div>
  );
}
