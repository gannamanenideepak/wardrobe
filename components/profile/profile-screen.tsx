'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useRef, useState } from 'react';
import { useAlmirah } from '@/lib/store';
import { COLOUR_OPTIONS, emptyProfile, type Profile } from '@/lib/types';
import { compressImage } from '@/lib/image';
import { buildBackup, downloadBackup, parseBackup } from '@/lib/backup';
import { ParticlePortrait } from './particle-portrait';
import { DownloadIcon, UploadIcon } from '@/components/icons';
import { CalendarIcon } from '@/components/icons';
import './profile.css';

const STEPS = [
  { id: 'name', title: 'First, the basics', note: 'Everything here can be changed later.' },
  { id: 'personality', title: 'How you like to dress', note: 'Choose anything that sounds like you.' },
  { id: 'skin', title: 'Your colouring', note: 'This only helps match colour, never to judge.' },
  { id: 'hair', title: 'Hair', note: 'A small detail that sharpens colour suggestions.' },
  { id: 'body', title: 'Fit and proportion', note: 'Only used to suggest comfortable shapes. Skip freely.' },
  { id: 'colours', title: 'Colours you love', note: 'Avoided colours are never suggested.' },
  { id: 'lifestyle', title: 'Your week', note: 'What most of your days actually look like.' },
  { id: 'comfort', title: 'Comfort and climate', note: 'Hard rules the planner will never break.' },
] as const;

const PERSONALITY = ['quiet', 'bold', 'classic', 'playful', 'minimal', 'romantic', 'sporty', 'experimental'];
const STYLES = ['Effortless everyday', 'Quietly polished', 'Classic with a twist', 'Soft and relaxed', 'Bold and structured', 'Traditional and elegant'];
const SKIN_TONES = ['porcelain', 'fair', 'light', 'warm medium', 'olive', 'tan', 'deep', 'rich deep'];
const UNDERTONES = [
  { id: 'warm', label: 'Warm', hint: 'Greenish veins, gold jewellery feels right' },
  { id: 'cool', label: 'Cool', hint: 'Bluish veins, silver jewellery feels right' },
  { id: 'neutral', label: 'Neutral', hint: 'A mix of both' },
  { id: 'unsure', label: 'Not sure', hint: 'Completely fine — I will stay neutral' },
];
const HAIR_COLOURS = ['soft black', 'dark brown', 'chestnut', 'auburn', 'honey', 'blonde', 'grey', 'white'];
const HAIRSTYLES = ['short and natural', 'bob', 'long and loose', 'curls', 'braids', 'tied back', 'buzz', 'covered'];
const BODY_SHAPES = ['not specified', 'straighter', 'athletic', 'curvier', 'broader shoulders', 'petite', 'tall'];
const LIFESTYLE = ['college', 'work', 'gym', 'travel', 'functions', 'home', 'outings'];
const COMFORT_RULES = [
  { id: 'soft-fabrics', label: 'Soft fabrics only' },
  { id: 'loose-fit', label: 'Nothing tight' },
  { id: 'easy-shoes', label: 'No heels or stiff boots' },
  { id: 'no-wool', label: 'No wool against skin' },
];
const CLIMATES = ['hot and dry', 'warm and humid', 'monsoon', 'cool', 'cold', 'variable'];

export function ProfileScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const profile = useAlmirah((state) => state.profile);
  const items = useAlmirah((state) => state.items);
  const settings = useAlmirah((state) => state.settings);
  const hydrated = useAlmirah((state) => state.hydrated);
  const saveProfile = useAlmirah((state) => state.saveProfile);
  const updateSettings = useAlmirah((state) => state.updateSettings);
  const importBackup = useAlmirah((state) => state.importBackup);
  const loadDemo = useAlmirah((state) => state.loadDemo);
  const startFresh = useAlmirah((state) => state.startFresh);

  const onboarding = params.get('onboarding') === '1';
  const [tab, setTab] = useState<'about' | 'settings' | 'backup'>(onboarding ? 'about' : 'about');
  const [step, setStep] = useState(0);
  const [draftOverride, setDraftOverride] = useState<Profile | null>(null);
  const draft: Profile = draftOverride ?? profile ?? emptyProfile();
  const setDraft = (updater: Profile | ((current: Profile) => Profile)) =>
    setDraftOverride((current) => {
      const base = current ?? profile ?? emptyProfile();
      return typeof updater === 'function' ? (updater as (value: Profile) => Profile)(base) : updater;
    });
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const backupInput = useRef<HTMLInputElement>(null);

  const patch = (values: Partial<Profile>) => setDraft((current) => ({ ...current, ...values }));
  const toggleList = (key: 'personality' | 'lifestyle' | 'comfortRules' | 'favouriteColours' | 'avoidedColours' | 'favouriteItems', value: string) => {
    setDraft((current) => {
      const list = current[key];
      return { ...current, [key]: list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value] };
    });
  };

  const finish = async () => {
    setBusy(true);
    await saveProfile(draft);
    await updateSettings({ initialized: true });
    setBusy(false);
    setNotice('Saved. Your answers shape every suggestion.');
    if (onboarding) router.push('/wardrobe');
  };

  const exportNow = async () => {
    setBusy(true);
    const backup = await buildBackup();
    downloadBackup(backup);
    setBusy(false);
    setNotice(`Backup downloaded · ${backup.items.length} pieces · ${backup.days.length} planned days.`);
  };

  const importNow = async (file: File) => {
    setBusy(true);
    try {
      const text = await file.text();
      const backup = parseBackup(text);
      await importBackup(backup);
      setNotice(`Restored ${backup.items.length} pieces and ${backup.days.length} planned days.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'That file could not be read.');
    } finally {
      setBusy(false);
    }
  };

  if (!hydrated) return <div className="skeleton" style={{ height: 420, borderRadius: 20 }} aria-busy="true" />;

  const field = STEPS[step].id;

  return (
    <div>
      <header className="section-head">
        <div>
          <p className="eyebrow">You</p>
          <h1 className="section-title" style={{ marginTop: '0.25rem' }}>{onboarding ? 'Set up your wardrobe' : draft.name ? `${draft.name}` : 'Your dressing table'}</h1>
          <p className="small muted" style={{ margin: '0.35rem 0 0' }}>
            {onboarding ? 'Eight short steps. Skip anything you would rather not answer.' : 'Your answers, your settings and your backup — all on this device.'}
          </p>
        </div>
        {!onboarding && (
          <div className="view-toggle" role="tablist" aria-label="Profile sections">
            <button type="button" role="tab" aria-selected={tab === 'about'} onClick={() => setTab('about')}>About me</button>
            <button type="button" role="tab" aria-selected={tab === 'settings'} onClick={() => setTab('settings')}>Settings</button>
            <button type="button" role="tab" aria-selected={tab === 'backup'} onClick={() => setTab('backup')}>Backup</button>
          </div>
        )}
      </header>

      {notice && <p className="card-soft" role="status" style={{ padding: '0.55rem 0.8rem', marginBottom: '0.9rem', fontSize: '0.84rem' }}>{notice}</p>}

      {tab === 'about' && (
        <section className="dressing-table">
          <div className="mirror-frame" aria-hidden="true">
            <div className="mirror-glass">
              {draft.profilePhoto ? (
                <ParticlePortrait photo={draft.profilePhoto} size={150} />
              ) : (
                <div className="mirror-placeholder">
                  <span className="serif" style={{ fontSize: '1.1rem' }}>{draft.name || 'Your name'}</span>
                  <span className="tiny faint">A soft portrait appears here when you add a photo.</span>
                </div>
              )}
            </div>
            <div className="mirror-stand" />
            <button type="button" className="btn btn-quiet tiny" style={{ marginTop: '0.4rem' }} onClick={() => photoInput.current?.click()}>
              {draft.profilePhoto ? 'Replace portrait photo' : 'Add a portrait photo (optional)'}
            </button>
            <input
              ref={photoInput}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const compressed = await compressImage(file, 520, 0.8);
                patch({ profilePhoto: compressed });
                setNotice('Portrait added. Save to keep it.');
              }}
            />
            {draft.profilePhoto && (
              <button type="button" className="btn btn-quiet tiny" onClick={() => patch({ profilePhoto: undefined })}>Remove photo</button>
            )}
          </div>

          <div className="card" style={{ padding: '1rem 1.1rem' }}>
            <div className="wizard-head">
              <div>
                <p className="eyebrow">Step {step + 1} of {STEPS.length}</p>
                <h2 style={{ fontSize: '1.25rem', marginTop: '0.15rem' }}>{STEPS[step].title}</h2>
                <p className="tiny faint" style={{ margin: '0.2rem 0 0' }}>{STEPS[step].note}</p>
              </div>
              <div className="wizard-dots" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label="Setup progress">
                {STEPS.map((entry, index) => (
                  <button
                    key={entry.id}
                    type="button"
                    className="wizard-dot"
                    data-active={index === step}
                    data-done={index < step}
                    aria-label={`Go to ${entry.title}`}
                    onClick={() => setStep(index)}
                  />
                ))}
              </div>
            </div>

            <div className="form-grid" style={{ marginTop: '0.9rem' }}>
              {field === 'name' && (
                <>
                  <div>
                    <label className="field-label" htmlFor="profile-name">What should I call you?</label>
                    <input id="profile-name" className="input" value={draft.name} placeholder="Your name" onChange={(event) => patch({ name: event.target.value })} />
                  </div>
                  <div>
                    <span className="field-label">How do you want to dress?</span>
                    <div className="pill-group">
                      {STYLES.map((style) => (
                        <button key={style} type="button" className="chip" data-active={draft.style === style} aria-pressed={draft.style === style} onClick={() => patch({ style })}>{style}</button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {field === 'personality' && (
                <div>
                  <span className="field-label">Which words feel like you?</span>
                  <div className="pill-group">
                    {PERSONALITY.map((trait) => (
                      <button key={trait} type="button" className="chip" data-active={draft.personality.includes(trait)} aria-pressed={draft.personality.includes(trait)} onClick={() => toggleList('personality', trait)}>{trait}</button>
                    ))}
                  </div>
                  <p className="tiny faint" style={{ marginTop: '0.6rem' }}>Quiet leans neutral; bold leans colour and contrast.</p>
                </div>
              )}

              {field === 'skin' && (
                <>
                  <div>
                    <span className="field-label">Skin tone</span>
                    <div className="pill-group">
                      {SKIN_TONES.map((tone) => (
                        <button key={tone} type="button" className="chip" data-active={draft.skinTone === tone} aria-pressed={draft.skinTone === tone} onClick={() => patch({ skinTone: tone })}>{tone}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="field-label">Undertone</span>
                    <div className="pill-group">
                      {UNDERTONES.map((entry) => (
                        <button key={entry.id} type="button" className="chip" data-active={draft.undertone === entry.id} aria-pressed={draft.undertone === entry.id} onClick={() => patch({ undertone: entry.id })} title={entry.hint}>{entry.label}</button>
                      ))}
                    </div>
                    <p className="tiny faint" style={{ marginTop: '0.5rem' }}>A simple helper: look at the veins on your wrist in daylight — greenish reads warm, bluish reads cool. Any answer is a good answer.</p>
                  </div>
                </>
              )}

              {field === 'hair' && (
                <>
                  <div>
                    <span className="field-label">Hair colour</span>
                    <div className="pill-group">
                      {HAIR_COLOURS.map((colour) => (
                        <button key={colour} type="button" className="chip" data-active={draft.hairColour === colour} aria-pressed={draft.hairColour === colour} onClick={() => patch({ hairColour: colour })}>{colour}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="field-label">Hairstyle</span>
                    <div className="pill-group">
                      {HAIRSTYLES.map((style) => (
                        <button key={style} type="button" className="chip" data-active={draft.hairstyle === style} aria-pressed={draft.hairstyle === style} onClick={() => patch({ hairstyle: style })}>{style}</button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {field === 'body' && (
                <>
                  <div>
                    <span className="field-label">Body shape (optional)</span>
                    <div className="pill-group">
                      {BODY_SHAPES.map((shape) => (
                        <button key={shape} type="button" className="chip" data-active={draft.bodyShape === shape} aria-pressed={draft.bodyShape === shape} onClick={() => patch({ bodyShape: shape })}>{shape}</button>
                      ))}
                    </div>
                  </div>
                  <div className="form-grid two">
                    <div>
                      <label className="field-label" htmlFor="height">Height in cm (optional)</label>
                      <input id="height" className="input" inputMode="numeric" value={draft.heightCm ?? ''} onChange={(event) => patch({ heightCm: event.target.value ? Number(event.target.value) : null })} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="fit">Preferred fit</label>
                      <select id="fit" className="select" value={draft.fitPreference} onChange={(event) => patch({ fitPreference: event.target.value as Profile['fitPreference'] })}>
                        <option value="relaxed">Relaxed</option><option value="regular">Regular</option><option value="fitted">Fitted</option><option value="oversized">Oversized</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {field === 'colours' && (
                <>
                  <div>
                    <span className="field-label">Colours you love</span>
                    <div className="pill-group" style={{ gap: '0.5rem' }}>
                      {COLOUR_OPTIONS.map((colour) => (
                        <button
                          key={colour.id}
                          type="button"
                          className="swatch"
                          style={{ background: colour.hex }}
                          data-active={draft.favouriteColours.includes(colour.id)}
                          aria-pressed={draft.favouriteColours.includes(colour.id)}
                          aria-label={colour.name}
                          title={colour.name}
                          onClick={() => toggleList('favouriteColours', colour.id)}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="field-label">Colours you avoid</span>
                    <div className="pill-group" style={{ gap: '0.5rem' }}>
                      {COLOUR_OPTIONS.map((colour) => (
                        <button
                          key={colour.id}
                          type="button"
                          className="swatch"
                          style={{ background: colour.hex }}
                          data-active={draft.avoidedColours.includes(colour.id)}
                          aria-pressed={draft.avoidedColours.includes(colour.id)}
                          aria-label={`Avoid ${colour.name}`}
                          title={`Avoid ${colour.name}`}
                          onClick={() => toggleList('avoidedColours', colour.id)}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="field-label">Favourite pieces you already own</span>
                    <div className="pill-group">
                      {items.slice(0, 14).map((item) => (
                        <button key={item.id} type="button" className="chip" data-active={draft.favouriteItems.includes(item.id)} aria-pressed={draft.favouriteItems.includes(item.id)} onClick={() => toggleList('favouriteItems', item.id)}>{item.name}</button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {field === 'lifestyle' && (
                <>
                  <div>
                    <span className="field-label">Where does your week go?</span>
                    <div className="pill-group">
                      {LIFESTYLE.map((entry) => (
                        <button key={entry} type="button" className="chip" data-active={draft.lifestyle.includes(entry)} aria-pressed={draft.lifestyle.includes(entry)} onClick={() => toggleList('lifestyle', entry)}>{entry}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="typical-week">A typical week, in your words</label>
                    <textarea id="typical-week" className="textarea" value={draft.typicalWeek} placeholder="Classes on three days, office twice, dinner out on Saturday…" onChange={(event) => patch({ typicalWeek: event.target.value })} />
                  </div>
                </>
              )}

              {field === 'comfort' && (
                <>
                  <div>
                    <span className="field-label">Comfort rules — always respected</span>
                    <div className="pill-group">
                      {COMFORT_RULES.map((rule) => (
                        <button key={rule.id} type="button" className="chip" data-active={draft.comfortRules.includes(rule.id)} aria-pressed={draft.comfortRules.includes(rule.id)} onClick={() => toggleList('comfortRules', rule.id)}>{rule.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="form-grid two">
                    <div>
                      <label className="field-label" htmlFor="traditional">Traditional wear</label>
                      <select id="traditional" className="select" value={draft.traditionalWear} onChange={(event) => patch({ traditionalWear: event.target.value })}>
                        <option>Frequently</option><option>Occasional kurta sets</option><option>Only for functions</option><option>Optional</option><option>Never</option>
                      </select>
                    </div>
                    <div>
                      <label className="field-label" htmlFor="climate">Climate</label>
                      <select id="climate" className="select" value={draft.climate} onChange={(event) => patch({ climate: event.target.value })}>
                        {CLIMATES.map((climate) => <option key={climate} value={climate}>{climate}</option>)}
                      </select>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="wizard-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>Back</button>
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => setStep((value) => Math.min(STEPS.length - 1, value + 1))}
              >
                Skip this
              </button>
              {step < STEPS.length - 1 ? (
                <button type="button" className="btn btn-primary" onClick={() => setStep((value) => value + 1)}>Continue</button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={() => void finish()} disabled={busy}>{busy ? 'Saving…' : 'Save my wardrobe'}</button>
              )}
            </div>
            {!onboarding && step === STEPS.length - 1 && (
              <button type="button" className="btn btn-ghost" style={{ marginTop: '0.5rem' }} onClick={() => void finish()} disabled={busy}>Save answers</button>
            )}
          </div>
        </section>
      )}

      {tab === 'settings' && (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          <section className="card" style={{ padding: '1rem 1.1rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Appearance</h2>
            <div className="pill-group" style={{ marginTop: '0.6rem' }}>
              <button type="button" className="chip" data-active={settings.theme === 'day'} aria-pressed={settings.theme === 'day'} onClick={() => void updateSettings({ theme: 'day' })}>Day — cream light</button>
              <button type="button" className="chip" data-active={settings.theme === 'night'} aria-pressed={settings.theme === 'night'} onClick={() => void updateSettings({ theme: 'night' })}>Night — low lamp</button>
            </div>
          </section>

          <section className="card" style={{ padding: '1rem 1.1rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Weather location</h2>
            <p className="tiny faint" style={{ margin: '0.25rem 0 0.6rem' }}>Open-Meteo needs no key and no account. Nothing leaves your device except the city name.</p>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <label className="sr-only" htmlFor="settings-city">City</label>
              <input id="settings-city" className="input" style={{ maxWidth: 220 }} value={draft.city} placeholder="City for weather" onChange={(event) => patch({ city: event.target.value })} />
              <button type="button" className="btn btn-ghost" onClick={() => void updateSettings({ city: draft.city })}>Save city</button>
            </div>
          </section>

          <section className="card" style={{ padding: '1rem 1.1rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>How the planner weighs things</h2>
            <p className="tiny faint" style={{ margin: '0.25rem 0 0.6rem' }}>It also adjusts itself quietly as you shuffle, like and dislike looks.</p>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {(['favourite', 'novelty', 'personality', 'comfort'] as const).map((key) => (
                <label key={key} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 44px', gap: '0.5rem', alignItems: 'center' }}>
                  <span className="small" style={{ textTransform: 'capitalize' }}>{key}</span>
                  <input
                    type="range"
                    min={0.2}
                    max={2.4}
                    step={0.1}
                    value={settings.weights[key]}
                    onChange={(event) => void updateSettings({ weights: { ...settings.weights, [key]: Number(event.target.value) } })}
                    aria-label={`${key} weight`}
                  />
                  <span className="tiny faint">{settings.weights[key].toFixed(1)}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="card" style={{ padding: '1rem 1.1rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Wardrobe data</h2>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => { void loadDemo(); setNotice('Demo wardrobe loaded.'); }}>Load demo wardrobe</button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={async () => {
                  if (!window.confirm('Delete every piece, plan and saved look on this device? Export a backup first if unsure.')) return;
                  await startFresh();
                  setNotice('Wardrobe cleared. Nothing left on this device.');
                }}
              >
                Start completely fresh
              </button>
            </div>
          </section>
        </div>
      )}

      {tab === 'backup' && (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          <section className="card" style={{ padding: '1.1rem' }}>
            <h2 style={{ fontSize: '1.2rem' }}>Your backup file</h2>
            <p className="small muted" style={{ margin: '0.35rem 0 0.8rem', maxWidth: 560 }}>
              One JSON file holds your profile, every piece, every planned day and every saved look. Keep it somewhere safe — it is the only copy that exists outside this browser.
            </p>
            <div className="filter-row">
              <button type="button" className="btn btn-primary" onClick={() => void exportNow()} disabled={busy}>
                <DownloadIcon width={17} height={17} /> Export backup
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => backupInput.current?.click()} disabled={busy}>
                <UploadIcon width={17} height={17} /> Import backup
              </button>
              <input
                ref={backupInput}
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void importNow(file);
                  event.target.value = '';
                }}
              />
            </div>
            <ul className="small muted" style={{ margin: '0.9rem 0 0', paddingLeft: '1.1rem', display: 'grid', gap: '0.3rem' }}>
              <li>{items.length} pieces · {profile ? 'profile saved' : 'no profile yet'}</li>
              <li>{useAlmirah.getState().days.length} planned days · {useAlmirah.getState().looks.length} saved looks</li>
              <li>Photos are stored inside the file, so it can be large. That is expected.</li>
            </ul>
          </section>

          <section className="card" style={{ padding: '1.1rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Storage honesty</h2>
            <p className="small muted" style={{ margin: '0.35rem 0 0' }}>
              Almirah keeps everything in this browser using IndexedDB. Clearing site data, using private windows or switching devices will hide it. There is no account and no server copy — that is the trade for privacy.
            </p>
          </section>
        </div>
      )}

      {onboarding && (
        <p className="tiny faint" style={{ marginTop: '1rem', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <CalendarIcon width={14} height={14} /> You can change all of this later under You.
        </p>
      )}
    </div>
  );
}
