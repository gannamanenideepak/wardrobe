import Dexie, { type Table } from 'dexie';
import type { AppSettings, ClothingItem, DayPlan, Profile, SavedLook } from './types';

export class AlmirahDatabase extends Dexie {
  items!: Table<ClothingItem, string>;
  profile!: Table<Profile, string>;
  days!: Table<DayPlan, string>;
  settings!: Table<AppSettings, string>;
  looks!: Table<SavedLook, string>;

  constructor() {
    super('almirah-wardrobe');
    this.version(1).stores({
      items: 'id, category, status, colour',
      profile: 'id',
      days: 'id, date',
      settings: 'id',
      looks: 'id, createdAt',
    });
  }
}

export const db = new AlmirahDatabase();
