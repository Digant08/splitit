import {
  ArrowRight,
  Link2,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  DASHBOARD_GROUPS,
  DASHBOARD_SUMMARY,
  OUTSIDE_GROUP_FRIENDS,
  RECENT_ACTIVITY,
  type GroupKind,
  type ScreenId,
} from '../../data/mockData';
import { formatINR, formatISTDateTime } from '../../lib/format';
import { AvatarBadge, AvatarStack } from '../AvatarStack';

interface DashboardScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onAction: (message: string) => void;
  forceCompact?: boolean;
}

const KIND_BADGE_STYLES: Record<GroupKind, { bg: string; fg: string }> = {
  Trip: { bg: 'var(--sky-soft-bg)', fg: 'var(--sky-soft-fg)' },
  Room: { bg: 'var(--violet-soft-bg)', fg: 'var(--violet-soft-fg)' },
  Mess: { bg: 'var(--amber-soft-bg)', fg: 'var(--amber-soft-fg)' },
  Club: { bg: 'var(--positive-soft-bg)', fg: 'var(--positive-soft-fg)' },
};

export function DashboardScreen({
  onNavigate,
  onAction,
  forceCompact = false,
}: DashboardScreenProps) {
  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Overview · IST (Asia/Kolkata)
          </p>
          <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Namaste, Aarav
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)]">
          <Sparkles
            className="h-3.5 w-3.5 text-[var(--positive-fg)]"
            aria-hidden="true"
          />
          <span>4 active groups · Rupees (₹)</span>
        </span>
      </div>

      {/* Hero Balance Card */}
      <section aria-label="Overall balance summary" className="theme-hero p-5 sm:p-6">
        <div
          className={`flex flex-col gap-5 ${
            forceCompact ? '' : 'md:flex-row md:items-center md:justify-between'
          }`}
        >
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-hero-muted)]">
              Overall net balance
            </span>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-[var(--text-hero)]">
              {formatINR(DASHBOARD_SUMMARY.netBalancePaise, { showPlus: true })}
            </p>
            <p className="text-sm text-[var(--text-hero-muted)]">
              You are owed more than you owe across groups and 1:1 friends.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[290px]">
            <div
              style={{
                backgroundColor: 'var(--hero-subcard-bg)',
                borderColor: 'var(--hero-subcard-border)',
              }}
              className="rounded-[var(--radius-control)] border p-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-hero-muted)]">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Owed to you</span>
              </div>
              <p
                style={{ color: 'var(--hero-positive-fg)' }}
                className="mt-1 font-display text-lg font-bold tabular-nums"
              >
                {formatINR(DASHBOARD_SUMMARY.owedToUserPaise)}
              </p>
            </div>

            <div
              style={{
                backgroundColor: 'var(--hero-subcard-bg)',
                borderColor: 'var(--hero-subcard-border)',
              }}
              className="rounded-[var(--radius-control)] border p-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-hero-muted)]">
                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>You owe</span>
              </div>
              <p
                style={{ color: 'var(--hero-negative-fg)' }}
                className="mt-1 font-display text-lg font-bold tabular-nums"
              >
                {formatINR(DASHBOARD_SUMMARY.userOwesPaise)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onAction('Add expense flow opens in Phase 0B')}
            className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Expense</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settle')}
            style={{
              backgroundColor: 'var(--hero-subcard-bg)',
              borderColor: 'var(--hero-subcard-border)',
              color: 'var(--text-hero)',
            }}
            className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] border px-4 py-2 text-sm font-semibold transition-transform active:scale-95"
          >
            <span>Settle Up</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onAction('Copied group invite link')}
            style={{
              backgroundColor: 'var(--hero-subcard-bg)',
              borderColor: 'var(--hero-subcard-border)',
              color: 'var(--text-hero)',
            }}
            className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] border px-3.5 py-2 text-sm font-medium transition-transform active:scale-95"
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
            <span>Invite</span>
          </button>
        </div>
      </section>

      {/* Main Responsive Grid */}
      <div className={`grid grid-cols-1 gap-6 ${forceCompact ? '' : 'lg:grid-cols-12'}`}>
        {/* Groups Section */}
        <section
          aria-labelledby="groups-heading"
          className={forceCompact ? 'space-y-3' : 'lg:col-span-7 space-y-3'}
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="groups-heading"
              className="font-display text-lg font-bold text-[var(--text-primary)]"
            >
              Active groups
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('group')}
              className="theme-focus inline-flex min-h-[44px] items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <span>Open Goa Trip</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div
            className={`grid grid-cols-1 gap-3 ${forceCompact ? '' : 'sm:grid-cols-2'}`}
          >
            {DASHBOARD_GROUPS.map((group) => {
              const badge = KIND_BADGE_STYLES[group.kind];
              const isOwed = group.userNetPaise >= 0;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => onNavigate('group')}
                  className="theme-surface theme-surface-strong theme-focus flex w-full flex-col justify-between gap-4 p-4 text-left transition-transform active:scale-[0.99]"
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <span
                        style={{ backgroundColor: badge.bg, color: badge.fg }}
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      >
                        {group.kind}
                      </span>
                      <h3 className="truncate font-display text-base font-bold text-[var(--text-primary)]">
                        {group.name}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {group.memberCount} members · {group.lastUpdatedLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full items-end justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                    <AvatarStack initialsList={group.memberInitials} />
                    <div className="text-right">
                      <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                        {isOwed ? 'You are owed' : 'You owe'}
                      </span>
                      <span
                        className={`font-display text-base font-bold tabular-nums ${
                          isOwed
                            ? 'text-[var(--positive-fg)]'
                            : 'text-[var(--negative-fg)]'
                        }`}
                      >
                        {formatINR(Math.abs(group.userNetPaise))}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Rail: 1:1 Friends + Recent Activity */}
        <div className={forceCompact ? 'space-y-6' : 'lg:col-span-5 space-y-6'}>
          <section aria-labelledby="friends-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="friends-heading"
                className="font-display text-lg font-bold text-[var(--text-primary)]"
              >
                1:1 friends outside groups
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>2 balances</span>
              </span>
            </div>

            <div className="theme-surface divide-y divide-[var(--border-subtle)]">
              {OUTSIDE_GROUP_FRIENDS.map((friend) => {
                const isOwed = friend.netPaise >= 0;
                return (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge
                        initials={friend.initials}
                        name={friend.name}
                        hue={isOwed ? 'mint' : 'amber'}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {friend.name}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {friend.context}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                        {isOwed ? 'Owes you' : 'You owe'}
                      </span>
                      <span
                        className={`font-display text-sm font-bold tabular-nums ${
                          isOwed
                            ? 'text-[var(--positive-fg)]'
                            : 'text-[var(--negative-fg)]'
                        }`}
                      >
                        {formatINR(Math.abs(friend.netPaise))}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="activity-heading" className="space-y-3">
            <h2
              id="activity-heading"
              className="font-display text-lg font-bold text-[var(--text-primary)]"
            >
              Recent activity
            </h2>
            <div className="theme-surface divide-y divide-[var(--border-subtle)]">
              {RECENT_ACTIVITY.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="text-xs leading-snug text-[var(--text-muted)]">
                      {item.subtitle}
                    </p>
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      {formatISTDateTime(item.utcIso)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 font-display text-xs font-bold tabular-nums ${
                      item.tone === 'owed'
                        ? 'bg-[var(--positive-soft-bg)] text-[var(--positive-soft-fg)]'
                        : item.tone === 'owe'
                          ? 'bg-[var(--negative-soft-bg)] text-[var(--negative-soft-fg)]'
                          : 'bg-[var(--sky-soft-bg)] text-[var(--sky-soft-fg)]'
                    }`}
                  >
                    {item.tone === 'settled'
                      ? formatINR(item.amountPaise)
                      : formatINR(item.amountPaise, { showPlus: true })}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
