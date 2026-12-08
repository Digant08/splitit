import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Copy,
  Edit3,
  Filter,
  Link2,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { AvatarBadge, AvatarStack } from '../../components/AvatarStack';
import {
  FilterSheetModal,
  type ExpenseFilterState,
} from '../../components/modals/FilterSheetModal';
import {
  PageTransition,
  SwipeToDeleteRow,
} from '../../components/motion/MotionPrimitives';
import { AdaptiveSheetModal } from '../../components/ui/AdaptiveSheetModal';
import { PrototypeShell } from '../../components/ui/PrototypeShell';
import { ScreenStateGate } from '../../components/ui/ScreenStateGate';
import { usePrototype } from '../../context/PrototypeContext';
import type { SplitMode } from '../../data/prototypeData';
import { formatINR, formatISTDateTime } from '../../lib/format';

type GroupTab = 'expenses' | 'balances' | 'totals';

const SPLIT_STYLE: Record<SplitMode, { bg: string; fg: string }> = {
  Equal: { bg: 'var(--positive-soft-bg)', fg: 'var(--positive-soft-fg)' },
  Exact: { bg: 'var(--amber-soft-bg)', fg: 'var(--amber-soft-fg)' },
  Shares: { bg: 'var(--violet-soft-bg)', fg: 'var(--violet-soft-fg)' },
  Percent: { bg: 'var(--sky-soft-bg)', fg: 'var(--sky-soft-fg)' },
};

export function GroupDetailPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const {
    user,
    groups,
    expenses,
    getMember,
    getGroupStandings,
    openAddExpense,
    softDeleteExpense,
    toggleSimplifyDebts,
    renameGroup,
    toggleArchiveGroup,
    revokeOrRefreshInvite,
    leaveGroup,
    pushToast,
  } = usePrototype();

  const group = groups.find((g) => g.id === groupId) ?? groups[0];

  const [tab, setTab] = useState<GroupTab>('expenses');
  const [search, setSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<ExpenseFilterState>({
    category: 'All',
    splitMode: 'All',
    sortBy: 'newest',
  });
  const [inviteOpen, setInviteOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameDraft, setRenameDraft] = useState(group?.name ?? '');

  if (!group) {
    return (
      <PrototypeShell>
        <div className="theme-surface p-8 text-center space-y-3">
          <h1 className="font-display text-xl font-bold">Group not found</h1>
          <Link
            to="/groups"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 text-sm font-bold text-[var(--accent-fg)]"
          >
            Back to groups
          </Link>
        </div>
      </PrototypeShell>
    );
  }

  const standings = getGroupStandings(group.id);
  const userNet = standings.get(user.id) ?? 0;

  const groupExpenses = expenses
    .filter((e) => e.groupId === group.id && e.deletedAtIso === null)
    .filter((e) => {
      if (filters.category !== 'All' && e.category !== filters.category) return false;
      if (filters.splitMode !== 'All' && e.splitMode !== filters.splitMode) return false;
      if (search.trim() && !e.title.toLowerCase().includes(search.trim().toLowerCase())) {
        return false;
      }
      return true;
    })
    .sort((a, b) =>
      filters.sortBy === 'highest'
        ? b.totalPaise - a.totalPaise
        : b.utcIso.localeCompare(a.utcIso)
    );

  const totalSpendPaise = expenses
    .filter((e) => e.groupId === group.id && e.deletedAtIso === null)
    .reduce((sum, e) => sum + e.totalPaise, 0);

  const userSharePaise = expenses
    .filter((e) => e.groupId === group.id && e.deletedAtIso === null)
    .reduce(
      (sum, e) => sum + (e.splits.find((s) => s.memberId === user.id)?.amountPaise ?? 0),
      0
    );

  function handleRenameSubmit(event: FormEvent) {
    event.preventDefault();
    if (!group || !renameDraft.trim()) return;
    renameGroup(group.id, renameDraft);
    setRenameOpen(false);
  }

  function handleLeave() {
    if (!group) return;
    const ok = leaveGroup(group.id);
    if (ok) navigate('/groups');
  }

  return (
    <PrototypeShell>
      <PageTransition className="space-y-5">
        <Link
          to="/groups"
          className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to groups</span>
        </Link>

        <ScreenStateGate
          emptyTitle="No expenses in this group yet"
          emptyBody="Tap Add Expense to record the first shared bill in ₹."
          emptyActionLabel="Add Expense"
          onEmptyAction={() => openAddExpense({ defaultGroupId: group.id })}
        >
          {/* Group Hero Header */}
          <section aria-label="Group summary" className="theme-hero p-4 sm:p-6 space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--sky-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sky-soft-fg)]">
                    {group.type} · {group.memberIds.length} members
                  </span>
                  <AvatarStack
                    initialsList={group.memberIds.map((id) => getMember(id).initials)}
                  />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-hero)]">
                  {group.name}
                </h1>
                <p className="text-sm text-[var(--text-hero-muted)]">
                  {userNet === 0 ? (
                    'Your balance is settled (₹0.00)'
                  ) : (
                    <>
                      {userNet > 0 ? 'You are owed ' : 'You owe '}
                      <strong
                        style={{
                          color:
                            userNet > 0
                              ? 'var(--hero-positive-fg)'
                              : 'var(--hero-negative-fg)',
                        }}
                        className="font-display text-base font-bold tabular-nums"
                      >
                        {formatINR(Math.abs(userNet))}
                      </strong>
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={group.simplifyDebts}
                  onClick={() => toggleSimplifyDebts(group.id)}
                  style={{
                    backgroundColor: 'var(--hero-subcard-bg)',
                    borderColor: 'var(--hero-subcard-border)',
                    color: 'var(--text-hero)',
                  }}
                  className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border px-3 text-xs font-semibold"
                >
                  <CheckCircle2
                    style={{
                      color: group.simplifyDebts
                        ? 'var(--hero-positive-fg)'
                        : 'var(--text-hero-muted)',
                    }}
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>Simplify: {group.simplifyDebts ? 'ON' : 'OFF'}</span>
                </button>

                <Link
                  to={`/groups/${group.id}/settle`}
                  className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 text-sm font-bold text-[var(--accent-fg)]"
                >
                  <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                  <span>Settle Up</span>
                </Link>

                <button
                  type="button"
                  onClick={() => openAddExpense({ defaultGroupId: group.id })}
                  style={{
                    backgroundColor: 'var(--hero-subcard-bg)',
                    borderColor: 'var(--hero-subcard-border)',
                    color: 'var(--text-hero)',
                  }}
                  className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border px-3.5 text-sm font-semibold"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Admin / Group Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--hero-subcard-border)]">
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                style={{
                  backgroundColor: 'var(--hero-subcard-bg)',
                  borderColor: 'var(--hero-subcard-border)',
                  color: 'var(--text-hero)',
                }}
                className="theme-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Invite link</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRenameDraft(group.name);
                  setRenameOpen(true);
                }}
                style={{
                  backgroundColor: 'var(--hero-subcard-bg)',
                  borderColor: 'var(--hero-subcard-border)',
                  color: 'var(--text-hero)',
                }}
                className="theme-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rename</span>
              </button>

              <button
                type="button"
                onClick={() => toggleArchiveGroup(group.id)}
                style={{
                  backgroundColor: 'var(--hero-subcard-bg)',
                  borderColor: 'var(--hero-subcard-border)',
                  color: 'var(--text-hero)',
                }}
                className="theme-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
              >
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{group.archived ? 'Unarchive' : 'Archive'}</span>
              </button>

              <button
                type="button"
                onClick={handleLeave}
                style={{
                  backgroundColor: 'var(--hero-subcard-bg)',
                  borderColor: 'var(--hero-subcard-border)',
                  color: 'var(--hero-negative-fg)',
                }}
                className="theme-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Leave</span>
              </button>
            </div>
          </section>

          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Group detail sections"
            className="inline-flex w-full sm:w-auto items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
          >
            {(
              [
                { id: 'expenses', label: `Expenses (${groupExpenses.length})` },
                { id: 'balances', label: 'Balances' },
                { id: 'totals', label: 'Totals' },
              ] as Array<{ id: GroupTab; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`theme-focus flex-1 sm:flex-initial min-h-[44px] whitespace-nowrap rounded-[calc(var(--radius-control)-4px)] px-3 sm:px-4 text-xs sm:text-sm font-semibold transition-colors ${
                  tab === item.id
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              {tab === 'expenses' && (
                <>
                  {/* Search + Filter Sheet/Modal Trigger */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        aria-label="Search group expenses"
                        placeholder="Search expenses..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setFilterOpen(true)}
                      className="theme-focus inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)]"
                    >
                      <Filter className="h-4 w-4" aria-hidden="true" />
                      <span>Filters</span>
                    </button>
                  </div>

                  <p className="text-[11px] font-medium text-[var(--text-muted)] md:hidden">
                    Tip: Swipe an expense card left to delete with Undo.
                  </p>

                  {groupExpenses.length === 0 ? (
                    <div className="theme-surface p-6 text-center text-sm text-[var(--text-muted)]">
                      No expenses match your filters.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {groupExpenses.map((exp) => {
                        const splitPill = SPLIT_STYLE[exp.splitMode];
                        const userPaid =
                          exp.payers.find((p) => p.memberId === user.id)?.amountPaise ??
                          0;
                        const userSplit =
                          exp.splits.find((s) => s.memberId === user.id)?.amountPaise ??
                          0;
                        const delta = userPaid - userSplit;
                        const payersLabel =
                          exp.payers.length > 1
                            ? exp.payers
                                .map((p) => getMember(p.memberId).name.split(' ')[0])
                                .join(' & ') + ' paid'
                            : `${getMember(exp.payers[0]?.memberId ?? user.id).name.split(' ')[0]} paid`;

                        return (
                          <SwipeToDeleteRow
                            key={exp.id}
                            label={`Expense ${exp.title}`}
                            onDelete={() => softDeleteExpense(exp.id)}
                          >
                            <article className="theme-surface p-4 space-y-3">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 space-y-1">
                                  <Link
                                    to={`/expenses/${exp.id}`}
                                    className="theme-focus block font-display text-base font-bold leading-snug text-[var(--text-primary)] hover:underline"
                                  >
                                    {exp.title}
                                  </Link>
                                  <p className="text-xs text-[var(--text-muted)]">
                                    {payersLabel}{' '}
                                    <span className="font-display font-bold tabular-nums text-[var(--text-primary)]">
                                      {formatINR(exp.totalPaise)}
                                    </span>
                                  </p>
                                </div>

                                <div className="text-right shrink-0">
                                  <span className="block text-[11px] text-[var(--text-muted)]">
                                    {delta === 0
                                      ? 'Not involved'
                                      : delta > 0
                                        ? 'You lent'
                                        : 'You borrowed'}
                                  </span>
                                  <span
                                    className={`font-display text-base font-bold tabular-nums ${
                                      delta === 0
                                        ? 'text-[var(--text-muted)]'
                                        : delta > 0
                                          ? 'text-[var(--positive-fg)]'
                                          : 'text-[var(--negative-fg)]'
                                    }`}
                                  >
                                    {formatINR(Math.abs(delta))}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    style={{
                                      backgroundColor: splitPill.bg,
                                      color: splitPill.fg,
                                    }}
                                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                                  >
                                    {exp.splitMode}
                                  </span>
                                  {exp.payers.length > 1 && (
                                    <span className="rounded-full bg-[var(--amber-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--amber-soft-fg)]">
                                      Multi-payer
                                    </span>
                                  )}
                                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                                    {formatISTDateTime(exp.utcIso)}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <Link
                                    to={`/expenses/${exp.id}`}
                                    aria-label={`View ${exp.title} comments (${exp.comments.length})`}
                                    className="theme-focus inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-raised)]"
                                  >
                                    <MessageSquare
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>{exp.comments.length}</span>
                                  </Link>
                                  <button
                                    type="button"
                                    aria-label={`Delete ${exp.title}`}
                                    onClick={() => softDeleteExpense(exp.id)}
                                    className="theme-focus inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--negative-soft-bg)] hover:text-[var(--negative-soft-fg)]"
                                  >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </article>
                          </SwipeToDeleteRow>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {tab === 'balances' && (
                <section
                  aria-label="Member balances"
                  className="theme-surface divide-y divide-[var(--border-subtle)]"
                >
                  {group.memberIds.map((id) => {
                    const member = getMember(id);
                    const net = standings.get(id) ?? 0;
                    const pos = net >= 0;
                    const isAdmin = group.adminIds.includes(id);
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-3 p-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <AvatarBadge
                            initials={member.initials}
                            name={member.name}
                            hue={member.hue}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                              {member.name} {id === user.id ? '(You)' : ''}
                            </p>
                            <p className="truncate text-xs text-[var(--text-muted)]">
                              {isAdmin ? 'Admin' : 'Member'} · {member.upiId}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-display text-sm font-bold tabular-nums ${
                            net === 0
                              ? 'text-[var(--text-muted)]'
                              : pos
                                ? 'text-[var(--positive-fg)]'
                                : 'text-[var(--negative-fg)]'
                          }`}
                        >
                          {formatINR(net, { showPlus: true })}
                        </span>
                      </div>
                    );
                  })}
                </section>
              )}

              {tab === 'totals' && (
                <section
                  aria-label="Group totals"
                  className="theme-surface p-5 space-y-4"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div className="theme-raised p-3.5">
                      <span className="block text-xs text-[var(--text-muted)]">
                        Total group spend
                      </span>
                      <span className="mt-1 block font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                        {formatINR(totalSpendPaise)}
                      </span>
                    </div>
                    <div className="theme-raised p-3.5">
                      <span className="block text-xs text-[var(--text-muted)]">
                        Your total share
                      </span>
                      <span className="mt-1 block font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                        {formatINR(userSharePaise)}
                      </span>
                    </div>
                  </div>
                </section>
              )}
            </div>

            {/* Desktop Summary Rail */}
            <aside className="hidden lg:block lg:col-span-5 space-y-4">
              <section className="theme-surface p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Group totals
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="theme-raised p-3">
                    <span className="block text-[11px] text-[var(--text-muted)]">
                      Total spent
                    </span>
                    <span className="mt-1 block font-display text-lg font-bold tabular-nums">
                      {formatINR(totalSpendPaise)}
                    </span>
                  </div>
                  <div className="theme-raised p-3">
                    <span className="block text-[11px] text-[var(--text-muted)]">
                      Your share
                    </span>
                    <span className="mt-1 block font-display text-lg font-bold tabular-nums">
                      {formatINR(userSharePaise)}
                    </span>
                  </div>
                </div>
              </section>

              <section className="theme-surface p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Member standings
                  </h2>
                  <span className="text-xs text-[var(--text-muted)]">
                    {group.simplifyDebts ? 'Simplified' : 'Pairwise'}
                  </span>
                </div>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {group.memberIds.map((id) => {
                    const member = getMember(id);
                    const net = standings.get(id) ?? 0;
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <AvatarBadge
                            initials={member.initials}
                            name={member.name}
                            hue={member.hue}
                            size="sm"
                          />
                          <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                            {member.name} {id === user.id ? '(You)' : ''}
                          </span>
                        </div>
                        <span
                          className={`font-display text-sm font-bold tabular-nums ${
                            net === 0
                              ? 'text-[var(--text-muted)]'
                              : net > 0
                                ? 'text-[var(--positive-fg)]'
                                : 'text-[var(--negative-fg)]'
                          }`}
                        >
                          {formatINR(net, { showPlus: true })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </aside>
          </div>
        </ScreenStateGate>

        <FilterSheetModal
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          value={filters}
          onChange={setFilters}
        />

        {/* Invite Link Sheet/Modal */}
        <AdaptiveSheetModal
          open={inviteOpen}
          onClose={() => setInviteOpen(false)}
          title="Group invite link & code"
          subtitle="Share with roommates or trip friends; expires automatically"
        >
          <div className="space-y-4">
            <div className="theme-raised p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  Invite code
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    group.invite.revoked
                      ? 'bg-[var(--negative-soft-bg)] text-[var(--negative-soft-fg)]'
                      : 'bg-[var(--positive-soft-bg)] text-[var(--positive-soft-fg)]'
                  }`}
                >
                  {group.invite.revoked ? 'Revoked' : 'Active'}
                </span>
              </div>
              <p className="font-display text-xl font-bold tracking-wider text-[var(--text-primary)]">
                {group.invite.code}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Expires: {formatISTDateTime(group.invite.expiresAtIso, true)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={group.invite.revoked}
                onClick={() =>
                  pushToast({ message: `Copied invite code ${group.invite.code}` })
                }
                className="theme-focus inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 text-sm font-bold text-[var(--accent-fg)] disabled:opacity-50"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy invite</span>
              </button>
              <button
                type="button"
                onClick={() => revokeOrRefreshInvite(group.id, 'refresh')}
                className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3.5 text-xs font-semibold"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rotate</span>
              </button>
              <button
                type="button"
                onClick={() => revokeOrRefreshInvite(group.id, 'revoke')}
                className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3.5 text-xs font-semibold text-[var(--negative-soft-fg)]"
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Revoke</span>
              </button>
            </div>
          </div>
        </AdaptiveSheetModal>

        {/* Rename Group Modal */}
        <AdaptiveSheetModal
          open={renameOpen}
          onClose={() => setRenameOpen(false)}
          title="Rename group"
        >
          <form onSubmit={handleRenameSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="rename-group-input"
                className="block text-xs font-semibold text-[var(--text-muted)]"
              >
                New group name
              </label>
              <input
                id="rename-group-input"
                type="text"
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameOpen(false)}
                className="min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 text-sm font-bold text-[var(--accent-fg)]"
              >
                Save name
              </button>
            </div>
          </form>
        </AdaptiveSheetModal>
      </PageTransition>
    </PrototypeShell>
  );
}
