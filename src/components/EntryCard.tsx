'use client';

import { type Dose, type Craving } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { EntryEditForm } from './EntryEditForm';
import {
  renderMoodBadge,
  renderIntensityBadge,
  formatTimeOfDay,
  formatDoseForDisplay,
} from '@/lib/entryUtils';

interface EntryCardProps {
  entry: Dose | Craving;
  kind: 'dose' | 'craving';
  isExpanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
}

export function EntryCard({ entry, kind, isExpanded, onExpand, onCollapse }: EntryCardProps) {
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const hasMounted = useHasMounted();

  const displayUnit = hasMounted ? unit : 'grams';

  const isDose = kind === 'dose';
  const dose = isDose ? (entry as Dose) : null;
  const craving = !isDose ? (entry as Craving) : null;

  return (
    <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
      <button
        className="w-full text-left px-4 py-3 flex items-center gap-3 active:bg-gray-50 transition-colors"
        onClick={() => (isExpanded ? onCollapse() : onExpand())}
        aria-label={`edit ${kind} entry`}
      >
        {/* Prefix symbol */}
        <span className={`text-lg leading-none ${isDose ? 'text-teal-500' : 'text-stone-400'}`}>
          {isDose ? '●' : '○'}
        </span>

        <div className="flex-1 min-w-0">
          {isDose && dose ? (
            <div>
              <span className="font-medium text-sm text-stone-900">
                {formatDoseForDisplay(dose, displayUnit, capsuleWeight)}
              </span>
              {renderMoodBadge(dose.mood)}
            </div>
          ) : (
            <div>
              <span className="font-medium text-sm text-stone-600">Craving resisted</span>
              {craving && renderIntensityBadge(craving.intensity)}
            </div>
          )}
          <p className="text-xs text-stone-500 mt-0.5">{formatTimeOfDay(entry.timestamp)}</p>
        </div>

        <span className="text-gray-300 text-sm">{isExpanded ? '▲' : '▼'}</span>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4">
          <EntryEditForm entry={entry} type={kind} onClose={onCollapse} />
        </div>
      )}
    </div>
  );
}
