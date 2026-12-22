'use client';

import { create } from 'zustand';
import { db } from './db';
import { createDemoItems, DEMO_PROFILE } from './demo';
import { defaultSettings, type AppSettings, type BackupFile, type ClothingItem, type DayPlan, type Profile, type SavedLook } from './types';

interface AlmirahState {
  hydrated: boolean;
  items: ClothingItem[];
  profile: Profile | null;
  days: DayPlan[];
  looks: SavedLook[];
  settings: AppSettings;
  initialize: () => Promise<void>;
  loadDemo: () => Promise<void>;
  startFresh: () => Promise<void>;
  saveProfile: (profile: Profile) => Promise<void>;
  saveItems: (items: ClothingItem[]) => Promise<void>;
  updateItem: (item: ClothingItem) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  saveDay: (day: DayPlan) => Promise<void>;
  saveDays: (days: DayPlan[]) => Promise<void>;
  saveLook: (look: SavedLook) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  importBackup: (backup: BackupFile) => Promise<void>;
}

export const useAlmirah = create<AlmirahState>((set, get) => ({
  hydrated: false,
  items: [],
  profile: null,
  days: [],
  looks: [],
  settings: defaultSettings(),

  initialize: async () => {
    try {
      const [items, profile, days, looks, settings] = await Promise.all([
        db.items.toArray(), db.profile.get('me'), db.days.toArray(), db.looks.toArray(), db.settings.get('settings'),
      ]);
      const currentSettings = settings ?? defaultSettings();
      if (!currentSettings.initialized && items.length === 0 && !profile) {
        const demoItems = createDemoItems();
        await db.transaction('rw', db.items, db.profile, db.settings, async () => {
          await db.items.bulkPut(demoItems);
          await db.profile.put(DEMO_PROFILE);
          await db.settings.put({ ...currentSettings, initialized: true });
        });
        set({ items: demoItems, profile: DEMO_PROFILE, days, looks, settings: { ...currentSettings, initialized: true }, hydrated: true });
        return;
      }
      set({ items, profile: profile ?? null, days, looks, settings: currentSettings, hydrated: true });
    } catch (error) {
      console.error('Could not open the local wardrobe', error);
      set({ hydrated: true });
    }
  },

  loadDemo: async () => {
    const demoItems = createDemoItems();
    const settings = { ...get().settings, initialized: true };
    await db.transaction('rw', db.items, db.profile, db.days, db.looks, db.settings, async () => {
      await db.items.clear(); await db.profile.clear(); await db.days.clear(); await db.looks.clear();
      await db.items.bulkPut(demoItems); await db.profile.put(DEMO_PROFILE); await db.settings.put(settings);
    });
    set({ items: demoItems, profile: DEMO_PROFILE, days: [], looks: [], settings, hydrated: true });
  },

  startFresh: async () => {
    const settings = { ...get().settings, initialized: true };
    await db.transaction('rw', db.items, db.profile, db.days, db.looks, db.settings, async () => {
      await db.items.clear(); await db.profile.clear(); await db.days.clear(); await db.looks.clear(); await db.settings.put(settings);
    });
    set({ items: [], profile: null, days: [], looks: [], settings, hydrated: true });
  },

  saveProfile: async (profile) => {
    await db.profile.put(profile);
    set({ profile });
  },

  saveItems: async (items) => {
    await db.items.bulkPut(items);
    set({ items: await db.items.toArray() });
  },

  updateItem: async (item) => {
    await db.items.put(item);
    set({ items: await db.items.toArray() });
  },

  deleteItem: async (id) => {
    await db.items.delete(id);
    set({ items: await db.items.toArray() });
  },

  saveDay: async (day) => {
    await db.days.put(day);
    set({ days: await db.days.toArray() });
  },

  saveDays: async (days) => {
    await db.days.bulkPut(days);
    set({ days: await db.days.toArray() });
  },

  saveLook: async (look) => {
    await db.looks.put(look);
    set({ looks: await db.looks.toArray() });
  },

  updateSettings: async (patch) => {
    const settings = { ...get().settings, ...patch };
    await db.settings.put(settings);
    set({ settings });
  },

  importBackup: async (backup) => {
    await db.transaction('rw', db.items, db.profile, db.days, db.looks, db.settings, async () => {
      await db.items.clear(); await db.profile.clear(); await db.days.clear(); await db.looks.clear();
      await db.items.bulkPut(backup.items);
      if (backup.profile) await db.profile.put(backup.profile);
      await db.days.bulkPut(backup.days); await db.looks.bulkPut(backup.looks); await db.settings.put(backup.settings);
    });
    set({ items: backup.items, profile: backup.profile, days: backup.days, looks: backup.looks, settings: backup.settings, hydrated: true });
  },
}));
