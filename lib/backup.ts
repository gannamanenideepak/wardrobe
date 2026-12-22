import { db } from './db';
import type { BackupFile } from './types';

export async function buildBackup(): Promise<BackupFile> {
  const [items, profile, days, looks, settings] = await Promise.all([
    db.items.toArray(), db.profile.get('me'), db.days.toArray(), db.looks.toArray(), db.settings.get('settings'),
  ]);
  return {
    app: 'almirah',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: profile ?? null,
    items,
    days,
    looks,
    settings: settings ?? (await import('./types')).defaultSettings(),
  };
}

export function downloadBackup(backup: BackupFile) {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `almirah-backup-${backup.exportedAt.slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function parseBackup(text: string): BackupFile {
  const data = JSON.parse(text) as Partial<BackupFile>;
  if (data.app !== 'almirah') throw new Error('That file is not an Almirah backup.');
  if (!Array.isArray(data.items)) throw new Error('This backup has no wardrobe items.');
  return {
    app: 'almirah',
    version: 1,
    exportedAt: data.exportedAt ?? new Date().toISOString(),
    profile: data.profile ?? null,
    items: data.items,
    days: data.days ?? [],
    looks: data.looks ?? [],
    settings: data.settings ?? { id: 'settings', theme: 'day', initialized: true, city: '', weights: { colour: 1.5, formality: 1.4, pattern: 0.9, undertone: 0.4, personality: 0.7, fit: 0.6, favourite: 0.8, novelty: 0.9, comfort: 1.2 } },
  };
}
