'use client';

/**
 * Animated SVG checkmark that draws itself on mount.
 * Used in success states (dose logged, craving resisted).
 */
export function AnimatedCheckmark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.2"
      />
      <path
        d="M7 12.5l3 3 7-7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: 24,
          strokeDashoffset: 24,
          animation: 'check-draw 0.4s cubic-bezier(0.65, 0, 0.35, 1) 0.15s forwards',
        }}
      />
    </svg>
  );
}
