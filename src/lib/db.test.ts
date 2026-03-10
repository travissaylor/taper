import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';

beforeEach(async () => {
  await Promise.all([
    db.doses.clear(),
    db.cravings.clear(),
    db.settings.clear(),
    db.milestones.clear(),
  ]);
});

describe('db.doses', () => {
  it('adds and retrieves a dose with correct fields', async () => {
    const timestamp = new Date().toISOString();
    await db.doses.add({
      amount: 3,
      unit: 'grams',
      gramsEquivalent: 3,
      timestamp,
    });

    const doses = await db.doses.toArray();
    expect(doses).toHaveLength(1);
    expect(doses[0].amount).toBe(3);
    expect(doses[0].unit).toBe('grams');
    expect(doses[0].gramsEquivalent).toBe(3);
    expect(doses[0].timestamp).toBe(timestamp);
    expect(typeof doses[0].id).toBe('number');
  });

  it('stores and retrieves mood field when provided', async () => {
    const timestamp = new Date().toISOString();
    await db.doses.add({
      amount: 2,
      unit: 'capsules',
      gramsEquivalent: 1,
      timestamp,
      mood: 'okay',
    });

    const doses = await db.doses.toArray();
    expect(doses[0].mood).toBe('okay');
  });

  it('queries doses by timestamp with aboveOrEqual', async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(12, 0, 0, 0);

    const todayMorning = new Date();
    todayMorning.setHours(8, 0, 0, 0);

    const todayEvening = new Date();
    todayEvening.setHours(18, 0, 0, 0);

    await db.doses.bulkAdd([
      { amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: yesterday.toISOString() },
      { amount: 2, unit: 'grams', gramsEquivalent: 2, timestamp: todayMorning.toISOString() },
      { amount: 1, unit: 'grams', gramsEquivalent: 1, timestamp: todayEvening.toISOString() },
    ]);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayIso = startOfToday.toISOString();

    const todayDoses = await db.doses
      .where('timestamp')
      .aboveOrEqual(todayIso)
      .toArray();

    expect(todayDoses).toHaveLength(2);
  });
});

describe('db.cravings', () => {
  it('adds and retrieves a craving with correct fields', async () => {
    const timestamp = new Date().toISOString();
    await db.cravings.add({
      intensity: 3,
      timestamp,
    });

    const cravings = await db.cravings.toArray();
    expect(cravings).toHaveLength(1);
    expect(cravings[0].intensity).toBe(3);
    expect(cravings[0].timestamp).toBe(timestamp);
    expect(typeof cravings[0].id).toBe('number');
  });

  it('adds a craving without intensity', async () => {
    const timestamp = new Date().toISOString();
    await db.cravings.add({ timestamp });

    const cravings = await db.cravings.toArray();
    expect(cravings[0].intensity).toBeUndefined();
  });
});

describe('db.settings', () => {
  it('puts and gets a setting by key', async () => {
    await db.settings.put({ key: 'test-key', value: { foo: 'bar' } });

    const setting = await db.settings.get('test-key');
    expect(setting).toBeDefined();
    expect(setting!.value).toEqual({ foo: 'bar' });
  });

  it('overwrites an existing setting on put', async () => {
    await db.settings.put({ key: 'test-key', value: 'first' });
    await db.settings.put({ key: 'test-key', value: 'second' });

    const setting = await db.settings.get('test-key');
    expect(setting!.value).toBe('second');
  });
});

describe('db.milestones', () => {
  it('puts and retrieves a milestone by id', async () => {
    const now = new Date().toISOString();
    await db.milestones.put({
      id: 'first_dose_logged',
      earnedAt: now,
      label: 'First dose logged',
      description: 'You started tracking — the most important step.',
    });

    const milestone = await db.milestones.get('first_dose_logged');
    expect(milestone).toBeDefined();
    expect(milestone!.id).toBe('first_dose_logged');
    expect(milestone!.earnedAt).toBe(now);
    expect(milestone!.label).toBe('First dose logged');
    expect(milestone!.description).toBe('You started tracking — the most important step.');
  });

  it('put is idempotent — same id written twice produces one row', async () => {
    const now = new Date().toISOString();
    await db.milestones.put({
      id: 'first_dose_logged',
      earnedAt: now,
      label: 'First dose logged',
      description: 'First.',
    });
    await db.milestones.put({
      id: 'first_dose_logged',
      earnedAt: now,
      label: 'First dose logged',
      description: 'Second.',
    });

    const all = await db.milestones.toArray();
    expect(all).toHaveLength(1);
    expect(all[0].description).toBe('Second.');
  });

  it('toArray returns all milestones', async () => {
    const now = new Date().toISOString();
    await db.milestones.put({
      id: 'first_dose_logged',
      earnedAt: now,
      label: 'First dose logged',
      description: 'A',
    });
    await db.milestones.put({
      id: 'first_craving_logged',
      earnedAt: now,
      label: 'First craving resisted',
      description: 'B',
    });

    const all = await db.milestones.toArray();
    expect(all).toHaveLength(2);
  });

  it('v1 stores (doses, cravings, settings) still work after v2 migration', async () => {
    const timestamp = new Date().toISOString();
    await db.doses.add({ amount: 1, unit: 'grams', gramsEquivalent: 1, timestamp });
    await db.cravings.add({ timestamp });
    await db.settings.put({ key: 'test', value: 'val' });

    expect(await db.doses.count()).toBe(1);
    expect(await db.cravings.count()).toBe(1);
    expect(await db.settings.count()).toBe(1);
  });
});
