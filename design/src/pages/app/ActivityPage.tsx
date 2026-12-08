import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import {
  PageTransition,
  StaggerItem,
  StaggerList,
} from '../../components/motion/MotionPrimitives';
import { PrototypeShell } from '../../components/ui/PrototypeShell';
import { ScreenStateGate } from '../../components/ui/ScreenStateGate';
import { usePrototype } from '../../context/PrototypeContext';
import { formatINR, formatISTDateTime } from '../../lib/format';

export function ActivityPage() {
  const { activity, markAllNotificationsRead, unreadNotificationCount } = usePrototype();
  const [filterUnread, setFilterUnread] = useState(false);

  const visible = filterUnread ? activity.filter((a) => a.unread) : activity;

  return (
    <PrototypeShell>
      <PageTransition className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Activity &amp; Notifications
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Real-time ledger log of expenses, comments, and settlements.
            </p>
          </div>
          {unreadNotificationCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)]"
            >
              <CheckCheck
                className="h-4 w-4 text-[var(--positive-fg)]"
                aria-hidden="true"
              />
              <span>Mark all read ({unreadNotificationCount})</span>
            </button>
          )}
        </div>

        <ScreenStateGate
          emptyTitle="All caught up"
          emptyBody="New expenses, comments, and settle-ups from your groups will show up here."
        >
          <div className="flex gap-2">
            <button
              type="button"
              aria-pressed={!filterUnread}
              onClick={() => setFilterUnread(false)}
              className={`theme-focus min-h-[40px] rounded-full border px-4 text-xs font-semibold ${
                !filterUnread
                  ? 'border-[var(--border-strong)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
              }`}
            >
              All ({activity.length})
            </button>
            <button
              type="button"
              aria-pressed={filterUnread}
              onClick={() => setFilterUnread(true)}
              className={`theme-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold ${
                filterUnread
                  ? 'border-[var(--border-strong)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
              }`}
            >
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unread ({unreadNotificationCount})</span>
            </button>
          </div>

          {visible.length === 0 ? (
            <div className="theme-surface p-8 text-center text-sm text-[var(--text-muted)]">
              No unread notifications right now.
            </div>
          ) : (
            <StaggerList className="theme-surface divide-y divide-[var(--border-subtle)]">
              {visible.map((item) => (
                <StaggerItem key={item.id}>
                  <Link
                    to={item.targetPath}
                    className="theme-focus flex items-start justify-between gap-3 p-4 hover:bg-[var(--bg-raised)]"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        {item.unread && (
                          <span
                            aria-label="Unread"
                            className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-bg)]"
                          />
                        )}
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </p>
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">{item.subtitle}</p>
                      <p className="text-[11px] font-medium text-[var(--text-muted)]">
                        {formatISTDateTime(item.utcIso, true)}
                      </p>
                    </div>
                    {item.amountPaise !== undefined && (
                      <span className="shrink-0 rounded-full bg-[var(--bg-raised)] px-2.5 py-1 font-display text-xs font-bold tabular-nums text-[var(--text-primary)]">
                        {formatINR(item.amountPaise)}
                      </span>
                    )}
                  </Link>
                </StaggerItem>
              ))}
            </StaggerList>
          )}
        </ScreenStateGate>
      </PageTransition>
    </PrototypeShell>
  );
}
