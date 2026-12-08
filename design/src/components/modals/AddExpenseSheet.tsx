import { useState, type FormEvent } from 'react';
import { Camera, Check, Users } from 'lucide-react';
import { usePrototype, type AddExpenseDraft } from '../../context/PrototypeContext';
import type {
  ExpenseCategory,
  PrototypeExpense,
  SplitMode,
} from '../../data/prototypeData';
import { formatINR } from '../../lib/format';
import {
  parseRupeesToPaise,
  splitByBasisPoints,
  splitByShares,
  splitEqually,
  type PayerShare,
  type SplitShare,
} from '../../lib/money';
import { AdaptiveSheetModal } from '../ui/AdaptiveSheetModal';

const CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Stay',
  'Travel',
  'Mess',
  'Utilities',
  'Other',
];

const SPLIT_MODES: SplitMode[] = ['Equal', 'Exact', 'Percent', 'Shares'];

function paiseToInputString(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const rem = paise % 100;
  return rem === 0 ? String(rupees) : `${rupees}.${String(rem).padStart(2, '0')}`;
}

function buildDefaultPercentages(memberIds: string[]): Record<string, string> {
  const pctEach = Math.floor(100 / Math.max(1, memberIds.length));
  const remPct = 100 - pctEach * memberIds.length;
  const result: Record<string, string> = {};
  memberIds.forEach((id, idx) => {
    result[id] = String(pctEach + (idx === 0 ? remPct : 0));
  });
  return result;
}

function buildDefaultShares(memberIds: string[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const id of memberIds) {
    result[id] = 1;
  }
  return result;
}

interface AddExpenseFormProps {
  draft: AddExpenseDraft;
  editingExpense?: PrototypeExpense;
}

function AddExpenseForm({ draft, editingExpense }: AddExpenseFormProps) {
  const { user, members, groups, closeAddExpense, saveExpense, getMember } =
    usePrototype();

  const activeGroups = groups.filter((g) => !g.archived);
  const otherFriends = members.filter((m) => m.id !== user.id);

  const initialTargetKey = (() => {
    if (editingExpense) {
      if (editingExpense.groupId) return `group:${editingExpense.groupId}`;
      const friendId =
        editingExpense.participantIds.find((id) => id !== user.id) ??
        otherFriends[0]?.id ??
        '';
      return `friend:${friendId}`;
    }
    if (draft.defaultFriendId) return `friend:${draft.defaultFriendId}`;
    const defaultGroupId =
      draft.defaultGroupId !== undefined
        ? draft.defaultGroupId
        : (activeGroups[0]?.id ?? null);
    if (defaultGroupId) return `group:${defaultGroupId}`;
    return otherFriends[0] ? `friend:${otherFriends[0].id}` : '';
  })();

  const getParticipantsForTarget = (key: string): string[] => {
    if (key.startsWith('group:')) {
      const grp = groups.find((g) => g.id === key.slice(6));
      return grp?.memberIds ?? [user.id];
    }
    if (key.startsWith('friend:')) {
      return [user.id, key.slice(7)];
    }
    return [user.id];
  };

  const initialParticipants = getParticipantsForTarget(initialTargetKey);

  const [targetKey, setTargetKey] = useState(initialTargetKey);
  const [title, setTitle] = useState(editingExpense?.title ?? '');
  const [amountInput, setAmountInput] = useState(
    editingExpense ? paiseToInputString(editingExpense.totalPaise) : ''
  );
  const [category, setCategory] = useState<ExpenseCategory>(
    editingExpense?.category ?? 'Food'
  );
  const [notes, setNotes] = useState(editingExpense?.notes ?? '');
  const [receiptName, setReceiptName] = useState<string | undefined>(
    editingExpense?.receiptName
  );
  const [multiPayer, setMultiPayer] = useState(
    editingExpense ? editingExpense.payers.length > 1 : false
  );
  const [singlePayerId, setSinglePayerId] = useState(
    editingExpense?.payers[0]?.memberId ?? user.id
  );
  const [payerInputs, setPayerInputs] = useState<Record<string, string>>(() => {
    if (!editingExpense) return {};
    const map: Record<string, string> = {};
    for (const p of editingExpense.payers) {
      map[p.memberId] = paiseToInputString(p.amountPaise);
    }
    return map;
  });
  const [splitMode, setSplitMode] = useState<SplitMode>(
    editingExpense?.splitMode ?? 'Equal'
  );
  const [includedIds, setIncludedIds] = useState<string[]>(() =>
    editingExpense
      ? editingExpense.splits.filter((s) => s.amountPaise > 0).map((s) => s.memberId)
      : initialParticipants
  );
  const [exactInputs, setExactInputs] = useState<Record<string, string>>(() => {
    if (!editingExpense) return {};
    const map: Record<string, string> = {};
    for (const s of editingExpense.splits) {
      map[s.memberId] = paiseToInputString(s.amountPaise);
    }
    return map;
  });
  const [percentInputs, setPercentInputs] = useState<Record<string, string>>(() =>
    buildDefaultPercentages(initialParticipants)
  );
  const [shareInputs, setShareInputs] = useState<Record<string, number>>(() =>
    buildDefaultShares(initialParticipants)
  );
  const [errorText, setErrorText] = useState<string | null>(null);

  const participants = getParticipantsForTarget(targetKey);
  const totalPaise = parseRupeesToPaise(amountInput) ?? 0;

  function handleTargetChange(nextKey: string) {
    setTargetKey(nextKey);
    const nextParticipants = getParticipantsForTarget(nextKey);
    setIncludedIds(nextParticipants);
    setPercentInputs(buildDefaultPercentages(nextParticipants));
    setShareInputs(buildDefaultShares(nextParticipants));
    setExactInputs({});
    if (!nextParticipants.includes(singlePayerId)) {
      setSinglePayerId(nextParticipants[0] ?? user.id);
    }
  }

  function computeSplitsPreview(): {
    valid: boolean;
    splits: SplitShare[];
    message?: string;
  } {
    if (totalPaise <= 0) {
      return { valid: false, splits: [], message: 'Enter a valid amount above ₹0.00' };
    }

    if (splitMode === 'Equal') {
      if (includedIds.length === 0) {
        return { valid: false, splits: [], message: 'Select at least 1 member' };
      }
      return { valid: true, splits: splitEqually(totalPaise, includedIds) };
    }

    if (splitMode === 'Exact') {
      const splits: SplitShare[] = [];
      let sum = 0;
      for (const id of participants) {
        const raw = (exactInputs[id] ?? '').trim();
        if (!raw || raw === '0') continue;
        const paise = parseRupeesToPaise(raw);
        if (!paise) {
          return {
            valid: false,
            splits: [],
            message: `Invalid exact amount for ${getMember(id).name}`,
          };
        }
        splits.push({ memberId: id, amountPaise: paise });
        sum += paise;
      }
      if (sum !== totalPaise) {
        const diff = totalPaise - sum;
        return {
          valid: false,
          splits,
          message:
            diff > 0
              ? `${formatINR(diff)} remaining to assign`
              : `${formatINR(-diff)} over the total`,
        };
      }
      return { valid: true, splits };
    }

    if (splitMode === 'Percent') {
      const entries: Array<{ memberId: string; basisPoints: number }> = [];
      let sumBp = 0;
      for (const id of participants) {
        const val = Number.parseFloat((percentInputs[id] ?? '0').trim() || '0');
        if (!Number.isFinite(val) || val < 0) {
          return { valid: false, splits: [], message: 'Enter valid percentages' };
        }
        const bp = Math.round(val * 100);
        if (bp > 0) entries.push({ memberId: id, basisPoints: bp });
        sumBp += bp;
      }
      if (sumBp !== 10_000) {
        return {
          valid: false,
          splits: [],
          message: `Percentages sum to ${(sumBp / 100).toFixed(2)}% (must be 100%)`,
        };
      }
      return { valid: true, splits: splitByBasisPoints(totalPaise, entries) };
    }

    const shareEntries = participants
      .map((id) => ({ memberId: id, shares: shareInputs[id] ?? 0 }))
      .filter((item) => item.shares > 0);
    if (shareEntries.length === 0) {
      return { valid: false, splits: [], message: 'Assign at least 1 share' };
    }
    return { valid: true, splits: splitByShares(totalPaise, shareEntries) };
  }

  const computedSplitsPreview = computeSplitsPreview();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorText(null);

    if (!title.trim()) {
      setErrorText('Please enter a description (e.g., "Dinner at Tapri").');
      return;
    }
    if (totalPaise <= 0) {
      setErrorText('Please enter an amount greater than ₹0.00.');
      return;
    }

    let payers: PayerShare[] = [];
    if (!multiPayer) {
      payers = [{ memberId: singlePayerId, amountPaise: totalPaise }];
    } else {
      let payerSum = 0;
      for (const id of participants) {
        const raw = (payerInputs[id] ?? '').trim();
        if (!raw || raw === '0') continue;
        const paise = parseRupeesToPaise(raw);
        if (!paise) {
          setErrorText(`Invalid payer amount for ${getMember(id).name}.`);
          return;
        }
        payers.push({ memberId: id, amountPaise: paise });
        payerSum += paise;
      }
      if (payerSum !== totalPaise) {
        setErrorText(
          `Payer amounts sum to ${formatINR(payerSum)}, expected ${formatINR(totalPaise)}.`
        );
        return;
      }
    }

    if (!computedSplitsPreview.valid) {
      setErrorText(computedSplitsPreview.message ?? 'Check split amounts.');
      return;
    }

    const groupId = targetKey.startsWith('group:') ? targetKey.slice(6) : null;
    saveExpense({
      id: editingExpense?.id,
      groupId,
      participantIds: participants,
      title,
      category,
      totalPaise,
      payers,
      splitMode,
      splits: computedSplitsPreview.splits,
      notes,
      receiptName,
    });
    closeAddExpense();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorText && (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] border border-[var(--negative-fg)] bg-[var(--negative-soft-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--negative-soft-fg)]"
        >
          {errorText}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="exp-target"
          className="block text-xs font-semibold text-[var(--text-muted)]"
        >
          Split with
        </label>
        <select
          id="exp-target"
          value={targetKey}
          onChange={(e) => handleTargetChange(e.target.value)}
          className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm font-medium text-[var(--text-primary)]"
        >
          <optgroup label="Groups">
            {activeGroups.map((g) => (
              <option key={g.id} value={`group:${g.id}`}>
                {g.name} ({g.type})
              </option>
            ))}
          </optgroup>
          <optgroup label="1:1 Friends">
            {otherFriends.map((f) => (
              <option key={f.id} value={`friend:${f.id}`}>
                {f.name} (1:1)
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7 space-y-1.5">
          <label
            htmlFor="exp-title"
            className="block text-xs font-semibold text-[var(--text-muted)]"
          >
            Description
          </label>
          <input
            id="exp-title"
            type="text"
            placeholder="e.g., Mess tea & samosas"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div className="sm:col-span-5 space-y-1.5">
          <label
            htmlFor="exp-amount"
            className="block text-xs font-semibold text-[var(--text-muted)]"
          >
            Amount (₹)
          </label>
          <input
            id="exp-amount"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 font-display text-base font-bold tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-[var(--text-muted)]">
          Category
        </span>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={`theme-focus min-h-[40px] rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'border-[var(--border-strong)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-muted)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--text-primary)]">Paid by</span>
          <button
            type="button"
            role="switch"
            aria-checked={multiPayer}
            onClick={() => setMultiPayer((prev) => !prev)}
            className="theme-focus inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{multiPayer ? 'Multiple payers ON' : 'Switch to multiple payers'}</span>
          </button>
        </div>

        {!multiPayer ? (
          <select
            aria-label="Single payer"
            value={singlePayerId}
            onChange={(e) => setSinglePayerId(e.target.value)}
            className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)]"
          >
            {participants.map((id) => (
              <option key={id} value={id}>
                {getMember(id).name} {id === user.id ? '(You)' : ''}
              </option>
            ))}
          </select>
        ) : (
          <div className="space-y-2">
            {participants.map((id) => (
              <div key={id} className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`payer-${id}`}
                  className="truncate text-xs font-medium text-[var(--text-primary)]"
                >
                  {getMember(id).name}
                </label>
                <input
                  id={`payer-${id}`}
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={payerInputs[id] ?? ''}
                  onChange={(e) =>
                    setPayerInputs((prev) => ({ ...prev, [id]: e.target.value }))
                  }
                  className="theme-focus min-h-[40px] w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-right font-display text-sm font-bold tabular-nums text-[var(--text-primary)]"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--text-primary)]">
            Split method
          </span>
          <div
            role="tablist"
            aria-label="Split mode"
            className="grid grid-cols-4 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
          >
            {SPLIT_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={splitMode === mode}
                onClick={() => setSplitMode(mode)}
                className={`min-h-[36px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                  splitMode === mode
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {participants.map((id) => {
            const member = getMember(id);
            const splitPaise =
              computedSplitsPreview.splits.find((s) => s.memberId === id)?.amountPaise ??
              0;

            if (splitMode === 'Equal') {
              const checked = includedIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() =>
                    setIncludedIds((prev) =>
                      prev.includes(id)
                        ? prev.filter((item) => item !== id)
                        : [...prev, id]
                    )
                  }
                  className="theme-focus flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-md border ${
                        checked
                          ? 'border-[var(--accent-bg)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                          : 'border-[var(--border-strong)] bg-transparent'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                    <span>{member.name}</span>
                  </span>
                  <span className="font-display text-xs font-bold tabular-nums text-[var(--text-primary)]">
                    {checked && totalPaise > 0 ? formatINR(splitPaise) : '—'}
                  </span>
                </button>
              );
            }

            if (splitMode === 'Exact') {
              return (
                <div key={id} className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`exact-${id}`}
                    className="text-xs font-medium text-[var(--text-primary)]"
                  >
                    {member.name} (₹)
                  </label>
                  <input
                    id={`exact-${id}`}
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={exactInputs[id] ?? ''}
                    onChange={(e) =>
                      setExactInputs((prev) => ({ ...prev, [id]: e.target.value }))
                    }
                    className="theme-focus min-h-[40px] w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-right font-display text-sm font-bold tabular-nums text-[var(--text-primary)]"
                  />
                </div>
              );
            }

            if (splitMode === 'Percent') {
              return (
                <div key={id} className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`pct-${id}`}
                    className="text-xs font-medium text-[var(--text-primary)]"
                  >
                    {member.name}
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                      {totalPaise > 0 ? formatINR(splitPaise) : ''}
                    </span>
                    <input
                      id={`pct-${id}`}
                      type="number"
                      min={0}
                      max={100}
                      step="0.01"
                      value={percentInputs[id] ?? '0'}
                      onChange={(e) =>
                        setPercentInputs((prev) => ({ ...prev, [id]: e.target.value }))
                      }
                      className="theme-focus min-h-[40px] w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-right font-display text-sm font-bold tabular-nums text-[var(--text-primary)]"
                    />
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      %
                    </span>
                  </div>
                </div>
              );
            }

            const shares = shareInputs[id] ?? 0;
            return (
              <div key={id} className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  {member.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {totalPaise > 0 ? formatINR(splitPaise) : ''}
                  </span>
                  <button
                    type="button"
                    aria-label={`Decrease shares for ${member.name}`}
                    onClick={() =>
                      setShareInputs((prev) => ({
                        ...prev,
                        [id]: Math.max(0, (prev[id] ?? 0) - 1),
                      }))
                    }
                    className="theme-focus inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                  >
                    -
                  </button>
                  <span className="w-5 text-center font-display text-sm font-bold tabular-nums">
                    {shares}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase shares for ${member.name}`}
                    onClick={() =>
                      setShareInputs((prev) => ({
                        ...prev,
                        [id]: (prev[id] ?? 0) + 1,
                      }))
                    }
                    className="theme-focus inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {!computedSplitsPreview.valid && totalPaise > 0 && (
          <p className="text-xs font-semibold text-[var(--negative-fg)]">
            {computedSplitsPreview.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="exp-notes"
            className="block text-xs font-semibold text-[var(--text-muted)]"
          >
            Notes (optional)
          </label>
          <input
            id="exp-notes"
            type="text"
            placeholder="Add bill detail or note"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[var(--text-muted)]">
            Receipt photo (optional)
          </span>
          <label className="theme-focus flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-control)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)]">
            <span className="flex items-center gap-2 truncate">
              <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {receiptName ?? 'Attach receipt (max 5 MB)'}
              </span>
            </span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setReceiptName(file.name);
              }}
            />
          </label>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={closeAddExpense}
          className="theme-focus min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="theme-focus min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 py-2 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-95"
        >
          {editingExpense ? 'Save changes' : 'Save expense'}
        </button>
      </div>
    </form>
  );
}

export function AddExpenseSheet() {
  const { expenses, expenseModalDraft, closeAddExpense } = usePrototype();

  const editingExpense = expenseModalDraft?.editingExpenseId
    ? expenses.find((e) => e.id === expenseModalDraft.editingExpenseId)
    : undefined;

  const draftKey = expenseModalDraft
    ? `${expenseModalDraft.editingExpenseId ?? 'new'}-${expenseModalDraft.defaultGroupId ?? 'none'}-${expenseModalDraft.defaultFriendId ?? 'none'}`
    : 'closed';

  return (
    <AdaptiveSheetModal
      open={Boolean(expenseModalDraft)}
      onClose={closeAddExpense}
      title={editingExpense ? 'Edit expense' : 'Add expense'}
      subtitle="Exact paise arithmetic · Largest remainder split"
    >
      {expenseModalDraft && (
        <AddExpenseForm
          key={draftKey}
          draft={expenseModalDraft}
          editingExpense={editingExpense}
        />
      )}
    </AdaptiveSheetModal>
  );
}
