import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { SkeletonBlock } from '../motion/MotionPrimitives';

interface ScreenStateGateProps {
  emptyTitle: string;
  emptyBody: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  errorTitle?: string;
  children: ReactNode;
}

export function ScreenStateGate({
  emptyTitle,
  emptyBody,
  emptyActionLabel,
  onEmptyAction,
  errorTitle = 'Could not load this view',
  children,
}: ScreenStateGateProps) {
  const { previewState, setPreviewState } = usePrototype();

  if (previewState === 'loading') {
    return (
      <div aria-busy="true" aria-label="Loading screen content" className="space-y-4">
        <div className="theme-surface p-5 space-y-3">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-9 w-48" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <SkeletonBlock className="h-16 w-full" />
            <SkeletonBlock className="h-16 w-full" />
          </div>
        </div>
        <div className="space-y-3">
          <SkeletonBlock className="h-20 w-full" />
          <SkeletonBlock className="h-20 w-full" />
          <SkeletonBlock className="h-20 w-full" />
        </div>
      </div>
    );
  }

  if (previewState === 'empty') {
    return (
      <section className="theme-surface p-8 text-center space-y-3">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-raised)] text-[var(--text-muted)]">
          <Inbox className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {emptyTitle}
        </h2>
        <p className="mx-auto max-w-md text-sm text-[var(--text-muted)]">{emptyBody}</p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          {emptyActionLabel && onEmptyAction && (
            <button
              type="button"
              onClick={onEmptyAction}
              className="theme-focus min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2 text-sm font-bold text-[var(--accent-fg)]"
            >
              {emptyActionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPreviewState('live')}
            className="theme-focus min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)]"
          >
            Back to live data
          </button>
        </div>
      </section>
    );
  }

  if (previewState === 'error') {
    return (
      <section
        role="alert"
        className="theme-surface border-[var(--negative-fg)] p-8 text-center space-y-3"
      >
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--negative-soft-bg)] text-[var(--negative-soft-fg)]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {errorTitle}
        </h2>
        <p className="mx-auto max-w-md text-sm text-[var(--text-muted)]">
          Simulated network timeout while syncing with the SplitIt API. Your local form
          state is safe.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setPreviewState('live')}
            className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2 text-sm font-bold text-[var(--accent-fg)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
