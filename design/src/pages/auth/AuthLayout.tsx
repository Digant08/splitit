import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Palette, ReceiptIndianRupee } from 'lucide-react';
import { ThemeSwitch } from '../../components/ThemeSwitch';
import { PageTransition } from '../../components/motion/MotionPrimitives';
import { useTheme } from '../../context/ThemeContext';

export function AuthLayout({ children }: { children: ReactNode }) {
  const { preference, setPreference } = useTheme();

  return (
    <div className="theme-canvas min-h-dvh w-full overflow-x-clip flex flex-col">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 sm:px-6 py-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
          <Link
            to="/welcome"
            className="theme-focus flex items-center gap-2.5 rounded-[var(--radius-control)]"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] text-[var(--accent-fg)]">
              <ReceiptIndianRupee className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-display text-lg font-bold leading-tight text-[var(--text-primary)]">
                SplitIt
              </span>
              <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                Rupees-first group ledger
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeSwitch value={preference} onChange={setPreference} compact />
            <Link
              to="/compare"
              aria-label="Phase 0A Design Comparison"
              title="Phase 0A Design Comparison"
              className="theme-focus inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-primary)]"
            >
              <Palette className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 px-3 sm:px-6 py-8 sm:py-12">
        <PageTransition className="mx-auto w-full max-w-5xl">{children}</PageTransition>
      </main>
    </div>
  );
}
