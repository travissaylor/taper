import Dexie, { type EntityTable } from 'dexie';

export interface Dose {
  id: number;
  amount: number;
  unit: 'grams' | 'capsules';
  gramsEquivalent: number;
  timestamp: string; // ISO 8601 — timezone safe
  mood?: number; // float 0–10; old string values coexist (check typeof mood === 'number')
}

export interface Craving {
  id: number;
  intensity?: number; // float 0–10; old 1–5 integer values coexist
  timestamp: string; // ISO 8601
}

export interface Setting {
  key: string;
  value: unknown;
}

const db = new Dexie('TaperDB') as Dexie & {
  doses: EntityTable<Dose, 'id'>;
  cravings: EntityTable<Craving, 'id'>;
  settings: EntityTable<Setting, 'key'>;
};

db.version(1).stores({
  // ++ = auto-increment primary key
  // timestamp is indexed for date-range queries
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  // key-value store; key is the primary key (no autoincrement)
  settings: 'key',
});

// version 2 adds milestones table; all v1 stores unchanged
db.version(2).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
  milestones: 'id, earnedAt', // id is the primary key; earnedAt indexed for orderBy
});

// version 3 drops the milestones table (feature removed in v1.1)
db.version(3).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
  milestones: null,
});

// version 4: mood (Dose) changed to number, intensity (Craving) changed to number
// No index changes needed; old string mood values coexist (handled at read-time)
db.version(4).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
});

export { db };
