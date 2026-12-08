import { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bike,
  CheckCircle2,
  Home,
  MessageSquare,
  Plus,
  Utensils,
} from 'lucide-react';
import {
  GOA_MEMBERS,
  GROUP_DETAIL,
  findMember,
  type GroupExpenseItem,
  type ScreenId,
  type SplitType,
} from '../../data/mockData';
import { formatINR, formatISTDateTime } from '../../lib/format';
import { AvatarBadge, AvatarStack } from '../AvatarStack';

interface GroupDetailScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onAction: (message: string) => void;
  forceCompact?: boolean;
}

type GroupTab = 'expenses' | 'balances' | 'totals';
type CategoryFilter = 'All' | 'Stay' | 'Food' | 'Travel';

const SPLIT_PILL_STYLE: Record<SplitType, { bg: string; fg: string }> = {
  Equal: { bg: 'var(--positive-soft-bg)', fg: 'var(--positive-soft-fg)' },
  Exact: { bg: 'var(--amber-soft-bg)', fg: 'var(--amber-soft-fg)' },
  Shares: { bg: 'var(--violet-soft-bg)', fg: 'var(--violet-soft-fg)' },
  Percent: { bg: 'var(--sky-soft-bg)', fg: 'var(--sky-soft-fg)' },
};

function CategoryIcon({ category }: { category: GroupExpenseItem['category'] }) {
  if (category === 'Stay') return <Home className="h-4 w-4" aria-hidden="true" />;
  if (category === 'Food') return <Utensils className="h-4 w-4" aria-hidden="true" />;
  return <Bike className="h-4 w-4" aria-hidden="true" />;
}

export function GroupDetailScreen({
  onNavigate,
  onAction,
  forceCompact = false,
}: GroupDetailScreenProps) {
  const [activeTab, setActiveTab] = useState<GroupTab>('expenses');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [simplifyOn, setSimplifyOn] = useState<boolean>(GROUP_DETAIL.simplifyDebts);

  const filteredExpenses =
    categoryFilter === 'All'
      ? GROUP_DETAIL.expenses
      : GROUP_DETAIL.expenses.filter((exp) => exp.category === categoryFilter);

  const categoryTotals = [
    { label: 'Stay', amountPaise: 1800000, pct: 68 },
    { label: 'Food & Chai', amountPaise: 549000, pct: 20 },
    { label: 'Scooters & Fuel', amountPaise: 315000, pct: 12 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Group Header */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] px-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to dashboard</span>
        </button>

        <section aria-label="Group overview" className="theme-hero p-5 sm:p-6 space-y-4">
          <div
            className={`flex flex-col gap-4 ${
              forceCompact ? '' : 'md:flex-row md:items-start md:justify-between'
            }`}
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--sky-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sky-soft-fg)]">
                  {GROUP_DETAIL.kind} · 5 members
                </span>
                <AvatarStack
                  initialsList={GOA_MEMBERS.map((member) => member.initials)}
                />
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-hero)]">
                {GROUP_DETAIL.name}
              </h1>
              <p className="text-sm text-[var(--text-hero-muted)]">
                You are owed{' '}
                <strong
                  style={{ color: 'var(--hero-positive-fg)' }}
                  className="font-display text-base font-bold tabular-nums"
                >
                  {formatINR(GROUP_DETAIL.userNetPaise)}
                </strong>{' '}
                inside this group
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                role="switch"
                aria-checked={simplifyOn}
                onClick={() => setSimplifyOn((prev) => !prev)}
                style={{
                  backgroundColor: 'var(--hero-subcard-bg)',
                  borderColor: 'var(--hero-subcard-border)',
                  color: 'var(--text-hero)',
                }}
                className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] border px-3.5 py-2 text-xs font-semibold"
              >
                <CheckCircle2
                  style={{
                    color: simplifyOn
                      ? 'var(--hero-positive-fg)'
                      : 'var(--text-hero-muted)',
                  }}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                <span>Simplify debts: {simplifyOn ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('settle')}
                className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-95"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                <span>Settle Up</span>
              </button>

              <button
                type="button"
                onClick={() => onAction('Add group expense opens in Phase 0B')}
                style={{
                  backgroundColor: 'var(--hero-subcard-bg)',
                  borderColor: 'var(--hero-subcard-border)',
                  color: 'var(--text-hero)',
                }}
                className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border px-3.5 py-2 text-sm font-semibold"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Tabs: Expenses, Balances, Totals */}
      <div
        role="tablist"
        aria-label="Group sections"
        className="inline-flex w-full sm:w-auto items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
      >
        {(
          [
            { id: 'expenses', label: 'Expenses (4)' },
            { id: 'balances', label: 'Balances' },
            { id: 'totals', label: 'Totals' },
          ] as Array<{ id: GroupTab; label: string }>
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`theme-focus flex-1 sm:flex-initial min-h-[44px] whitespace-nowrap rounded-[calc(var(--radius-control)-4px)] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                selected
                  ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Content + Desktop Rail */}
      <div className={`grid grid-cols-1 gap-6 ${forceCompact ? '' : 'lg:grid-cols-12'}`}>
        <div className={forceCompact ? 'space-y-4' : 'lg:col-span-7 space-y-4'}>
          {activeTab === 'expenses' && (
            <>
              {/* Filter Chips */}
              <div
                role="group"
                aria-label="Filter expenses by category"
                className="flex flex-wrap items-center gap-2"
              >
                {(['All', 'Stay', 'Food', 'Travel'] as CategoryFilter[]).map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategoryFilter(cat)}
                      className={`theme-focus min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Expense List */}
              <div className="space-y-3">
                {filteredExpenses.map((exp) => {
                  const splitStyle = SPLIT_PILL_STYLE[exp.splitType];
                  const isLent = exp.userDeltaPaise >= 0;
                  return (
                    <article
                      key={exp.id}
                      className="theme-surface theme-surface-strong p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-primary)]">
                            <CategoryIcon category={exp.category} />
                          </span>
                          <div className="min-w-0 space-y-1">
                            <h2 className="font-display text-base font-bold leading-snug text-[var(--text-primary)]">
                              {exp.title}
                            </h2>
                            <p className="text-xs font-medium text-[var(--text-muted)]">
                              {exp.payersLabel}{' '}
                              <span className="font-display font-bold text-[var(--text-primary)] tabular-nums">
                                {formatINR(exp.totalPaise)}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                            {isLent ? 'You lent' : 'You borrowed'}
                          </span>
                          <span
                            className={`font-display text-base font-bold tabular-nums ${
                              isLent
                                ? 'text-[var(--positive-fg)]'
                                : 'text-[var(--negative-fg)]'
                            }`}
                          >
                            {formatINR(Math.abs(exp.userDeltaPaise))}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-subtle)]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            style={{
                              backgroundColor: splitStyle.bg,
                              color: splitStyle.fg,
                            }}
                            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                          >
                            {exp.splitType}
                          </span>
                          {exp.isMultiPayer && (
                            <span className="inline-flex items-center rounded-full bg-[var(--amber-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--amber-soft-fg)]">
                              Multi-payer
                            </span>
                          )}
                          <span className="text-xs text-[var(--text-muted)]">
                            {exp.splitSummary}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--text-muted)]">
                          <span>{formatISTDateTime(exp.utcIso)}</span>
                          {exp.commentCount > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{exp.commentCount}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {activeTab === 'balances' && (
            <section
              aria-label="Member balances"
              className="theme-surface divide-y divide-[var(--border-subtle)]"
            >
              {GROUP_DETAIL.standings.map((row) => {
                const member = findMember(row.memberId);
                const positive = row.netPaise >= 0;
                return (
                  <div
                    key={row.memberId}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge
                        initials={member.initials}
                        name={member.name}
                        hue={member.avatarHue}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {member.shortName}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {member.upiId}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`font-display text-sm font-bold tabular-nums ${
                        positive
                          ? 'text-[var(--positive-fg)]'
                          : 'text-[var(--negative-fg)]'
                      }`}
                    >
                      {formatINR(row.netPaise, { showPlus: true })}
                    </span>
                  </div>
                );
              })}
            </section>
          )}

          {activeTab === 'totals' && (
            <section
              aria-label="Group totals breakdown"
              className="theme-surface p-5 space-y-4"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="theme-raised p-3.5">
                  <span className="block text-xs font-medium text-[var(--text-muted)]">
                    Total group spend
                  </span>
                  <span className="mt-1 block font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                    {formatINR(GROUP_DETAIL.totalSpendPaise)}
                  </span>
                </div>
                <div className="theme-raised p-3.5">
                  <span className="block text-xs font-medium text-[var(--text-muted)]">
                    Your total share
                  </span>
                  <span className="mt-1 block font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                    {formatINR(GROUP_DETAIL.userSharePaise)}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Spend by category
                </h2>
                {categoryTotals.map((cat) => (
                  <div key={cat.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-[var(--text-primary)]">{cat.label}</span>
                      <span className="font-display font-bold tabular-nums text-[var(--text-primary)]">
                        {formatINR(cat.amountPaise)} ({cat.pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                      <div
                        style={{
                          width: `${cat.pct}%`,
                          backgroundColor: 'var(--accent-bg)',
                        }}
                        className="h-full rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Desktop Side Rail: Balances & Totals at a glance */}
        {!forceCompact && (
          <aside className="hidden lg:block lg:col-span-5 space-y-4">
            <section
              aria-labelledby="rail-totals-heading"
              className="theme-surface p-5 space-y-4"
            >
              <h2
                id="rail-totals-heading"
                className="font-display text-base font-bold text-[var(--text-primary)]"
              >
                Group summary
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="theme-raised p-3">
                  <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                    Total spent
                  </span>
                  <span className="mt-1 block font-display text-lg font-bold tabular-nums text-[var(--text-primary)]">
                    {formatINR(GROUP_DETAIL.totalSpendPaise)}
                  </span>
                </div>
                <div className="theme-raised p-3">
                  <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                    Your share
                  </span>
                  <span className="mt-1 block font-display text-lg font-bold tabular-nums text-[var(--text-primary)]">
                    {formatINR(GROUP_DETAIL.userSharePaise)}
                  </span>
                </div>
              </div>
            </section>

            <section
              aria-labelledby="rail-balances-heading"
              className="theme-surface p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2
                  id="rail-balances-heading"
                  className="font-display text-base font-bold text-[var(--text-primary)]"
                >
                  Member standings
                </h2>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {simplifyOn ? 'Simplified' : 'Pairwise'}
                </span>
              </div>

              <div className="divide-y divide-[var(--border-subtle)]">
                {GROUP_DETAIL.standings.map((row) => {
                  const member = findMember(row.memberId);
                  const positive = row.netPaise >= 0;
                  return (
                    <div
                      key={row.memberId}
                      className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AvatarBadge
                          initials={member.initials}
                          name={member.name}
                          hue={member.avatarHue}
                          size="sm"
                        />
                        <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {member.shortName}
                        </span>
                      </div>
                      <span
                        className={`font-display text-sm font-bold tabular-nums ${
                          positive
                            ? 'text-[var(--positive-fg)]'
                            : 'text-[var(--negative-fg)]'
                        }`}
                      >
                        {formatINR(row.netPaise, { showPlus: true })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </aside>
        )}
      </div>
    </div>
  );
}
