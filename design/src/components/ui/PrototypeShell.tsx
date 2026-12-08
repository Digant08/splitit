import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  Bell,
  Home,
  Palette,
  Plus,
  ReceiptIndianRupee,
  Settings,
  UserPlus,
  Users,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { useTheme } from '../../context/ThemeContext';
import type { ScreenPreviewState } from '../../data/prototypeData';
import { AvatarBadge } from '../AvatarStack';
import { ThemeSwitch } from '../ThemeSwitch';
import { FloatingAddButton } from '../motion/MotionPrimitives';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', shortLabel: 'Home', Icon: Home },
  { to: '/groups', label: 'Groups', shortLabel: 'Groups', Icon: Users },
  { to: '/friends', label: 'Friends', shortLabel: 'Friends', Icon: UserPlus },
  { to: '/activity', label: 'Activity', shortLabel: 'Activity', Icon: Activity },
  { to: '/settings', label: 'Profile & Settings', shortLabel: 'Profile', Icon: Settings },
];

const PREVIEW_STATES: Array<{ id: ScreenPreviewState; label: string }> = [
  { id: 'live', label: 'Live' },
  { id: 'loading', label: 'Loading' },
  { id: 'empty', label: 'Empty' },
  { id: 'error', label: 'Error' },
];

export function PrototypeShell({ children }: { children: ReactNode }) {
  const { user, previewState, setPreviewState, openAddExpense, unreadNotificationCount } =
    usePrototype();
  const { preference, setPreference } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="theme-canvas min-h-dvh w-full overflow-x-clip transition-colors duration-200">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 px-1">
              <NavLink
                to="/dashboard"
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
                    Midnight &amp; Mint
                  </span>
                </div>
              </NavLink>
            </div>

            <button
              type="button"
              onClick={() => openAddExpense({})}
              className="theme-focus flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-95"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Expense</span>
            </button>

            <nav aria-label="Main navigation" className="space-y-1">
              {NAV_ITEMS.map(({ to, label, Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `theme-focus flex min-h-[44px] items-center justify-between gap-2 rounded-[var(--radius-control)] px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border border-[var(--border-strong)] bg-[var(--bg-raised)] font-semibold text-[var(--text-primary)]'
                        : 'border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  {to === '/activity' && unreadNotificationCount > 0 && (
                    <span className="rounded-full bg-[var(--accent-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-fg)]">
                      {unreadNotificationCount}
                    </span>
                  )}
                </NavLink>
              ))}

              <NavLink
                to="/settle"
                className={({ isActive }) =>
                  `theme-focus flex min-h-[44px] items-center gap-3 rounded-[var(--radius-control)] px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border border-[var(--border-strong)] bg-[var(--bg-raised)] font-semibold text-[var(--text-primary)]'
                      : 'border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Settle Up</span>
              </NavLink>
            </nav>
          </div>

          <div className="space-y-4 pt-5 border-t border-[var(--border-subtle)]">
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Preview State
              </span>
              <div
                role="group"
                aria-label="Screen state preview"
                className="grid grid-cols-4 gap-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-1"
              >
                {PREVIEW_STATES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={previewState === st.id}
                    onClick={() => setPreviewState(st.id)}
                    className={`min-h-[44px] rounded-lg px-1 text-[11px] font-semibold transition-colors ${
                      previewState === st.id
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Appearance
              </span>
              <ThemeSwitch value={preference} onChange={setPreference} />
            </div>

            <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <AvatarBadge
                  initials={user.initials}
                  name={user.name}
                  hue={user.hue}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {user.upiId}
                  </p>
                </div>
              </div>
              <NavLink
                to="/compare"
                title="Phase 0A Design Comparison"
                aria-label="Open Phase 0A comparison"
                className="theme-focus inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              >
                <Palette className="h-4 w-4" aria-hidden="true" />
              </NavLink>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile / Tablet Sticky Header */}
          <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 sm:px-5 py-2.5 backdrop-blur-sm lg:hidden">
            <div className="flex items-center justify-between gap-2">
              <NavLink
                to="/dashboard"
                className="theme-focus flex items-center gap-2 min-w-0 rounded-[var(--radius-control)]"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] text-[var(--accent-fg)]">
                  <ReceiptIndianRupee className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate font-display text-base font-bold text-[var(--text-primary)]">
                  SplitIt
                </span>
              </NavLink>

              <div className="flex items-center gap-1.5 shrink-0">
                <ThemeSwitch value={preference} onChange={setPreference} compact />
                <button
                  type="button"
                  aria-label={`Notifications (${unreadNotificationCount} unread)`}
                  onClick={() => navigate('/activity')}
                  className="theme-focus relative inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-primary)]"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {unreadNotificationCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[var(--accent-bg)]"
                    />
                  )}
                </button>
              </div>
            </div>

            {/* Compact state preview strip on mobile/tablet */}
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                State:
              </span>
              <div
                role="group"
                aria-label="Mobile screen state preview"
                className="grid flex-1 grid-cols-4 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-0.5"
              >
                {PREVIEW_STATES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={previewState === st.id}
                    onClick={() => setPreviewState(st.id)}
                    className={`min-h-[44px] rounded-lg px-1 text-[11px] font-semibold transition-colors ${
                      previewState === st.id
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 px-3 sm:px-5 lg:px-8 py-5 lg:py-7 pb-28 lg:pb-10">
            <div className="mx-auto w-full max-w-[1040px]">{children}</div>
          </main>

          {/* Gentle Pop-In Floating Add Button (Mobile) */}
          <FloatingAddButton onClick={() => openAddExpense({})} />

          {/* Fixed Bottom Navigation (Mobile / Tablet < 1024px) */}
          <nav
            aria-label="Mobile bottom navigation"
            className="fixed bottom-0 inset-x-0 z-20 grid grid-cols-5 gap-0.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-1.5 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden"
          >
            {NAV_ITEMS.map(({ to, shortLabel, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `theme-focus flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] px-1 py-1 text-[10px] sm:text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full">{shortLabel}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
