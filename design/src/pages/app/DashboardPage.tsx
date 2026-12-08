import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AvatarBadge, AvatarStack } from '../../components/AvatarStack';
import {
  CountUpINR,
  PageTransition,
  StaggerItem,
  StaggerList,
} from '../../components/motion/MotionPrimitives';
import { PrototypeShell } from '../../components/ui/PrototypeShell';
import { ScreenStateGate } from '../../components/ui/ScreenStateGate';
import { usePrototype } from '../../context/PrototypeContext';
import type { GroupType } from '../../data/prototypeData';
import { formatINR, formatISTDateTime } from '../../lib/format';

const TYPE_STYLE: Record<GroupType, { bg: string; fg: string }> = {
  Trip: { bg: 'var(--sky-soft-bg)', fg: 'var(--sky-soft-fg)' },
  Room: { bg: 'var(--violet-soft-bg)', fg: 'var(--violet-soft-fg)' },
  Mess: { bg: 'var(--amber-soft-bg)', fg: 'var(--amber-soft-fg)' },
  Club: { bg: 'var(--positive-soft-bg)', fg: 'var(--positive-soft-fg)' },
  Other: { bg: 'var(--bg-raised)', fg: 'var(--text-primary)' },
};

export function DashboardPage() {
  const {
    user,
    members,
    groups,
    activity,
    getGroupStandings,
    getFriendNetPaise,
    getOverallStandings,
    getMember,
    openAddExpense,
  } = usePrototype();
  const navigate = useNavigate();

  const summary = getOverallStandings();
  const activeGroups = groups.filter((g) => !g.archived);
  const friendsWithBalances = members
    .filter((m) => m.id !== user.id)
    .map((friend) => ({ friend, netPaise: getFriendNetPaise(friend.id) }))
    .filter((entry) => entry.netPaise !== 0);

  return (
    <PrototypeShell>
      <PageTransition className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Overview · IST (Asia/Kolkata)
            </p>
            <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Namaste, {user.name.split(' ')[0]}
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)]">
            <Sparkles
              className="h-3.5 w-3.5 text-[var(--positive-fg)]"
              aria-hidden="true"
            />
            <span>{activeGroups.length} active groups · Rupees (₹)</span>
          </span>
        </div>

        <ScreenStateGate
          emptyTitle="No expenses yet"
          emptyBody="Create your first hostel room, trip, or mess group and add a bill in ₹ to see live balances."
          emptyActionLabel="Add first expense"
          onEmptyAction={() => openAddExpense({})}
          errorTitle="Could not refresh dashboard balances"
        >
          {/* Hero Balance Card */}
          <section aria-label="Overall balance summary" className="theme-hero p-4 sm:p-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-hero-muted)]">
                  Overall net balance
                </span>
                <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-hero)]">
                  <CountUpINR paise={summary.netPaise} showPlus />
                </p>
                <p className="text-sm text-[var(--text-hero-muted)]">
                  {summary.netPaise >= 0
                    ? 'You are owed more than you owe across groups and 1:1 friends.'
                    : 'You currently owe more overall than you are owed.'}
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
                    className="mt-1 font-display text-base sm:text-lg font-bold"
                  >
                    <CountUpINR paise={summary.owedToUserPaise} />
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
                    className="mt-1 font-display text-base sm:text-lg font-bold"
                  >
                    <CountUpINR paise={summary.userOwesPaise} />
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => openAddExpense({})}
                className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-95"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Expense</span>
              </button>

              <Link
                to="/settle"
                style={{
                  backgroundColor: 'var(--hero-subcard-bg)',
                  borderColor: 'var(--hero-subcard-border)',
                  color: 'var(--text-hero)',
                }}
                className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] border px-4 py-2 text-sm font-semibold transition-transform active:scale-95"
              >
                <span>Settle Up</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to="/groups"
                style={{
                  backgroundColor: 'var(--hero-subcard-bg)',
                  borderColor: 'var(--hero-subcard-border)',
                  color: 'var(--text-hero)',
                }}
                className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border px-3.5 py-2 text-sm font-medium"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>All Groups</span>
              </Link>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Active Groups */}
            <section
              aria-labelledby="dash-groups-heading"
              className="lg:col-span-7 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="dash-groups-heading"
                  className="font-display text-lg font-bold text-[var(--text-primary)]"
                >
                  Active groups
                </h2>
                <Link
                  to="/groups"
                  className="theme-focus inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <span>View all</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <StaggerList className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {activeGroups.map((group) => {
                  const badge = TYPE_STYLE[group.type];
                  const net = getGroupStandings(group.id).get(user.id) ?? 0;
                  const isOwed = net >= 0;
                  const memberInitials = group.memberIds.map(
                    (id) => getMember(id).initials
                  );

                  return (
                    <StaggerItem key={group.id}>
                      <button
                        type="button"
                        onClick={() => navigate(`/groups/${group.id}`)}
                        className="theme-surface theme-focus flex h-full w-full flex-col justify-between gap-4 p-4 text-left transition-transform active:scale-[0.98]"
                      >
                        <div className="space-y-1">
                          <span
                            style={{ backgroundColor: badge.bg, color: badge.fg }}
                            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                          >
                            {group.type}
                          </span>
                          <h3 className="font-display text-base font-bold leading-snug text-[var(--text-primary)]">
                            {group.name}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)]">
                            {group.memberIds.length} members ·{' '}
                            {group.simplifyDebts ? 'Simplified' : 'Pairwise'}
                          </p>
                        </div>

                        <div className="flex w-full flex-wrap items-end justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                          <AvatarStack initialsList={memberInitials} />
                          <div className="text-right">
                            <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                              {net === 0
                                ? 'All settled'
                                : isOwed
                                  ? 'You are owed'
                                  : 'You owe'}
                            </span>
                            <span
                              className={`font-display text-base font-bold tabular-nums ${
                                net === 0
                                  ? 'text-[var(--text-muted)]'
                                  : isOwed
                                    ? 'text-[var(--positive-fg)]'
                                    : 'text-[var(--negative-fg)]'
                              }`}
                            >
                              {formatINR(Math.abs(net))}
                            </span>
                          </div>
                        </div>
                      </button>
                    </StaggerItem>
                  );
                })}
              </StaggerList>
            </section>

            {/* Right Rail */}
            <div className="lg:col-span-5 space-y-6">
              <section aria-labelledby="dash-friends-heading" className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2
                    id="dash-friends-heading"
                    className="font-display text-lg font-bold text-[var(--text-primary)]"
                  >
                    1:1 friends
                  </h2>
                  <Link
                    to="/friends"
                    className="theme-focus inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <span>Manage</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="theme-surface divide-y divide-[var(--border-subtle)]">
                  {friendsWithBalances.length === 0 ? (
                    <p className="p-4 text-xs text-[var(--text-muted)]">
                      All 1:1 friend balances are settled at ₹0.00.
                    </p>
                  ) : (
                    friendsWithBalances.map(({ friend, netPaise }) => {
                      const isOwed = netPaise >= 0;
                      return (
                        <div
                          key={friend.id}
                          className="flex items-center justify-between gap-3 p-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <AvatarBadge
                              initials={friend.initials}
                              name={friend.name}
                              hue={friend.hue}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                {friend.name}
                              </p>
                              <p className="truncate text-xs text-[var(--text-muted)]">
                                1:1 outside groups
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
                              {formatINR(Math.abs(netPaise))}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              <section aria-labelledby="dash-activity-heading" className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2
                    id="dash-activity-heading"
                    className="font-display text-lg font-bold text-[var(--text-primary)]"
                  >
                    Recent activity
                  </h2>
                  <Link
                    to="/activity"
                    className="theme-focus inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <span>See all</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="theme-surface divide-y divide-[var(--border-subtle)]">
                  {activity.slice(0, 3).map((item) => (
                    <Link
                      key={item.id}
                      to={item.targetPath}
                      className="theme-focus flex items-start justify-between gap-3 p-4 hover:bg-[var(--bg-raised)]"
                    >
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
                      {item.amountPaise !== undefined && (
                        <span className="shrink-0 rounded-full bg-[var(--bg-raised)] px-2.5 py-1 font-display text-xs font-bold tabular-nums text-[var(--text-primary)]">
                          {formatINR(item.amountPaise)}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </ScreenStateGate>
      </PageTransition>
    </PrototypeShell>
  );
}
