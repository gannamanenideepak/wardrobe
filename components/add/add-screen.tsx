'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { useAlmirah } from '@/lib/store';
import { COLOUR_OPTIONS, colourHex, type Category, type ClothingItem, type Formality, type Fit, type ItemStatus, type Season } from '@/lib/types';
import { asciiFrames, compressImage, dominantColours, softCutout } from '@/lib/image';
import { GarmentImage } from '@/components/garment';
import { CheckIcon, LockIcon, PlusIcon, TrashIcon, UploadIcon } from '@/components/icons';
import './add.css';

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'top', label: 'Top' },
  { id: 'bottom', label: 'Bottom' },
  { id: 'outerwear', label: 'Layer' },
  { id: 'footwear', label: 'Shoes' },
  { id: 'accessory', label: 'Extra' },
];

const SUBTYPE_HINTS: Record<string, Category> = {
  shirt: 'top', tee: 'top', tshirt: 'top', kurta: 'top', blouse: 'top', top: 'top', knit: 'top', sweatshirt: 'top',
  jean: 'bottom', trouser: 'bottom', pant: 'bottom', churidar: 'bottom', short: 'bottom', skirt: 'bottom', legging: 'bottom',
  jacket: 'outerwear', coat: 'outerwear', blazer: 'outerwear', cardigan: 'outerwear', overshirt: 'outerwear',
  shoe: 'footwear', sneaker: 'footwear', loafer: 'footwear', boot: 'footwear', sandal: 'footwear', flat: 'footwear',
  belt: 'accessory', watch: 'accessory', scarf: 'accessory', bag: 'accessory', cap: 'accessory', earring: 'accessory',
};

const guessCategory = (name: string): Category =>
  Object.entries(SUBTYPE_HINTS).find(([hint]) => name.toLowerCase().includes(hint))?.[1] ?? 'top';

const guessColour = (hex: string) => {
  if (!hex) return 'cream';
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 26) {
    if (max > 225) return 'white';
    if (max > 175) return 'cream';
    if (max > 120) return 'grey';
    if (max > 70) return 'charcoal';
    return 'black';
  }
  if (b > r && b > g) return max > 140 ? 'denim' : 'navy';
  if (g >= r && g > b) return max > 130 ? 'sage' : 'olive';
  if (r > 200 && g > 140) return 'mustard';
  if (r > 150) return 'terracotta';
  return 'rust';
};

const newId = () => `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const frames = asciiFrames('ALMIRAH');

interface Draft {
  key: string;
  item: ClothingItem;
  selected: boolean;
}

export function AddScreen() {
  const saveItems = useAlmirah((state) => state.saveItems);
  const items = useAlmirah((state) => state.items);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [frame, setFrame] = useState(0);
  const [cutout, setCutout] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [bulk, setBulk] = useState<{ category: Category | ''; formality: Formality | ''; season: Season | 'all' | ''; status: ItemStatus | '' }>({ category: '', formality: '', season: '', status: '' });
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);

  const selectedDrafts = drafts.filter((draft) => draft.selected);

  const patchDraft = (key: string, patch: Partial<ClothingItem>) => {
    setDrafts((current) => current.map((draft) => (draft.key === key ? { ...draft, item: { ...draft.item, ...patch } } : draft)));
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setProcessing(true);
    setProgress(0);
    const spin = window.setInterval(() => setFrame((value) => (value + 1) % frames.length), 130);
    const created: Draft[] = [];
    const list = Array.from(files).slice(0, 30);
    for (let index = 0; index < list.length; index += 1) {
      const file = list[index];
      if (!file.type.startsWith('image/')) continue;
      try {
        let src = await compressImage(file, 900, 0.8);
        if (cutout) {
          try { src = await softCutout(src); } catch { /* keep the original photo */ }
        }
        const palette = await dominantColours(src, 3);
        const colour = guessColour(palette[0] ?? '#d8c9ae');
        const baseName = file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').slice(0, 48) || 'New piece';
        created.push({
          key: `${file.name}-${index}`,
          selected: true,
          item: {
            id: newId(),
            name: baseName.charAt(0).toUpperCase() + baseName.slice(1),
            category: guessCategory(baseName),
            subType: 'Button-up shirt',
            colour,
            colourName: COLOUR_OPTIONS.find((entry) => entry.id === colour)?.name ?? 'Cream',
            pattern: 'Solid',
            fabric: 'Cotton',
            seasons: ['all'],
            formality: 'casual',
            fit: 'regular',
            favourite: false,
            status: 'clean',
            image: src,
            dominantColours: palette,
            createdAt: new Date().toISOString(),
          },
        });
      } catch {
        setNotice(`${file.name} could not be read — try a JPG or PNG.`);
      }
      setProgress(Math.round(((index + 1) / list.length) * 100));
    }
    window.clearInterval(spin);
    setProcessing(false);
    setDrafts((current) => [...current, ...created]);
    if (created.length) setNotice(`${created.length} photo${created.length > 1 ? 's' : ''} ready. Check the details, then save.`);
  };

  const addBlank = () => {
    setDrafts((current) => [
      ...current,
      {
        key: `blank-${Date.now()}`,
        selected: true,
        item: {
          id: newId(), name: 'New piece', category: 'top', subType: 'Button-up shirt', colour: 'cream',
          colourName: 'Cream', pattern: 'Solid', fabric: 'Cotton', seasons: ['all'], formality: 'casual',
          fit: 'regular', favourite: false, status: 'clean', image: '', dominantColours: [colourHex('cream')],
          createdAt: new Date().toISOString(),
        },
      },
    ]);
  };

  const applyBulk = () => {
    if (selectedDrafts.length === 0) {
      setNotice('Select at least one piece first.');
      return;
    }
    setDrafts((current) => current.map((draft) => {
      if (!draft.selected) return draft;
      const next = { ...draft.item };
      if (bulk.category) next.category = bulk.category;
      if (bulk.formality) next.formality = bulk.formality;
      if (bulk.season) next.seasons = bulk.season === 'all' ? ['all'] : [bulk.season];
      if (bulk.status) next.status = bulk.status;
      if (bulk.category === 'footwear' && next.subType === 'Button-up shirt') next.subType = 'Sneakers';
      return { ...draft, item: next };
    }));
    setNotice(`Updated ${selectedDrafts.length} piece${selectedDrafts.length > 1 ? 's' : ''}.`);
  };

  const saveAll = async () => {
    const ready = drafts.filter((draft) => draft.item.name.trim().length > 0);
    if (ready.length === 0) {
      setNotice('Give each piece a name before saving.');
      return;
    }
    setSaving(true);
    await saveItems(ready.map((draft) => draft.item));
    setSaving(false);
    setDrafts([]);
    setNotice(`${ready.length} piece${ready.length > 1 ? 's' : ''} added to your wardrobe.`);
  };

  const total = items.length;
  const progressLabel = useMemo(() => (processing ? `Reading photos · ${progress}%` : ''), [processing, progress]);

  return (
    <div>
      <header className="section-head">
        <div>
          <p className="eyebrow">Add clothes</p>
          <h1 className="section-title" style={{ marginTop: '0.25rem' }}>Bring your clothes in</h1>
          <p className="small muted" style={{ margin: '0.35rem 0 0' }}>
            Photos are compressed before they are saved. Background removal is optional and happens entirely in this browser.
          </p>
        </div>
        <Link href="/wardrobe" className="btn btn-ghost">Back to wardrobe</Link>
      </header>

      <section
        className="upload-zone"
        aria-label="Upload photos"
        data-dragging={dragging}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void handleFiles(event.dataTransfer.files);
        }}
      >
        <div className="upload-inner">
          <UploadIcon width={30} height={30} />
          <h2 style={{ fontSize: '1.25rem' }}>Drop photos here, or choose them</h2>
          <p className="small muted" style={{ margin: 0, maxWidth: 420 }}>
            Up to 30 at a time. You can add 100 pieces in batches and fix details in bulk afterwards.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => input.current?.click()}>
              <PlusIcon width={17} height={17} /> Choose photos
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => camera.current?.click()}>Use the camera</button>
            <button type="button" className="btn btn-quiet" onClick={addBlank}>Add without a photo</button>
          </div>
          <label className="cutout-toggle">
            <input type="checkbox" checked={cutout} onChange={(event) => setCutout(event.target.checked)} />
            <span>Try a soft background cut-out</span>
          </label>
          <p className="tiny faint" style={{ margin: 0, maxWidth: 460 }}>
            The cut-out is a simple offline edge method written for this app — no model downloads and no third-party licence. Keep the original photo whenever you prefer.
          </p>
        </div>
        <input ref={input} type="file" accept="image/*" multiple className="sr-only" onChange={(event) => void handleFiles(event.target.files)} />
        <input ref={camera} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(event) => void handleFiles(event.target.files)} />
      </section>

      {processing && (
        <div className="ascii-panel" role="status" aria-live="polite">
          <pre aria-hidden="true">{frames[frame]}</pre>
          <p className="small" style={{ margin: 0 }}>{progressLabel}</p>
          <div className="ascii-bar" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
        </div>
      )}

      {notice && <p className="card-soft" role="status" style={{ padding: '0.55rem 0.8rem', margin: '0.9rem 0', fontSize: '0.84rem' }}>{notice}</p>}

      {drafts.length > 0 && (
        <section style={{ marginTop: '1.1rem' }}>
          <div className="bulk-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label className="tiny" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <input
                  type="checkbox"
                  checked={selectedDrafts.length === drafts.length}
                  onChange={(event) => setDrafts((current) => current.map((draft) => ({ ...draft, selected: event.target.checked })))}
                />
                Select all ({drafts.length})
              </label>
            </div>
            <div className="bulk-fields">
              <label className="sr-only" htmlFor="bulk-category">Bulk category</label>
              <select id="bulk-category" className="select" value={bulk.category} onChange={(event) => setBulk({ ...bulk, category: event.target.value as Category })}>
                <option value="">Category…</option>
                {CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
              </select>
              <label className="sr-only" htmlFor="bulk-formality">Bulk formality</label>
              <select id="bulk-formality" className="select" value={bulk.formality} onChange={(event) => setBulk({ ...bulk, formality: event.target.value as Formality })}>
                <option value="">Formality…</option>
                <option value="casual">Casual</option><option value="smart">Smart</option><option value="formal">Formal</option>
              </select>
              <label className="sr-only" htmlFor="bulk-season">Bulk season</label>
              <select id="bulk-season" className="select" value={bulk.season} onChange={(event) => setBulk({ ...bulk, season: event.target.value as Season })}>
                <option value="">Season…</option>
                {['all', 'spring', 'summer', 'autumn', 'winter'].map((season) => <option key={season} value={season}>{season}</option>)}
              </select>
              <label className="sr-only" htmlFor="bulk-status">Bulk status</label>
              <select id="bulk-status" className="select" value={bulk.status} onChange={(event) => setBulk({ ...bulk, status: event.target.value as ItemStatus })}>
                <option value="">Status…</option>
                <option value="clean">Clean</option><option value="laundry">Laundry</option><option value="retired">Retired</option>
              </select>
              <button type="button" className="btn btn-ghost" onClick={applyBulk}>Apply to selected</button>
            </div>
          </div>

          <div className="draft-grid">
            {drafts.map((draft) => (
              <article key={draft.key} className="draft-card" data-selected={draft.selected}>
                <div className="draft-preview">
                  {draft.item.image ? <GarmentImage item={draft.item} sizes="140px" /> : <span className="tiny faint">No photo</span>}
                  <label className="draft-select">
                    <input type="checkbox" checked={draft.selected} onChange={() => setDrafts((current) => current.map((entry) => entry.key === draft.key ? { ...entry, selected: !entry.selected } : entry))} />
                    <span className="sr-only">Select {draft.item.name}</span>
                  </label>
                  <button type="button" className="draft-remove" onClick={() => setDrafts((current) => current.filter((entry) => entry.key !== draft.key))} aria-label={`Remove ${draft.item.name}`}>
                    <TrashIcon width={15} height={15} />
                  </button>
                </div>
                <div className="draft-fields">
                  <label className="sr-only" htmlFor={`name-${draft.key}`}>Name</label>
                  <input id={`name-${draft.key}`} className="input" value={draft.item.name} onChange={(event) => patchDraft(draft.key, { name: event.target.value })} />
                  <div className="form-grid two">
                    <div>
                      <label className="sr-only" htmlFor={`category-${draft.key}`}>Category</label>
                      <select id={`category-${draft.key}`} className="select" value={draft.item.category} onChange={(event) => patchDraft(draft.key, { category: event.target.value as Category })}>
                        {CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="sr-only" htmlFor={`colour-${draft.key}`}>Colour</label>
                      <select id={`colour-${draft.key}`} className="select" value={draft.item.colour} onChange={(event) => patchDraft(draft.key, { colour: event.target.value, colourName: COLOUR_OPTIONS.find((entry) => entry.id === event.target.value)?.name ?? '' })}>
                        {COLOUR_OPTIONS.map((colour) => <option key={colour.id} value={colour.id}>{colour.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="draft-swatches" aria-label="Detected colours">
                    {draft.item.dominantColours.map((hex) => (
                      <span key={hex} style={{ background: hex }} title={hex} />
                    ))}
                  </div>
                  <div className="form-grid two">
                    <div>
                      <label className="sr-only" htmlFor={`fabric-${draft.key}`}>Fabric</label>
                      <input id={`fabric-${draft.key}`} className="input" value={draft.item.fabric} onChange={(event) => patchDraft(draft.key, { fabric: event.target.value })} placeholder="Fabric" />
                    </div>
                    <div>
                      <label className="sr-only" htmlFor={`fit-${draft.key}`}>Fit</label>
                      <select id={`fit-${draft.key}`} className="select" value={draft.item.fit} onChange={(event) => patchDraft(draft.key, { fit: event.target.value as Fit })}>
                        <option value="relaxed">Relaxed</option><option value="regular">Regular</option><option value="fitted">Fitted</option><option value="oversized">Oversized</option>
                      </select>
                    </div>
                  </div>
                  <div className="pill-group">
                    <button type="button" className="chip" data-active={draft.item.favourite} aria-pressed={draft.item.favourite} onClick={() => patchDraft(draft.key, { favourite: !draft.item.favourite })}>Favourite</button>
                    {(['clean', 'laundry', 'retired'] as ItemStatus[]).map((status) => (
                      <button key={status} type="button" className="chip" data-active={draft.item.status === status} aria-pressed={draft.item.status === status} onClick={() => patchDraft(draft.key, { status })}>
                        <span className={`status-dot status-${status}`} aria-hidden="true" /> {status}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="save-bar">
            <span className="small muted">{drafts.length} waiting · {total} already in your wardrobe</span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button type="button" className="btn btn-quiet" onClick={() => setDrafts([])}>Discard</button>
              <button type="button" className="btn btn-primary" onClick={() => void saveAll()} disabled={saving}>
                <CheckIcon width={17} height={17} /> {saving ? 'Saving…' : `Save ${drafts.length} piece${drafts.length > 1 ? 's' : ''}`}
              </button>
            </div>
          </div>
        </section>
      )}

      {drafts.length === 0 && (
        <section className="card" style={{ padding: '1rem 1.1rem', marginTop: '1.2rem' }}>
          <h2 style={{ fontSize: '1.05rem' }}>How this works</h2>
          <ol className="small muted" style={{ margin: '0.5rem 0 0', paddingLeft: '1.1rem', display: 'grid', gap: '0.3rem' }}>
            <li>Each photo is resized and compressed in the browser — nothing is uploaded anywhere.</li>
            <li>Dominant colours are read from the photo so the outfit engine can match them.</li>
            <li>Confirm the details, or set them once for a whole batch with the bulk controls.</li>
            <li>Mark pieces clean, in laundry or retired whenever life changes.</li>
          </ol>
        </section>
      )}

      <p className="tiny faint" style={{ marginTop: '1.2rem' }}>
        <LockIcon width={12} height={12} /> Nothing leaves this device. No account, no upload server.
      </p>
    </div>
  );
}
