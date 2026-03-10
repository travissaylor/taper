'use client';

import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { OnboardingFlow } from './OnboardingFlow';

interface OnboardingGateProps {
  children: React.ReactNode;
}

export function OnboardingGate({ children }: OnboardingGateProps) {
  const onboardingPhase = usePreferences((s) => s.onboardingPhase);
  const hasMounted = useHasMounted();

  // SSR safety: render children unconditionally until mounted to avoid hydration mismatch
  if (!hasMounted) {
    return <>{children}</>;
  }

  if (onboardingPhase === 'complete' || onboardingPhase === 'baseline') {
    return <>{children}</>;
  }

  // Render overlay with onboarding flow on top of children
  return (
    <>
      {children}
      <div className="fixed inset-0 z-50 bg-green-50 overflow-y-auto">
        <OnboardingFlow currentPhase={onboardingPhase} />
      </div>
    </>
  );
}
