'use client';

import { useState } from 'react';
import type { ClothingItem } from '@/lib/types';

export function GarmentImage({
  item,
  alt,
  className,
  sizes,
  priority,
}: {
  item: ClothingItem;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !item.image) {
    return (
      <div
        className={className}
        role="img"
        aria-label={`${item.name} (image unavailable)`}
        style={{
          display: 'grid', placeItems: 'center', width: '100%', height: '100%',
          background: 'color-mix(in srgb, var(--line) 40%, transparent)', color: 'var(--ink-faint)',
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M9 5.5L12 8l3-2.5 4 2.5-2 4v7H7v-7L5 10z" />
        </svg>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.image}
      alt={alt ?? item.name}
      className={className}
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      style={{ objectFit: 'contain', width: '100%', height: '100%' }}
    />
  );
}

export function Hanger({ scale = 1 }: { scale?: number }) {
  return (
    <svg
      viewBox="0 0 120 46"
      width={104 * scale}
      height={40 * scale}
      aria-hidden="true"
      style={{ display: 'block', filter: 'drop-shadow(0 3px 3px rgba(30,20,12,0.34))' }}
    >
      <path d="M60 6a5 5 0 10-5-5" fill="none" stroke="var(--brass-light)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M60 6v6" stroke="var(--brass-light)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M60 12L16 34c-3 1.6-2.2 5 1.2 5h85.6c3.4 0 4.2-3.4 1.2-5L60 12z" fill="url(#hangerWood)" stroke="#5a3d28" strokeWidth="1" />
      <defs>
        <linearGradient id="hangerWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a7550" />
          <stop offset="0.55" stopColor="#7a5638" />
          <stop offset="1" stopColor="#5b3d26" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="12" r="2.4" fill="var(--brass)" />
    </svg>
  );
}

export function ItemMeta({ item }: { item: ClothingItem }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
      <span className="chip" style={{ minHeight: 26, fontSize: '0.7rem', padding: '0.15rem 0.5rem', cursor: 'default' }}>{item.subType}</span>
      <span className="chip" style={{ minHeight: 26, fontSize: '0.7rem', padding: '0.15rem 0.5rem', cursor: 'default' }}>
        <span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: 99, background: item.dominantColours?.[0] ?? 'var(--brass)' }} />
        {item.colourName}
      </span>
      <span className="chip" style={{ minHeight: 26, fontSize: '0.7rem', padding: '0.15rem 0.5rem', cursor: 'default' }}>{item.fabric}</span>
      <span className="chip" style={{ minHeight: 26, fontSize: '0.7rem', padding: '0.15rem 0.5rem', cursor: 'default' }}>{item.formality}</span>
      <span className="chip" style={{ minHeight: 26, fontSize: '0.7rem', padding: '0.15rem 0.5rem', cursor: 'default' }}>{item.fit}</span>
      {item.favourite && (
        <span className="chip" style={{ minHeight: 26, fontSize: '0.7rem', padding: '0.15rem 0.5rem', cursor: 'default' }}>Favourite</span>
      )}
    </div>
  );
}
