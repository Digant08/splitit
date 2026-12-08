import type { ReactNode } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Home,
  Plus,
  ReceiptIndianRupee,
  Users,
} from 'lucide-react';
import {
  CURRENT_USER,
  type DesignDirection,
  type ResolvedTheme,
  type ScreenId,
  type ThemePreference,
} from '../data/mockData';
import { AvatarBadge } from './AvatarStack';
import { ThemeSwitch } from './ThemeSwitch';

interface AppShellProps {
  direction: DesignDirection;
  resolvedTheme: ResolvedTheme;
  themePreference: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  activeScreen: ScreenId;
  onScreenChange: (next: ScreenId) => void;
  /** Used in 3-up desktop matrix view to lock mobile/compact framing */
  forceCompact?: boolean;
  onQuickAction?: (message: string) => void;
  children: ReactNode;
}

const DIRECTION_TAGLINE: Record<DesignDirection, string> = {
  a: 'Midnight & Mint',
  b: 'Warm Paper Ledger',
  c: 'Campus Khata',
};

const NAV_ITEMS: Array<{
  id: ScreenId;
  label: string;
  shortLabel: string;
  Icon: typeof Home;
}> = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', Icon: Home },
  { id: 'group', label: 'Group Detail', shortLabel: 'Groups', Icon: Users },
  { id: 'settle', label: 'Settle Up', shortLabel: 'Settle', Icon: ArrowLeftRight },
];

export function AppShell({
  direction,
  resolvedTheme,
  themePreference,
  onThemeChange,
  activeScreen,
  onScreenChange,
  forceCompact = false,
  onQuickAction,
  children,
}: AppShellProps) {
  const showDesktopSidebar = !forceCompact;

  return (
    <div
      data-direction={direction}
      data-theme={resolvedTheme}
      className="theme-canvas min-h-dvh w-full overflow-x-clip transition-colors duration-200"
    >
      <div
        className={`mx-auto flex min-h-dvh w-full ${
          showDesktopSidebar ? 'max-w-[1440px] lg:flex-row flex-col' : 'flex-col'
        }`}
      >
        {/* Desktop Sidebar */}
        {showDesktopSidebar && (
          <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] text-[var(--accent-fg)] shadow-xs">
                    <ReceiptIndianRupee className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                      SplitIt
                    </span>
                    <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                      {DIRECTION_TAGLINE[direction]}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onQuickAction?.('Add expense drawer opens in Phase 0B prototype')
                }
                className="theme-focus flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-transform active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Expense</span>
              </button>

              <nav aria-label="Primary app navigation" className="space-y-1.5">
                {NAV_ITEMS.map(({ id, label, Icon }) => {
                  const active = activeScreen === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => onScreenChange(id)}
                      className={`theme-focus flex min-h-[44px] w-full items-center gap-3 rounded-[var(--radius-control)] px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[var(--bg-raised)] text-[var(--text-primary)] border border-[var(--border-strong)] font-semibold'
                          : 'text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-4 pt-6 border-t border-[var(--border-subtle)]">
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[var(--text-muted)]">
                  Appearance
                </span>
                <ThemeSwitch value={themePreference} onChange={onThemeChange} />
              </div>

              <div className="flex items-center gap-3 rounded-[var(--radius-control)] bg-[var(--bg-raised)] p-2.5 border border-[var(--border-subtle)]">
                <AvatarBadge
                  initials={CURRENT_USER.initials}
                  name={CURRENT_USER.name}
                  hue={CURRENT_USER.avatarHue}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {CURRENT_USER.name}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {CURRENT_USER.upiId}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile / Tablet Top Header */}
          <header
            className={`sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-3 backdrop-blur-sm ${
              showDesktopSidebar ? 'lg:hidden' : ''
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] text-[var(--accent-fg)]">
                <ReceiptIndianRupee className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block truncate font-display text-base font-bold leading-tight text-[var(--text-primary)]">
                  SplitIt
                </span>
                <span className="block truncate text-[11px] font-medium text-[var(--text-muted)]">
                  {DIRECTION_TAGLINE[direction]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <ThemeSwitch value={themePreference} onChange={onThemeChange} compact />
              <button
                type="button"
                aria-label="Notifications"
                onClick={() =>
                  onQuickAction?.('2 unread notifications (Goa villa & UPI settle)')
                }
                className="theme-focus inline-flex h-[40px] w-[40px] items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-primary)]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Screen Content */}
          <main
            className={`flex-1 px-4 py-5 ${
              showDesktopSidebar ? 'lg:px-8 lg:py-7 pb-24 lg:pb-8' : 'pb-24'
            }`}
          >
            <div className="mx-auto w-full max-w-[1040px]">{children}</div>
          </main>

          {/* Mobile Bottom Navigation */}
          <nav
            aria-label="Mobile bottom navigation"
            className={`${
              showDesktopSidebar
                ? 'fixed bottom-0 inset-x-0 lg:hidden'
                : 'sticky bottom-0'
            } z-20 grid grid-cols-4 gap-1 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-sm`}
          >
            {NAV_ITEMS.map(({ id, shortLabel, Icon }) => {
              const active = activeScreen === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onScreenChange(id)}
                  className={`theme-focus flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{shortLabel}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() =>
                onQuickAction?.('Add expense drawer opens in Phase 0B prototype')
              }
              className="theme-focus flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-2 py-1 text-[11px] font-bold text-[var(--accent-fg)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
