'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useAlmirah } from '@/lib/store';
import { GarmentImage } from '@/components/garment';
import { colourHex, type ClothingItem } from '@/lib/types';
import { dayName } from '@/lib/planner';

const CATEGORY_LABEL: Record<string, string> = {
  top: 'Tops', bottom: 'Bottoms', footwear: 'Shoes', accessory: 'Extras', outerwear: 'Layers',
};

export function InsightsScreen() {
  const items = useAlmirah((state) => state.items);
  const days = useAlmirah((state) => state.days);
  const looks = useAlmirah((state) => state.looks);
  const hydrated = useAlmirah((state) => state.hydrated);
  const [openLook, setOpenLook] = useState<string | null>(null);

  const stats = useMemo(() => {
    const wornDays = days.filter((day) => day.worn);
    const wornCount = new Map<string, number>();
    wornDays.forEach((day) => {
      [day.topId, day.bottomId, day.footwearId, day.accessoryId].forEach((id) => {
        if (id) wornCount.set(id, (wornCount.get(id) ?? 0) + 1);
      });
    });
    const plannedIds = new Set<string>();
    days.forEach((day) => [day.topId, day.bottomId, day.footwearId, day.accessoryId].forEach((id) => id && plannedIds.add(id)));

    const ranked = [...items].sort((a, b) => (wornCount.get(b.id) ?? 0) - (wornCount.get(a.id) ?? 0));
    const mostWorn = ranked.filter((item) => (wornCount.get(item.id) ?? 0) > 0).slice(0, 4);
    const unused = items.filter((item) => !plannedIds.has(item.id) && !item.lastWorn);
    const colourCounts = new Map<string, number>();
    items.forEach((item) => colourCounts.set(item.colour, (colourCounts.get(item.colour) ?? 0) + 1));
    const colours = [...colourCounts.entries()].sort((a, b) => b[1] - a[1]);
    const missing: string[] = [];
    (['top', 'bottom', 'footwear'] as const).forEach((category) => {
      const clean = items.filter((item) => item.category === category && item.status === 'clean');
      if (clean.length < 2) missing.push(`Only ${clean.length} clean ${CATEGORY_LABEL[category].toLowerCase()} — a spare would help.`);
    });
    if (!items.some((item) => item.formality === 'formal')) missing.push('No formal piece for functions or celebrations.');
    if (!items.some((item) => item.category === 'outerwear')) missing.push('No layer for cool evenings.');
    if (!items.some((item) => /gym|jersey|athletic/i.test(`${item.fabric} ${item.subType}`))) missing.push('No gym clothes, so gym days will be flagged as missing pieces.');
    return { wornDays, wornCount, mostWorn, unused, colours, missing, plannedIds };
  }, [items, days]);

  if (!hydrated) return <div className="skeleton" style={{ height: 480, borderRadius: 20 }} aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center', display: 'grid', gap: '0.6rem', justifyItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Nothing to measure yet</h1>
        <p className="small muted" style={{ maxWidth: 380, margin: 0 }}>Add a few pieces and insights will appear as you wear and plan them.</p>
        <Link href="/add" className="btn btn-primary">Add clothes</Link>
      </div>
    );
  }

  const totalColour = stats.colours.reduce((sum, [, count]) => sum + count, 0);
  const unused = stats.unused.slice(0, 8);

  return (
    <div>
      <header className="section-head">
        <div>
          <p className="eyebrow">Insights</p>
          <h1 className="section-title" style={{ marginTop: '0.25rem' }}>What your wardrobe is telling you</h1>
          <p className="small muted" style={{ margin: '0.35rem 0 0' }}>Facts, not shopping advice. No links to buy anything.</p>
        </div>
      </header>

      <div style={{ display: 'grid', gap: '0.85rem', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        <section className="card" style={{ padding: '1rem' }}>
          <p className="eyebrow">At a glance</p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0.6rem 0 0', display: 'grid', gap: '0.45rem' }}>
            <li className="small" style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Pieces you own</span><strong>{items.length}</strong></li>
            <li className="small" style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Ready to wear</span><strong>{items.filter((item) => item.status === 'clean').length}</strong></li>
            <li className="small" style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">In laundry</span><strong>{items.filter((item) => item.status === 'laundry').length}</strong></li>
            <li className="small" style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Favourites</span><strong>{items.filter((item) => item.favourite).length}</strong></li>
            <li className="small" style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Days marked worn</span><strong>{stats.wornDays.length}</strong></li>
            <li className="small" style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Saved looks</span><strong>{looks.length}</strong></li>
          </ul>
        </section>

        <section className="card" style={{ padding: '1rem' }}>
          <p className="eyebrow">Colour spread</p>
          <div style={{ display: 'grid', gap: '0.4rem', marginTop: '0.6rem' }}>
            {stats.colours.slice(0, 6).map(([colour, count]) => (
              <div key={colour} style={{ display: 'grid', gridTemplateColumns: '74px 1fr 28px', alignItems: 'center', gap: '0.5rem' }}>
                <span className="tiny" style={{ color: 'var(--ink-soft)' }}>{items.find((item) => item.colour === colour)?.colourName ?? colour}</span>
                <span style={{ height: 9, borderRadius: 99, background: 'color-mix(in srgb, var(--line) 45%, transparent)', overflow: 'hidden' }}>
                  <span style={{ display: 'block', height: '100%', width: `${(count / totalColour) * 100}%`, background: colourHex(colour), borderRadius: 99 }} />
                </span>
                <span className="tiny faint" style={{ textAlign: 'right' }}>{count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card" style={{ padding: '1rem' }}>
          <p className="eyebrow">Missing basics</p>
          {stats.missing.length === 0 ? (
            <p className="small muted" style={{ marginTop: '0.5rem' }}>Your basics look covered for the way you live.</p>
          ) : (
            <ul style={{ paddingLeft: '1.05rem', margin: '0.55rem 0 0', display: 'grid', gap: '0.35rem' }}>
              {stats.missing.map((line) => <li key={line} className="small muted">{line}</li>)}
            </ul>
          )}
        </section>
      </div>

      <section style={{ marginTop: '1.4rem' }}>
        <div className="section-head">
          <h2 style={{ fontSize: '1.25rem' }}>Most worn</h2>
          <span className="tiny faint">Across days you marked worn</span>
        </div>
        {stats.mostWorn.length === 0 ? (
          <p className="card small muted" style={{ padding: '1rem' }}>Mark a day as worn in the planner and your most-loved pieces will gather here.</p>
        ) : (
          <div className="scroll-x" style={{ paddingBottom: '0.4rem' }}>
            {stats.mostWorn.map((item) => (
              <article key={item.id} className="card" style={{ padding: '0.6rem', width: 132, flex: '0 0 auto' }}>
                <div style={{ height: 96 }}><GarmentImage item={item} sizes="120px" /></div>
                <p className="tiny" style={{ margin: '0.3rem 0 0', fontWeight: 560 }}>{item.name}</p>
                <p className="tiny faint" style={{ margin: 0 }}>worn {stats.wornCount.get(item.id)}×</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginTop: '1.4rem' }}>
        <div className="section-head">
          <h2 style={{ fontSize: '1.25rem' }}>Resting pieces</h2>
          <span className="tiny faint">{stats.unused.length} not planned yet</span>
        </div>
        {unused.length === 0 ? (
          <p className="card small muted" style={{ padding: '1rem' }}>Everything has been part of a plan at least once.</p>
        ) : (
          <div className="scroll-x">
            {unused.map((item) => (
              <article key={item.id} className="card" style={{ padding: '0.55rem', width: 118, flex: '0 0 auto', opacity: 0.92 }}>
                <div style={{ height: 84 }}><GarmentImage item={item} sizes="110px" /></div>
                <p className="tiny" style={{ margin: '0.3rem 0 0' }}>{item.name}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginTop: '1.4rem' }}>
        <div className="section-head">
          <h2 style={{ fontSize: '1.25rem' }}>Saved looks</h2>
          <span className="tiny faint">Hover or tap a panel to open it</span>
        </div>
        {looks.length === 0 ? (
          <p className="card small muted" style={{ padding: '1rem' }}>Save a look from the week planner and it will appear here as a strip of looks you can flick through.</p>
        ) : (
          <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', paddingBottom: '0.4rem' }}>
            {looks.slice(-6).map((look) => {
              const open = openLook === look.id;
              const pieceItems = look.itemIds.map((id) => items.find((item) => item.id === id)).filter((item): item is ClothingItem => Boolean(item));
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => setOpenLook(open ? null : look.id)}
                  onMouseEnter={() => setOpenLook(look.id)}
                  aria-expanded={open}
                  style={{
                    flex: open ? '0 0 300px' : '0 0 120px',
                    height: 210,
                    borderRadius: 14,
                    border: '1px solid var(--line)',
                    background: 'linear-gradient(180deg, var(--panel-soft), var(--panel))',
                    padding: '0.55rem',
                    display: 'grid',
                    gridTemplateColumns: open ? 'repeat(4, 1fr)' : '1fr 1fr',
                    gap: '0.25rem',
                    alignContent: 'center',
                    cursor: 'pointer',
                    transition: 'flex-basis 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                    overflow: 'hidden',
                    textAlign: 'left',
                  }}
                  title={look.name}
                >
                  {pieceItems.map((item) => (
                    <span key={item.id} style={{ display: 'grid', placeItems: 'center', minHeight: 60 }}>
                      <GarmentImage item={item} sizes="90px" />
                    </span>
                  ))}
                  {open && (
                    <span style={{ gridColumn: '1 / -1', fontSize: '0.7rem', color: 'var(--ink-soft)', marginTop: '0.2rem' }}>
                      {look.name} · {new Date(look.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {days.length > 0 && (
        <p className="tiny faint" style={{ marginTop: '1.5rem' }}>
          Based on {days.length} planned days, most recently {dayName(days[days.length - 1].date)}.
        </p>
      )}
    </div>
  );
}
