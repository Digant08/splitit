import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit3, Paperclip, RotateCcw, Send, Trash2 } from 'lucide-react';
import { AvatarBadge } from '../../components/AvatarStack';
import { PageTransition } from '../../components/motion/MotionPrimitives';
import { PrototypeShell } from '../../components/ui/PrototypeShell';
import { ScreenStateGate } from '../../components/ui/ScreenStateGate';
import { usePrototype } from '../../context/PrototypeContext';
import { formatINR, formatISTDateTime } from '../../lib/format';

export function ExpenseDetailPage() {
  const { expenseId } = useParams();
  const navigate = useNavigate();
  const {
    user,
    groups,
    expenses,
    getMember,
    openAddExpense,
    softDeleteExpense,
    restoreExpense,
    addComment,
  } = usePrototype();

  const expense = expenses.find((e) => e.id === expenseId) ?? expenses[0];
  const [commentBody, setCommentBody] = useState('');

  if (!expense) {
    return (
      <PrototypeShell>
        <div className="theme-surface p-8 text-center space-y-3">
          <h1 className="font-display text-xl font-bold">Expense not found</h1>
          <Link
            to="/dashboard"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 text-sm font-bold text-[var(--accent-fg)]"
          >
            Back to dashboard
          </Link>
        </div>
      </PrototypeShell>
    );
  }

  const group = expense.groupId
    ? groups.find((g) => g.id === expense.groupId)
    : undefined;

  function handleCommentSubmit(event: FormEvent) {
    event.preventDefault();
    if (!expense || !commentBody.trim()) return;
    addComment(expense.id, commentBody);
    setCommentBody('');
  }

  return (
    <PrototypeShell>
      <PageTransition className="space-y-5">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <ScreenStateGate
          emptyTitle="No expense selected"
          emptyBody="Pick an expense from any group or friend ledger to view split details and comments."
        >
          {expense.deletedAtIso && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--negative-fg)] bg-[var(--negative-soft-bg)] px-4 py-3 text-xs font-semibold text-[var(--negative-soft-fg)]"
            >
              <span>
                This expense is soft-deleted. Restore it to include it in balances.
              </span>
              <button
                type="button"
                onClick={() => restoreExpense(expense.id)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--accent-bg)] px-3 text-xs font-bold text-[var(--accent-fg)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restore</span>
              </button>
            </div>
          )}

          {/* Main Expense Hero */}
          <section className="theme-hero p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-[var(--sky-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sky-soft-fg)]">
                  {group ? group.name : '1:1 Friend'} · {expense.category} ·{' '}
                  {expense.splitMode}
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-hero)]">
                  {expense.title}
                </h1>
                <p className="text-xs text-[var(--text-hero-muted)]">
                  {formatISTDateTime(expense.utcIso, true)}
                </p>
              </div>

              <p className="font-display text-3xl font-bold tabular-nums text-[var(--text-hero)]">
                {formatINR(expense.totalPaise)}
              </p>
            </div>

            {expense.notes && (
              <p className="text-sm text-[var(--text-hero-muted)]">{expense.notes}</p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => openAddExpense({ editingExpenseId: expense.id })}
                className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 text-sm font-bold text-[var(--accent-fg)]"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>Edit Expense</span>
              </button>

              {!expense.deletedAtIso && (
                <button
                  type="button"
                  onClick={() => softDeleteExpense(expense.id)}
                  style={{
                    backgroundColor: 'var(--hero-subcard-bg)',
                    borderColor: 'var(--hero-subcard-border)',
                    color: 'var(--hero-negative-fg)',
                  }}
                  className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border px-4 text-sm font-semibold"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}

              {expense.receiptName && (
                <span
                  style={{
                    backgroundColor: 'var(--hero-subcard-bg)',
                    borderColor: 'var(--hero-subcard-border)',
                    color: 'var(--text-hero)',
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium"
                >
                  <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{expense.receiptName}</span>
                </span>
              )}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Payers & Splits Breakdown */}
            <div className="lg:col-span-6 space-y-4">
              <section className="theme-surface p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Paid by
                </h2>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {expense.payers.map((payer) => {
                    const m = getMember(payer.memberId);
                    return (
                      <div
                        key={payer.memberId}
                        className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2.5">
                          <AvatarBadge
                            initials={m.initials}
                            name={m.name}
                            hue={m.hue}
                            size="sm"
                          />
                          <span className="text-sm font-medium text-[var(--text-primary)]">
                            {m.name} {m.id === user.id ? '(You)' : ''}
                          </span>
                        </div>
                        <span className="font-display text-sm font-bold tabular-nums text-[var(--positive-fg)]">
                          {formatINR(payer.amountPaise)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="theme-surface p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Split breakdown ({expense.splitMode})
                </h2>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {expense.splits.map((split) => {
                    const m = getMember(split.memberId);
                    return (
                      <div
                        key={split.memberId}
                        className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2.5">
                          <AvatarBadge
                            initials={m.initials}
                            name={m.name}
                            hue={m.hue}
                            size="sm"
                          />
                          <span className="text-sm font-medium text-[var(--text-primary)]">
                            {m.name} {m.id === user.id ? '(You)' : ''}
                          </span>
                        </div>
                        <span className="font-display text-sm font-bold tabular-nums text-[var(--text-primary)]">
                          {formatINR(split.amountPaise)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Comments Thread */}
            <section
              aria-labelledby="comments-heading"
              className="lg:col-span-6 theme-surface p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <h2
                  id="comments-heading"
                  className="font-display text-base font-bold text-[var(--text-primary)]"
                >
                  Comments ({expense.comments.length})
                </h2>

                {expense.comments.length === 0 ? (
                  <p className="rounded-[var(--radius-control)] bg-[var(--bg-raised)] p-4 text-xs text-[var(--text-muted)]">
                    No comments yet. Ask a question or note receipt details below.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {expense.comments.map((comment) => {
                      const author = getMember(comment.authorId);
                      return (
                        <div key={comment.id} className="theme-raised p-3.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--text-primary)]">
                              {author.name}
                            </span>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {formatISTDateTime(comment.createdAtIso)}
                            </span>
                          </div>
                          <p className="text-sm text-[var(--text-primary)]">
                            {comment.body}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <form onSubmit={handleCommentSubmit} className="flex gap-2 pt-2">
                <input
                  type="text"
                  aria-label="Write a comment"
                  placeholder="Add a comment..."
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  className="theme-focus min-h-[44px] flex-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                <button
                  type="submit"
                  aria-label="Send comment"
                  className="theme-focus inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] text-[var(--accent-fg)]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </section>
          </div>
        </ScreenStateGate>
      </PageTransition>
    </PrototypeShell>
  );
}
