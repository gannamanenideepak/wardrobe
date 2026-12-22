'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ClothingItem, Formality, ItemStatus } from '@/lib/types';
import { COLOUR_OPTIONS, colourHex } from '@/lib/types';
import { useAlmirah } from '@/lib/store';
import { GarmentImage, ItemMeta } from '@/components/garment';
import { CloseIcon, HeartIcon, PencilIcon, SparkIcon, TrashIcon } from '@/components/icons';
import { OCCASIONS, suggestWithItem, type Occasion } from '@/lib/outfit-engine';
import { FALLBACK_WEATHER, emptyDay, todayISO } from '@/lib/planner';

const SUBTYPES = [
  'Button-up shirt', 'Classic T-shirt', 'Kurta', 'Kurta set', 'Camp collar shirt', 'Silk shirt',
  'Chambray shirt', 'Fine gauge knit', 'Light layer', 'Overshirt', 'Utility jacket', 'Wool coat', 'Blazer',
  'Straight jeans', 'Slim jeans', 'Tailored trousers', 'Linen trousers', 'Cargo trousers', 'Churidar',
  'Corduroy trousers', 'Pleated trousers', 'Loafers', 'Sneakers', 'Derby shoes', 'Sandals',
  'Ballet flats', 'Ankle boots', 'Watch', 'Belt', 'Scarf', 'Tote bag', 'Stud earrings', 'Cap',
];

const STATUS: { id: ItemStatus; label: string }[] = [
  { id: 'clean', label: 'Clean, ready to wear' },
  { id: 'laundry', label: 'In laundry' },
  { id: 'retired', label: 'Retired' },
];

export function ItemDetail({ itemId, onClose }: { itemId: string; onClose: () => void }) {
  const items = useAlmirah((state) => state.items);
  const profile = useAlmirah((state) => state.profile);
  const updateItem = useAlmirah((state) => state.updateItem);
  const deleteItem = useAlmirah((state) => state.deleteItem);
  const saveDay = useAlmirah((state) => state.saveDay);
  const item = items.find((entry) => entry.id === itemId);

  const [editing, setEditing] = useState(false);
  const [draftOverride, setDraftOverride] = useState<ClothingItem | null>(null);
  const draft: ClothingItem | null = draftOverride ?? item ?? null;
  const setDraft = (next: ClothingItem) => setDraftOverride(next);
  const [occasion, setOccasion] = useState<Occasion>('work');
  const [showingStyles, setShowingStyles] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState('');
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const suggestions = useMemo(() => {
    if (!item || !showingStyles) return [];
    return suggestWithItem(item, items, { occasion, weather: FALLBACK_WEATHER, date: todayISO() }, profile ?? null, 3);
  }, [item, items, occasion, profile, showingStyles]);

  if (!item) return null;

  const onStageMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const node = stageRef.current;
    const target = node?.querySelector('img');
    if (!node || !target) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    target.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateZ(10px) scale(1.03)`;
  };

  const resetStage = () => {
    const target = stageRef.current?.querySelector('img');
    if (target) target.style.transform = '';
  };

  const setStatus = async (status: ItemStatus) => {
    await updateItem({ ...item, status });
    setNotice(status === 'clean' ? 'Marked clean.' : status === 'laundry' ? 'Moved to laundry.' : 'Marked retired.');
  };

  const saveDraft = async () => {
    if (!draft) return;
    await updateItem({ ...draft, dominantColours: [colourHex(draft.colour), ...draft.dominantColours.slice(1)] });
    setEditing(false);
    setNotice('Changes saved.');
  };

  const planToday = async (outfit: { topId: string | null; bottomId: string | null; footwearId: string | null; accessoryId: string | null; reason: string }) => {
    const day = emptyDay(todayISO(), occasion);
    await saveDay({ ...day, ...outfit });
    setNotice("Added to today's plan in Week.");
  };

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button
          ref={closeRef}
          type="button"
          className="btn btn-quiet"
          onClick={onClose}
          aria-label="Close item details"
          style={{ position: 'absolute', top: '0.6rem', right: '0.6rem', zIndex: 3, minHeight: 40, width: 40, padding: 0 }}
        >
          <CloseIcon width={20} height={20} />
        </button>

        <div className="detail-grid">
          <div
            className="detail-stage"
            ref={stageRef}
            onMouseMove={onStageMove}
            onMouseLeave={resetStage}
          >
            <GarmentImage item={item} alt={`${item.name} in ${item.colourName}`} priority />
            <span className="stage-shadow" aria-hidden="true" />
          </div>

          <div>
            <p className="eyebrow">{item.category === 'outerwear' ? 'Outerwear' : item.category}</p>
            <h2 className="detail-title" id={titleId}>{item.name}</h2>
            <div style={{ marginTop: '0.6rem' }}><ItemMeta item={item} /></div>

            <p className="small muted" style={{ marginTop: '0.8rem' }}>
              {item.pattern} · {item.seasons.join(', ')} seasons
              {item.lastWorn ? ` · last worn ${new Date(`${item.lastWorn}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}` : ' · not worn yet'}
            </p>

            <div className="detail-actions">
              <button type="button" className="btn btn-primary" onClick={() => setShowingStyles((value) => !value)}>
                <SparkIcon width={17} height={17} /> {showingStyles ? 'Hide suggestions' : 'Style this'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => { setDraftOverride(item); setEditing((value) => !value); }}
              >
                <PencilIcon width={16} height={16} /> {editing ? 'Close editor' : 'Edit'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                aria-pressed={item.favourite}
                onClick={() => void updateItem({ ...item, favourite: !item.favourite })}
              >
                <HeartIcon width={16} height={16} /> {item.favourite ? 'Favourite' : 'Make favourite'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
              {STATUS.map((status) => (
                <button
                  key={status.id}
                  type="button"
                  className="chip"
                  data-active={item.status === status.id}
                  onClick={() => void setStatus(status.id)}
                  aria-pressed={item.status === status.id}
                >
                  <span className={`status-dot status-${status.id}`} aria-hidden="true" />
                  {status.label}
                </button>
              ))}
            </div>

            {notice && <p className="small" role="status" style={{ marginTop: '0.6rem', color: 'var(--sage)' }}>{notice}</p>}

            {showingStyles && (
              <section style={{ marginTop: '1rem' }} aria-label="Outfit suggestions">
                <div className="filter-row" style={{ marginBottom: '0.5rem' }}>
                  <span className="tiny faint" style={{ letterSpacing: '0.12em', textTransform: 'uppercase' }}>For</span>
                  {OCCASIONS.slice(0, 4).map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      className="chip"
                      data-active={occasion === entry.id}
                      aria-pressed={occasion === entry.id}
                      onClick={() => setOccasion(entry.id)}
                      style={{ minHeight: 32, fontSize: '0.76rem' }}
                    >
                      {entry.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'grid', gap: '0.45rem' }}>
                  {suggestions.length === 0 && (
                    <p className="small muted">No complete combination yet. Add a matching bottom and shoes, then try again.</p>
                  )}
                  {suggestions.map((suggestion) => {
                    const pieces = [suggestion.topId, suggestion.bottomId, suggestion.footwearId, suggestion.accessoryId]
                      .map((id) => items.find((entry) => entry.id === id))
                      .filter((entry): entry is ClothingItem => Boolean(entry));
                    return (
                      <article key={`${suggestion.topId}-${suggestion.bottomId}-${suggestion.footwearId}-${suggestion.accessoryId}`} className="suggest-card">
                        <div className="suggest-thumbs">
                          {pieces.map((piece) => (
                            <span key={piece.id} className="suggest-thumb" title={piece.name}>
                              <GarmentImage item={piece} sizes="44px" />
                            </span>
                          ))}
                        </div>
                        <p className="small" style={{ margin: 0 }}>{suggestion.reason}</p>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button type="button" className="btn btn-ghost" style={{ minHeight: 36, fontSize: '0.78rem' }} onClick={() => void planToday(suggestion)}>
                            Wear today
                          </button>
                          <span className="tiny faint" style={{ alignSelf: 'center' }}>match {Math.round(suggestion.score)}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {editing && draft && (
              <form
                className="form-grid"
                style={{ marginTop: '1rem' }}
                onSubmit={(event) => { event.preventDefault(); void saveDraft(); }}
              >
                <div>
                  <label className="field-label" htmlFor="edit-name">Name</label>
                  <input id="edit-name" className="input" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
                </div>
                <div className="form-grid two">
                  <div>
                    <label className="field-label" htmlFor="edit-subtype">Type</label>
                    <input id="edit-subtype" className="input" list="subtypes" value={draft.subType} onChange={(event) => setDraft({ ...draft, subType: event.target.value })} />
                    <datalist id="subtypes">{SUBTYPES.map((type) => <option key={type} value={type} />)}</datalist>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="edit-colour">Colour</label>
                    <select id="edit-colour" className="select" value={draft.colour} onChange={(event) => setDraft({ ...draft, colour: event.target.value, colourName: COLOUR_OPTIONS.find((colour) => colour.id === event.target.value)?.name ?? draft.colourName })}>
                      {COLOUR_OPTIONS.map((colour) => <option key={colour.id} value={colour.id}>{colour.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-grid two">
                  <div>
                    <label className="field-label" htmlFor="edit-formality">Formality</label>
                    <select id="edit-formality" className="select" value={draft.formality} onChange={(event) => setDraft({ ...draft, formality: event.target.value as Formality })}>
                      <option value="casual">Casual</option><option value="smart">Smart</option><option value="formal">Formal</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="edit-fabric">Fabric</label>
                    <input id="edit-fabric" className="input" value={draft.fabric} onChange={(event) => setDraft({ ...draft, fabric: event.target.value })} />
                  </div>
                </div>
                <div className="detail-actions">
                  <button type="submit" className="btn btn-primary">Save changes</button>
                  <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
                    <TrashIcon width={16} height={16} /> Remove piece
                  </button>
                </div>
                {confirmDelete && (
                  <div className="card-soft" style={{ padding: '0.7rem', display: 'grid', gap: '0.5rem' }}>
                    <p className="small" style={{ margin: 0 }}>Remove {item.name} from your wardrobe? This cannot be undone, though your backup file keeps a copy until you export again.</p>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-danger" onClick={() => { void deleteItem(item.id); onClose(); }}>Yes, remove it</button>
                      <button type="button" className="btn btn-quiet" onClick={() => setConfirmDelete(false)}>Keep it</button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
