import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../data/mockData';

interface ThemeSwitchProps {
  value: ThemePreference;
  onChange: (next: ThemePreference) => void;
  compact?: boolean;
}

const OPTIONS: Array<{
  id: ThemePreference;
  label: string;
  Icon: typeof Monitor;
}> = [
  { id: 'system', label: 'System', Icon: Monitor },
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
];

export function ThemeSwitch({ value, onChange, compact = false }: ThemeSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Theme preference"
      className="inline-flex items-center gap-0.5 p-0.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)]"
    >
      {OPTIONS.map(({ id, label, Icon }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            aria-label={`Switch theme to ${label}`}
            onClick={() => onChange(id)}
            className={`theme-focus inline-flex items-center justify-center gap-1.5 rounded-[calc(var(--radius-control)-4px)] font-medium transition-transform active:scale-95 ${
              compact
                ? 'min-h-[44px] min-w-[40px] px-2 text-xs'
                : 'min-h-[40px] px-2.5 text-xs'
            } ${
              active
                ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className={compact ? 'sr-only md:not-sr-only' : ''}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
