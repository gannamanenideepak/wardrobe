'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { Category, ClothingItem } from '@/lib/types';
import { useAlmirah } from '@/lib/store';
import { GarmentImage } from '@/components/garment';
import { GridIcon, ListIcon, PlusIcon, SearchIcon } from '@/components/icons';
import { Rail } from './rail';
import { ItemDetail } from './item-detail';
import './wardrobe.css';

type FilterId = 'all' | Category | 'favourite' | 'laundry';

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All pieces' },
  { id: 'top', label: 'Tops' },
  { id: 'bottom', label: 'Bottoms' },
  { id: 'outerwear', label: 'Layers' },
  { id: 'footwear', label: 'Shoes' },
  { id: 'accessory', label: 'Extras' },
  { id: 'favourite', label: 'Favourites' },
  { id: 'laundry', label: 'In laundry' },
];

function EntryWash() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const seen = sessionStorage.getItem('almirah-entered');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!seen && !reduce) {
      sessionStorage.setItem('almirah-entered', '1');
      const start = window.setTimeout(() => setShow(true), 0);
      const timer = window.setTimeout(() => setShow(false), 1100);
      return () => { clearTimeout(start); clearTimeout(timer); };
    }
    sessionStorage.setItem('almirah-entered', '1');
  }, []);
  if (!show) return null;
  return <div className="entry-wash" aria-hidden="true" style={{ background: 'radial-gradient(60% 50% at 50% 40%, rgba(255,241,215,0.5), rgba(59,42,30,0.55))' }} />;
}

function Drawer({
  title,
  items,
  dimmed,
  onSelect,
}: {
  title: string;
  items: ClothingItem[];
  dimmed: (item: ClothingItem) => boolean;
  onSelect: (item: ClothingItem) => void;
}) {
  const [open, setOpen] = useState(title.startsWith('Belts'));
  return (
    <div className="drawer" data-open={open}>
      <button type="button" className="drawer-handle" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span className="drawer-label">{title}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="tiny" style={{ color: 'rgba(244,236,221,0.65)' }}>{items.length}</span>
          <span className="drawer-pull" aria-hidden="true" />
        </span>
      </button>
      <div className="drawer-body">
        {items.length === 0 && <p className="drawer-empty">This drawer is empty.</p>}
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className="drawer-item"
            data-dim={dimmed(item)}
            onClick={() => onSelect(item)}
            aria-label={`${item.name}, ${item.colourName}`}
            title={`${item.name} · ${item.colourName}`}
          >
            <GarmentImage item={item} sizes="80px" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function WardrobeScreen() {
  const items = useAlmirah((state) => state.items);
  const hydrated = useAlmirah((state) => state.hydrated);
  const profile = useAlmirah((state) => state.profile);
  const loadDemo = useAlmirah((state) => state.loadDemo);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterId>('all');
  const [view, setView] = useState<'spatial' | 'list'>('spatial');
  const [selected, setSelected] = useState<string | null>(null);

  const matches = (item: ClothingItem) => {
    if (filter === 'favourite' && !item.favourite) return false;
    if (filter === 'laundry' && item.status !== 'laundry') return false;
    if (filter !== 'all' && filter !== 'favourite' && filter !== 'laundry' && item.category !== filter) return false;
    if (!query.trim()) return true;
    const haystack = `${item.name} ${item.subType} ${item.colourName} ${item.fabric} ${item.pattern}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  };

  const filtering = filter !== 'all' || query.trim().length > 0;
  const dimmed = (item: ClothingItem) => filtering && !matches(item);
  const visible = useMemo(() => items.filter((item) => matches(item)), [items, filter, query]); // eslint-disable-line react-hooks/exhaustive-deps

  const tops = items.filter((item) => item.category === 'top' || item.category === 'outerwear');
  const bottoms = items.filter((item) => item.category === 'bottom');
  const folded = items.filter((item) => /knit|layer/i.test(item.subType));
  const accessories = items.filter((item) => item.category === 'accessory');
  const shoes = items.filter((item) => item.category === 'footwear');

  const drawerGroups = [
    { title: 'Belts & bags', list: accessories.filter((item) => /belt|tote|bag/i.test(item.subType)) },
    { title: 'Watches & wrist', list: accessories.filter((item) => /watch|earring/i.test(item.subType)) },
    { title: 'Scarves & caps', list: accessories.filter((item) => /scarf|cap|hat/i.test(item.subType)) },
  ];
  const otherAccessories = accessories.filter((item) => !drawerGroups.some((group) => group.list.includes(item)));
  if (otherAccessories.length) drawerGroups.push({ title: 'Small things', list: otherAccessories });

  if (!hydrated) {
    return (
      <div aria-busy="true" aria-label="Opening your wardrobe">
        <div className="skeleton" style={{ height: 30, width: 240, marginBottom: 14 }} />
        <div className="skeleton" style={{ height: 420, borderRadius: 22 }} />
      </div>
    );
  }

  return (
    <div>
      <EntryWash />

      <header className="section-head">
        <div>
          <p className="eyebrow">Your wardrobe</p>
          <h1 className="section-title" style={{ marginTop: '0.25rem' }}>
            {profile?.name ? `${profile.name}\u2019s wardrobe` : 'Everything you own'}
          </h1>
          <p className="small muted" style={{ margin: '0.35rem 0 0' }}>
            {items.length} pieces · {items.filter((item) => item.status === 'clean').length} ready to wear · {items.filter((item) => item.status === 'laundry').length} in laundry
          </p>
        </div>
        <Link href="/add" className="btn btn-primary"><PlusIcon width={17} height={17} /> Add clothes</Link>
      </header>

      <div className="wardrobe-toolbar">
        <div className="filter-row">
          <div className="search-wrap">
            <SearchIcon width={17} height={17} />
            <label className="sr-only" htmlFor="wardrobe-search">Search your wardrobe</label>
            <input
              id="wardrobe-search"
              className="input"
              placeholder="Search a piece, colour or fabric"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="view-toggle" role="group" aria-label="Wardrobe view">
            <button type="button" aria-pressed={view === 'spatial'} onClick={() => setView('spatial')}>
              <GridIcon width={15} height={15} /> Wardrobe
            </button>
            <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
              <ListIcon width={15} height={15} /> List
            </button>
          </div>
        </div>
        <div className="filter-row" role="group" aria-label="Filter pieces">
          {FILTERS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="chip"
              data-active={filter === entry.id}
              aria-pressed={filter === entry.id}
              onClick={() => setFilter(entry.id)}
            >
              {entry.label}
            </button>
          ))}
          {filtering && (
            <button
              type="button"
              className="btn btn-quiet"
              style={{ minHeight: 34, fontSize: '0.78rem' }}
              onClick={() => { setFilter('all'); setQuery(''); }}
            >
              Clear · {visible.length} shown
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card" style={{ padding: '2rem 1.2rem', textAlign: 'center', display: 'grid', gap: '0.7rem', justifyItems: 'center' }}>
          <span aria-hidden="true" style={{ fontSize: '2rem' }}>🪝</span>
          <h2 style={{ fontSize: '1.4rem' }}>Your wardrobe is waiting</h2>
          <p className="small muted" style={{ maxWidth: 420, margin: 0 }}>
            Add your first pieces with photos, or start from the demo wardrobe to see how everything works. Everything stays on your device.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link href="/add" className="btn btn-primary"><PlusIcon width={17} height={17} /> Add my clothes</Link>
            <button type="button" className="btn btn-ghost" onClick={() => void loadDemo()}>Try the demo wardrobe</button>
          </div>
        </div>
      ) : view === 'list' ? (
        <section aria-label="Wardrobe list">
          <div className="item-list">
            {visible.length === 0 && <p className="card" style={{ padding: '1.2rem' }}>No pieces match that search.</p>}
            {visible.map((item) => (
              <button key={item.id} type="button" className="item-row" onClick={() => setSelected(item.id)}>
                <span className="item-row-thumb"><GarmentImage item={item} sizes="56px" /></span>
                <span>
                  <span style={{ display: 'block', fontWeight: 560 }}>{item.name}</span>
                  <span className="tiny faint">{item.subType} · {item.colourName} · {item.fabric}</span>
                </span>
                <span className="tiny" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--ink-soft)' }}>
                  <span className={`status-dot status-${item.status}`} aria-hidden="true" />
                  {item.status}
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <section className="wardrobe-room" aria-label="Spatial wardrobe">
          <div className="wardrobe-interior">
            <p className="compartment-title">Hanging rail</p>
            <Rail items={tops} label="Shirts, tees, kurtas & layers" dimmed={dimmed} onSelect={(item) => setSelected(item.id)} />

            <p className="compartment-title">Clip hangers</p>
            <Rail items={bottoms} label="Trousers & jeans" dimmed={dimmed} onSelect={(item) => setSelected(item.id)} clip compact />

            <p className="compartment-title">Folded shelves</p>
            <div className="shelves">
              <div className="shelf">
                {folded.length === 0 && <p className="rail-empty">No folded knits yet.</p>}
                <div className="shelf-inner">
                {folded.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="fold"
                    data-dim={dimmed(item)}
                    onClick={() => setSelected(item.id)}
                    aria-label={`${item.name}, folded on a shelf`}
                  >
                    <span className="fold-stack" style={{ ['--stack' as string]: item.dominantColours[0] }} aria-hidden="true" />
                    <GarmentImage item={item} sizes="90px" />
                  </button>
                ))}
                </div>
              </div>
            </div>

            <p className="compartment-title">Accessory drawers</p>
            <div className="drawer-wrap">
              {drawerGroups.map((group) => (
                <Drawer key={group.title} title={group.title} items={group.list} dimmed={dimmed} onSelect={(item) => setSelected(item.id)} />
              ))}
            </div>

            <p className="compartment-title">Shoe rack</p>
            <div className="rack" role="list" aria-label="Shoe rack">
              {shoes.length === 0 && <p className="rail-empty">No shoes added yet.</p>}
              {shoes.map((item) => (
                <div key={item.id} role="listitem" className="shoe-slot">
                  <button
                    type="button"
                    className="shoe"
                    data-dim={dimmed(item)}
                    onClick={() => setSelected(item.id)}
                    aria-label={`${item.name}, ${item.colourName}`}
                  >
                    <GarmentImage item={item} sizes="130px" />
                  </button>
                  <span className="shoe-label" aria-hidden="true">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.7rem', gap: '0.6rem', flexWrap: 'wrap' }}>
            <p className="tiny" style={{ color: 'rgba(244,236,221,0.62)', margin: 0 }}>
              Swipe a rail to make the hangers sway · tap a piece to lift it out
            </p>
            <Link href="/planner" className="btn btn-ghost" style={{ minHeight: 36, fontSize: '0.8rem' }}>Plan my week →</Link>
          </div>
        </section>
      )}

      {selected && <ItemDetail itemId={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
