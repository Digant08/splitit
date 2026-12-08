import { useState } from 'react';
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
import {
  GROUP_DETAIL,
  SETTLE_UP_PLAN,
  findMember,
  type ScreenId,
} from '../../data/mockData';
import { buildUpiDeepLink, formatINR, formatISTDateTime } from '../../lib/format';
import { AvatarBadge } from '../AvatarStack';

interface SettleUpScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onAction: (message: string) => void;
  forceCompact?: boolean;
}

export function SettleUpScreen({
  onNavigate,
  onAction,
  forceCompact = false,
}: SettleUpScreenProps) {
  const [selectedId, setSelectedId] = useState<string>(
    SETTLE_UP_PLAN.suggestions[0]?.id ?? 'set-1'
  );
  const [method, setMethod] = useState<'UPI' | 'Cash'>('UPI');
  const [recordedIds, setRecordedIds] = useState<string[]>([]);

  const selected =
    SETTLE_UP_PLAN.suggestions.find((item) => item.id === selectedId) ??
    SETTLE_UP_PLAN.suggestions[0]!;

  const payer = findMember(selected.fromMemberId);
  const receiver = findMember(selected.toMemberId);
  const upiLink = buildUpiDeepLink({
    payeeVpa: receiver.upiId,
    payeeName: receiver.name,
    amountPaise: selected.amountPaise,
    note: selected.reasonNote,
  });
  const isRecorded = recordedIds.includes(selected.id);

  function handleRecord() {
    if (!isRecorded) {
      setRecordedIds((prev) => [...prev, selected.id]);
    }
    onAction(
      `Recorded ${formatINR(selected.amountPaise)} ${method} payment (${payer.shortName} -> ${receiver.shortName})`
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => onNavigate('group')}
          className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] px-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {GROUP_DETAIL.name}</span>
        </button>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Settle up
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Record a separate settlement payment — never edits original expenses.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--positive-soft-bg)] px-3 py-1.5 text-xs font-bold text-[var(--positive-soft-fg)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Simplify ON · {SETTLE_UP_PLAN.simplifiedCount} payments (down from{' '}
              {SETTLE_UP_PLAN.pairwiseCount})
            </span>
          </span>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className={`grid grid-cols-1 gap-6 ${forceCompact ? '' : 'lg:grid-cols-12'}`}>
        {/* Left: Suggested Simplified Payments */}
        <section
          aria-labelledby="plan-heading"
          className={forceCompact ? 'space-y-3' : 'lg:col-span-5 space-y-3'}
        >
          <h2
            id="plan-heading"
            className="font-display text-base font-bold text-[var(--text-primary)]"
          >
            Suggested settle-up plan
          </h2>

          <div className="space-y-2.5">
            {SETTLE_UP_PLAN.suggestions.map((item) => {
              const from = findMember(item.fromMemberId);
              const to = findMember(item.toMemberId);
              const active = item.id === selected.id;
              const done = recordedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(item.id)}
                  className={`theme-surface theme-focus flex w-full items-center justify-between gap-3 p-4 text-left transition-all ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--bg-raised)]'
                      : 'hover:bg-[var(--bg-raised)]'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                      <span className="truncate">{from.shortName}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <span className="truncate">{to.shortName}</span>
                    </div>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {done ? 'Recorded just now' : item.reasonNote}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="block font-display text-base font-bold tabular-nums text-[var(--positive-fg)]">
                      {formatINR(item.amountPaise)}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--positive-fg)]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>Paid</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Active Settlement Checkout Card */}
        <section
          aria-labelledby="record-heading"
          className={forceCompact ? 'space-y-4' : 'lg:col-span-7 space-y-4'}
        >
          <div className="theme-surface theme-surface-strong overflow-hidden">
            {/* Hero Transfer Strip */}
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
                    hue={payer.avatarHue}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[var(--text-hero-muted)]">
                      From
                    </span>
                    <span className="block truncate font-display text-sm font-bold text-[var(--text-hero)]">
                      {payer.shortName}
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
                      {receiver.shortName}
                    </span>
                  </div>
                  <AvatarBadge
                    initials={receiver.initials}
                    name={receiver.name}
                    hue={receiver.avatarHue}
                    size="lg"
                  />
                </div>
              </div>

              <div className="pt-2">
                <span className="block text-xs text-[var(--text-hero-muted)]">
                  Exact settlement amount
                </span>
                <p
                  id="record-heading"
                  className="font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-[var(--text-hero)]"
                >
                  {formatINR(selected.amountPaise)}
                </p>
              </div>
            </div>

            {/* Ticket Divider & Method Details */}
            <div className="ticket-divider p-5 space-y-4">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[var(--text-muted)]">
                  Payment method
                </span>
                <div
                  role="group"
                  aria-label="Payment method"
                  className="grid grid-cols-2 gap-2.5"
                >
                  <button
                    type="button"
                    aria-pressed={method === 'UPI'}
                    onClick={() => setMethod('UPI')}
                    className={`theme-focus flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-sm font-semibold transition-colors ${
                      method === 'UPI'
                        ? 'border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span>UPI Deep Link</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={method === 'Cash'}
                    onClick={() => setMethod('Cash')}
                    className={`theme-focus flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-sm font-semibold transition-colors ${
                      method === 'Cash'
                        ? 'border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Banknote className="h-4 w-4" aria-hidden="true" />
                    <span>Cash</span>
                  </button>
                </div>
              </div>

              {method === 'UPI' && (
                <div className="theme-raised p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                        Payee UPI ID
                      </span>
                      <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {receiver.upiId}
                      </span>
                    </div>
                    <a
                      href={upiLink}
                      className="theme-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)]"
                    >
                      <span>Open UPI App</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">
                    {upiLink}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>Note: {selected.reasonNote}</span>
                <span>08 Dec 2026, 03:30 PM IST</span>
              </div>

              <button
                type="button"
                onClick={handleRecord}
                className="theme-focus flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 py-3 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-[0.99]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isRecorded
                    ? `Payment Recorded (${formatINR(selected.amountPaise)})`
                    : `Record ${formatINR(selected.amountPaise)} Payment`}
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Separate Settlement Records Ledger */}
      <section aria-labelledby="ledger-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="ledger-heading"
            className="font-display text-base font-bold text-[var(--text-primary)]"
          >
            Settlement ledger
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Stored separately from expense splits
          </span>
        </div>

        <div className="theme-surface divide-y divide-[var(--border-subtle)]">
          {SETTLE_UP_PLAN.recentSettlements.map((rec) => (
            <div
              key={rec.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {rec.fromName} paid {rec.toName}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {rec.note} · {formatISTDateTime(rec.utcIso, true)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full bg-[var(--sky-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sky-soft-fg)]">
                  {rec.method}
                </span>
                <span className="font-display text-sm font-bold tabular-nums text-[var(--positive-fg)]">
                  {formatINR(rec.amountPaise)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
