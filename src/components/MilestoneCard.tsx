import type { Milestone } from '@/lib/db';

interface MilestoneCardProps {
  milestone: Milestone;
  index?: number;
}

function formatEarnedDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function MilestoneCard({ milestone, index = 0 }: MilestoneCardProps) {
  const staggerClass = index < 5 ? `stagger-${index + 1}` : '';

  return (
    <div className={`bg-white rounded-xl p-4 border border-amber-100 border-l-4 border-l-amber-400 bg-amber-50/20 flex items-start gap-3 animate-fade-up ${staggerClass}`}>
      <span className="text-amber-500 text-xl leading-none mt-0.5" aria-hidden="true">
        ✓
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-semibold text-gray-800 text-sm">{milestone.label}</span>
          <span className="text-xs text-stone-500 shrink-0">{formatEarnedDate(milestone.earnedAt)}</span>
        </div>
        <p className="text-sm text-gray-500 mt-0.5">{milestone.description}</p>
      </div>
    </div>
  );
}
