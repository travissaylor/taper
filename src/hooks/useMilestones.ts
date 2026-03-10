import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Milestone } from '@/lib/db';

/**
 * Reactive list of earned milestones, ordered by earnedAt ascending.
 * Returns undefined while the initial Dexie query is loading.
 */
export function useMilestones(): Milestone[] | undefined {
  return useLiveQuery(() => db.milestones.orderBy('earnedAt').toArray(), []);
}
