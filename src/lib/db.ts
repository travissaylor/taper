import Dexie, { type EntityTable } from 'dexie';

export interface Dose {
  id: number;
  amount: number;
  unit: 'grams' | 'capsules';
  gramsEquivalent: number;
  timestamp: string; // ISO 8601 — timezone safe
  mood?: 'rough' | 'okay' | 'good';
}

export interface Craving {
  id: number;
  intensity?: 1 | 2 | 3 | 4 | 5;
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

export { db };
