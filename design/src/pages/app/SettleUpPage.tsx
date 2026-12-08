import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { AvatarBadge } from '../../components/AvatarStack';
import {
  PageTransition,
  SettleCelebration,
} from '../../components/motion/MotionPrimitives';
import { PrototypeShell } from '../../components/ui/PrototypeShell';
import { ScreenStateGate } from '../../components/ui/ScreenStateGate';
import { usePrototype } from '../../context/PrototypeContext';
import { buildUpiDeepLink, formatINR, formatISTDateTime } from '../../lib/format';

export function SettleUpPage() {
  const { groupId } = useParams();
  const { user, groups, settlements, getMember, getGroupTransfers, recordSettlement } =
    usePrototype();

  const activeGroups = useMemo(() => groups.filter((g) => !g.archived), [groups]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    groupId ?? activeGroups[0]?.id ?? 'g-goa'
  );
  const currentGroup =
    activeGroups.find((g) => g.id === selectedGroupId) ?? activeGroups[0];

  const transfers = currentGroup ? getGroupTransfers(currentGroup.id) : [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [method, setMethod] = useState<'UPI' | 'Cash'>('UPI');
  const [note, setNote] = useState('');
  const [celebrationInfo, setCelebrationInfo] = useState<{
    key: string;
    title: string;
    subtitle: string;
  } | null>(null);

  const safeIdx = Math.min(selectedIdx, Math.max(0, transfers.length - 1));
  const selectedTx = transfers[safeIdx];
  const groupSettlements = currentGroup
    ? settlements.filter((s) => s.groupId === currentGroup.id)
    : [];

  function handleRecord() {
    if (!currentGroup || !selectedTx) return;
    const from = getMember(selectedTx.fromMemberId);
    const to = getMember(selectedTx.toMemberId);
    const settled = recordSettlement({
      groupId: currentGroup.id,
      fromMemberId: selectedTx.fromMemberId,
      toMemberId: selectedTx.toMemberId,
      amountPaise: selectedTx.amountPaise,
      method,
      note: note.trim() || `${currentGroup.name} settle`,
    });
    setNote('');
    setSelectedIdx(0);
    setCelebrationInfo({
      key: settled.id,
      title: `${formatINR(selectedTx.amountPaise)} settled!`,
      subtitle: `${from.name} paid ${to.name} via ${method}. Separate settlement record saved.`,
    });
  }

  return (
    <PrototypeShell>
      <PageTransition className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to={currentGroup ? `/groups/${currentGroup.id}` : '/dashboard'}
            className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to {currentGroup?.name ?? 'dashboard'}</span>
          </Link>

          {activeGroups.length > 0 && (
            <select
              aria-label="Select group to settle"
              value={currentGroup?.id ?? ''}
              onChange={(e) => {
                setSelectedGroupId(e.target.value);
                setSelectedIdx(0);
                setCelebrationInfo(null);
              }}
              className="theme-focus min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {activeGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Settle up
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Settlements are separate records — never edits of original expenses.
            </p>
          </div>
          {currentGroup && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--positive-soft-bg)] px-3 py-1.5 text-xs font-bold text-[var(--positive-soft-fg)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {currentGroup.simplifyDebts ? 'Simplify ON' : 'Pairwise'} ·{' '}
                {transfers.length} transfer{transfers.length === 1 ? '' : 's'} left
              </span>
            </span>
          )}
        </div>

        <ScreenStateGate
          emptyTitle="Nothing left to settle"
          emptyBody="Every member in this group has a ₹0.00 balance."
        >
          {celebrationInfo && (
            <SettleCelebration
              key={celebrationInfo.key}
              title={celebrationInfo.title}
              subtitle={celebrationInfo.subtitle}
            />
          )}

          {!selectedTx ? (
            <div className="theme-surface p-8 text-center space-y-2">
              <CheckCircle2
                className="mx-auto h-10 w-10 text-[var(--positive-fg)]"
                aria-hidden="true"
              />
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                All squared up in {currentGroup?.name}!
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Every member balance is now ₹0.00.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Plan List */}
              <section
                aria-labelledby="settle-plan-heading"
                className="lg:col-span-5 space-y-3"
              >
                <h2
                  id="settle-plan-heading"
                  className="font-display text-base font-bold text-[var(--text-primary)]"
                >
                  Suggested settle-up plan
                </h2>
                <div className="space-y-2.5">
                  {transfers.map((tx, idx) => {
                    const from = getMember(tx.fromMemberId);
                    const to = getMember(tx.toMemberId);
                    const active = idx === safeIdx;
                    return (
                      <button
                        key={`${tx.fromMemberId}-${tx.toMemberId}`}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedIdx(idx)}
                        className={`theme-surface theme-focus flex w-full items-center justify-between gap-3 p-4 text-left transition-colors ${
                          active
                            ? 'border-[var(--border-strong)] bg-[var(--bg-raised)]'
                            : 'hover:bg-[var(--bg-raised)]'
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                            <span className="truncate">
                              {from.name} {from.id === user.id ? '(You)' : ''}
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {to.name} {to.id === user.id ? '(You)' : ''}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-muted)]">
                            Tap to select payment
                          </p>
                        </div>
                        <span className="font-display text-base font-bold tabular-nums text-[var(--positive-fg)]">
                          {formatINR(tx.amountPaise)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Right: Checkout Card */}
              <section aria-label="Record selected settlement" className="lg:col-span-7">
                {(() => {
                  const payer = getMember(selectedTx.fromMemberId);
                  const receiver = getMember(selectedTx.toMemberId);
                  const upiLink = buildUpiDeepLink({
                    payeeVpa: receiver.upiId,
                    payeeName: receiver.name,
                    amountPaise: selectedTx.amountPaise,
                    note: note.trim() || `${currentGroup?.name ?? 'SplitIt'} settle`,
                  });

                  return (
                    <div className="theme-surface overflow-hidden">
                      <div className="theme-hero m-4 p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-hero-muted)]">
                            Selected transfer
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--positive-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--positive-soft-fg)]">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            <span>Zero-sum verified</span>
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <AvatarBadge
                              initials={payer.initials}
                              name={payer.name}
                              hue={payer.hue}
                              size="lg"
                            />
                            <div className="min-w-0">
                              <span className="block text-[11px] text-[var(--text-hero-muted)]">
                                From
                              </span>
                              <span className="block truncate font-display text-sm font-bold text-[var(--text-hero)]">
                                {payer.name}
                              </span>
                            </div>
                          </div>

                          <ArrowRight
                            className="h-5 w-5 shrink-0 text-[var(--text-hero-muted)]"
                            aria-hidden="true"
                          />

                          <div className="flex items-center gap-2.5 min-w-0 text-right">
                            <div className="min-w-0">
                              <span className="block text-[11px] text-[var(--text-hero-muted)]">
                                To
                              </span>
                              <span className="block truncate font-display text-sm font-bold text-[var(--text-hero)]">
                                {receiver.name}
                              </span>
                            </div>
                            <AvatarBadge
                              initials={receiver.initials}
                              name={receiver.name}
                              hue={receiver.hue}
                              size="lg"
                            />
                          </div>
                        </div>

                        <p className="font-display text-3xl sm:text-4xl font-bold tabular-nums text-[var(--text-hero)]">
                          {formatINR(selectedTx.amountPaise)}
                        </p>
                      </div>

                      <div className="ticket-divider p-5 space-y-4">
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            aria-pressed={method === 'UPI'}
                            onClick={() => setMethod('UPI')}
                            className={`theme-focus flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-control)] border text-sm font-semibold ${
                              method === 'UPI'
                                ? 'border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                            }`}
                          >
                            <Smartphone className="h-4 w-4" aria-hidden="true" />
                            <span>UPI</span>
                          </button>

                          <button
                            type="button"
                            aria-pressed={method === 'Cash'}
                            onClick={() => setMethod('Cash')}
                            className={`theme-focus flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-control)] border text-sm font-semibold ${
                              method === 'Cash'
                                ? 'border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                            }`}
                          >
                            <Banknote className="h-4 w-4" aria-hidden="true" />
                            <span>Cash</span>
                          </button>
                        </div>

                        {method === 'UPI' && (
                          <div className="theme-raised p-3.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="block text-[11px] text-[var(--text-muted)]">
                                  Payee UPI ID
                                </span>
                                <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                                  {receiver.upiId}
                                </span>
                              </div>
                              <a
                                href={upiLink}
                                className="theme-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-primary)]"
                              >
                                <span>Open UPI App</span>
                                <ExternalLink
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            </div>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <label
                            htmlFor="settle-note"
                            className="block text-xs font-semibold text-[var(--text-muted)]"
                          >
                            Settlement note (optional)
                          </label>
                          <input
                            id="settle-note"
                            type="text"
                            placeholder="e.g., GPay ref or cash in room"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleRecord}
                          className="theme-focus flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-95"
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Record {formatINR(selectedTx.amountPaise)} Payment</span>
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </section>
            </div>
          )}

          {/* Settlement Ledger */}
          <section aria-labelledby="ledger-list-heading" className="space-y-3">
            <h2
              id="ledger-list-heading"
              className="font-display text-base font-bold text-[var(--text-primary)]"
            >
              Settlement history ({groupSettlements.length})
            </h2>
            <div className="theme-surface divide-y divide-[var(--border-subtle)]">
              {groupSettlements.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-muted)]">
                  No settlements recorded yet in this group.
                </p>
              ) : (
                groupSettlements.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {getMember(rec.fromMemberId).name} paid{' '}
                        {getMember(rec.toMemberId).name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {rec.note} · {formatISTDateTime(rec.utcIso, true)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[var(--sky-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sky-soft-fg)]">
                        {rec.method}
                      </span>
                      <span className="font-display text-sm font-bold tabular-nums text-[var(--positive-fg)]">
                        {formatINR(rec.amountPaise)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </ScreenStateGate>
      </PageTransition>
    </PrototypeShell>
  );
}
