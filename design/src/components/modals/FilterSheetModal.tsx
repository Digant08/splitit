import type { ExpenseCategory, SplitMode } from '../../data/prototypeData';
import { AdaptiveSheetModal } from '../ui/AdaptiveSheetModal';

export interface ExpenseFilterState {
  category: ExpenseCategory | 'All';
  splitMode: SplitMode | 'All';
  sortBy: 'newest' | 'highest';
}

interface FilterSheetModalProps {
  open: boolean;
  onClose: () => void;
  value: ExpenseFilterState;
  onChange: (next: ExpenseFilterState) => void;
}

const CATEGORIES: Array<ExpenseCategory | 'All'> = [
  'All',
  'Food',
  'Stay',
  'Travel',
  'Mess',
  'Utilities',
  'Other',
];

const SPLITS: Array<SplitMode | 'All'> = ['All', 'Equal', 'Exact', 'Percent', 'Shares'];

export function FilterSheetModal({
  open,
  onClose,
  value,
  onChange,
}: FilterSheetModalProps) {
  return (
    <AdaptiveSheetModal
      open={open}
      onClose={onClose}
      title="Filter expenses"
      subtitle="Opens as bottom sheet on mobile and modal on desktop"
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Category
          </span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={value.category === cat}
                onClick={() => onChange({ ...value, category: cat })}
                className={`theme-focus min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  value.category === cat
                    ? 'border-[var(--border-strong)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-muted)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Split type
          </span>
          <div className="flex flex-wrap gap-2">
            {SPLITS.map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={value.splitMode === mode}
                onClick={() => onChange({ ...value, splitMode: mode })}
                className={`theme-focus min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  value.splitMode === mode
                    ? 'border-[var(--border-strong)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-muted)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Sort order
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={value.sortBy === 'newest'}
              onClick={() => onChange({ ...value, sortBy: 'newest' })}
              className={`theme-focus min-h-[44px] rounded-[var(--radius-control)] border px-3 text-xs font-semibold ${
                value.sortBy === 'newest'
                  ? 'border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
              }`}
            >
              Newest first (IST)
            </button>
            <button
              type="button"
              aria-pressed={value.sortBy === 'highest'}
              onClick={() => onChange({ ...value, sortBy: 'highest' })}
              className={`theme-focus min-h-[44px] rounded-[var(--radius-control)] border px-3 text-xs font-semibold ${
                value.sortBy === 'highest'
                  ? 'border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
              }`}
            >
              Highest amount (₹)
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() =>
              onChange({ category: 'All', splitMode: 'All', sortBy: 'newest' })
            }
            className="theme-focus min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            Reset all
          </button>
          <button
            type="button"
            onClick={onClose}
            className="theme-focus min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 py-2 text-sm font-bold text-[var(--accent-fg)]"
          >
            Apply filters
          </button>
        </div>
      </div>
    </AdaptiveSheetModal>
  );
}
