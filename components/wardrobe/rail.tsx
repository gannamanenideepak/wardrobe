'use client';

import { useEffect, useRef } from 'react';
import type { ClothingItem } from '@/lib/types';
import { GarmentImage, Hanger } from '@/components/garment';

/**
 * A rail of hanging garments. Items sway with a spring as the rail scrolls,
 * slide apart on hover, and expose a plain button for keyboard users.
 */
export function Rail({
  items,
  label,
  dimmed,
  onSelect,
  clip = false,
  compact = false,
}: {
  items: ClothingItem[];
  label: string;
  dimmed: (item: ClothingItem) => boolean;
  onSelect: (item: ClothingItem) => void;
  clip?: boolean;
  compact?: boolean;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const rotation = useRef(0);
  const velocity = useRef(0);
  const lastLeft = useRef(0);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const tick = () => {
      const cards = el.querySelectorAll<HTMLElement>('[data-hanger]');
      rotation.current += velocity.current;
      velocity.current *= 0.9;
      if (Math.abs(velocity.current) < 0.0004) velocity.current = 0;
      cards.forEach((card, index) => {
        const delay = Math.sin(index * 1.7) * 0.35;
        const angle = Math.max(-7, Math.min(7, rotation.current * (1 + delay)));
        // Written as a custom property so the CSS hover lift keeps working.
        card.style.setProperty('--sway', `${angle.toFixed(2)}deg`);
      });
      if (velocity.current !== 0) frame.current = requestAnimationFrame(tick);
      else frame.current = null;
    };

    const onScroll = () => {
      const delta = el.scrollLeft - lastLeft.current;
      lastLeft.current = el.scrollLeft;
      velocity.current += Math.max(-0.5, Math.min(0.5, delta * 0.012));
      if (frame.current === null) frame.current = requestAnimationFrame(tick);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  return (
    <div className="rail-wrap">
      <div className="rail-head">
        <h3 className="rail-title">{label}</h3>
        <span className="tiny faint">{items.length} {items.length === 1 ? 'piece' : 'pieces'}</span>
      </div>
      <div className={`rail ${compact ? 'rail-compact' : ''}`}>
        <span className="brass-line rail-bar" aria-hidden="true" />
        <div className="rail-scroll scroll-x" ref={scroller} role="list" aria-label={`${label}, ${items.length} pieces`}>
          {items.map((item) => {
            const faded = dimmed(item);
            return (
              <div
                key={item.id}
                role="listitem"
                className="rail-slot"
                data-dim={faded ? 'true' : 'false'}
                style={{ ['--sway-delay' as string]: `${(item.id.charCodeAt(item.id.length - 1) % 7) * 0.1}s` }}
              >
                <div className="hanger-assembly" data-hanger>
                  <span className="hanger-hook" aria-hidden="true" />
                  <Hanger scale={compact ? 0.78 : 1} />
                  <button
                    type="button"
                    className={`garment ${clip ? 'garment-clip' : ''}`}
                    onClick={() => onSelect(item)}
                    aria-label={`${item.name}, ${item.colourName}, ${item.status}${item.favourite ? ', favourite' : ''}`}
                  >
                    <GarmentImage item={item} priority={false} sizes="120px" />
                    {item.status !== 'clean' && (
                      <span className="garment-flag">{item.status === 'laundry' ? 'Laundry' : 'Retired'}</span>
                    )}
                  </button>
                </div>
                <span className="rail-label" aria-hidden="true">{item.name}</span>
              </div>
            );
          })}
          {items.length === 0 && <p className="rail-empty">Nothing here for this filter.</p>}
        </div>
      </div>
    </div>
  );
}
