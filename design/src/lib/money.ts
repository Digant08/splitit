/**
 * Integer-paise money arithmetic and debt simplification utilities.
 * Never uses floating-point math on currency values.
 */

export interface PayerShare {
  memberId: string;
  amountPaise: number;
}

export interface SplitShare {
  memberId: string;
  amountPaise: number;
}

export interface SettlementTx {
  fromMemberId: string;
  toMemberId: string;
  amountPaise: number;
}

/**
 * Parses a decimal Rupee string (e.g. "1234.50" or "500") into integer paise
 * using pure string digit slicing (no floats). Returns null when invalid or <= 0.
 */
export function parseRupeesToPaise(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, '').replace(/^₹/, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }
  const [wholePart = '0', fracPart = ''] = cleaned.split('.');
  const rupees = Number.parseInt(wholePart, 10);
  const paise = Number.parseInt(fracPart.padEnd(2, '0'), 10);
  const total = rupees * 100 + paise;
  if (!Number.isSafeInteger(total) || total <= 0) {
    return null;
  }
  return total;
}

/**
 * Largest-remainder proportional integer distribution.
 * Guarantees sum(allocations) === totalPaise without creating or losing a paisa.
 */
export function distributeByWeights(
  totalPaise: number,
  entries: Array<{ memberId: string; weight: number }>
): SplitShare[] {
  if (!Number.isSafeInteger(totalPaise) || totalPaise <= 0) {
    throw new RangeError('totalPaise must be a positive safe integer');
  }
  const positive = entries.filter((e) => e.weight > 0);
  if (positive.length === 0) {
    throw new RangeError('At least one member must have a positive weight');
  }
  const totalWeight = positive.reduce((sum, e) => sum + e.weight, 0);

  const floors = positive.map((entry, idx) => {
    const numerator = BigInt(totalPaise) * BigInt(entry.weight);
    const denom = BigInt(totalWeight);
    const base = Number(numerator / denom);
    const remainder = numerator % denom;
    return {
      memberId: entry.memberId,
      base,
      remainder,
      idx,
    };
  });

  const allocated = floors.reduce((sum, item) => sum + item.base, 0);
  let leftover = totalPaise - allocated;

  const sortedByRemainder = [...floors].sort((a, b) => {
    if (b.remainder > a.remainder) return 1;
    if (b.remainder < a.remainder) return -1;
    return a.idx - b.idx;
  });

  const extras = new Map<string, number>();
  for (const item of sortedByRemainder) {
    if (leftover <= 0) break;
    extras.set(item.memberId, 1);
    leftover -= 1;
  }

  return floors.map((item) => ({
    memberId: item.memberId,
    amountPaise: item.base + (extras.get(item.memberId) ?? 0),
  }));
}

export function splitEqually(totalPaise: number, memberIds: string[]): SplitShare[] {
  return distributeByWeights(
    totalPaise,
    memberIds.map((memberId) => ({ memberId, weight: 1 }))
  );
}

/**
 * Splits by percentage using integer basis points (0.01% = 1 bp, total = 10_000 bp)
 * so decimal percentages like 33.33% never require floats.
 */
export function splitByBasisPoints(
  totalPaise: number,
  entries: Array<{ memberId: string; basisPoints: number }>
): SplitShare[] {
  const sumBp = entries.reduce((sum, e) => sum + e.basisPoints, 0);
  if (sumBp !== 10_000) {
    throw new RangeError(`Percentages must sum to 100.00% (got ${sumBp / 100}%)`);
  }
  return distributeByWeights(
    totalPaise,
    entries.map((e) => ({ memberId: e.memberId, weight: e.basisPoints }))
  );
}

export function splitByShares(
  totalPaise: number,
  entries: Array<{ memberId: string; shares: number }>
): SplitShare[] {
  return distributeByWeights(
    totalPaise,
    entries.map((e) => ({ memberId: e.memberId, weight: e.shares }))
  );
}

/**
 * Computes net integer-paise balance per member from active (non-deleted) expenses
 * and settlement records. Positive = owed to member; negative = member owes.
 */
export function computeNetBalances(params: {
  memberIds: string[];
  expenses: Array<{
    deletedAt?: string | null;
    payers: PayerShare[];
    splits: SplitShare[];
  }>;
  settlements: Array<{
    fromMemberId: string;
    toMemberId: string;
    amountPaise: number;
  }>;
}): Map<string, number> {
  const net = new Map<string, number>();
  for (const id of params.memberIds) {
    net.set(id, 0);
  }

  for (const exp of params.expenses) {
    if (exp.deletedAt) continue;
    for (const payer of exp.payers) {
      net.set(payer.memberId, (net.get(payer.memberId) ?? 0) + payer.amountPaise);
    }
    for (const split of exp.splits) {
      net.set(split.memberId, (net.get(split.memberId) ?? 0) - split.amountPaise);
    }
  }

  for (const s of params.settlements) {
    // Paying a debt increases the payer's net standing and reduces receiver's owed amount
    net.set(s.fromMemberId, (net.get(s.fromMemberId) ?? 0) + s.amountPaise);
    net.set(s.toMemberId, (net.get(s.toMemberId) ?? 0) - s.amountPaise);
  }

  return net;
}

/**
 * Greedy largest-creditor / largest-debtor matching producing at most (n - 1) transfers.
 */
export function simplifyDebts(balances: Map<string, number>): SettlementTx[] {
  const creditors: Array<{ memberId: string; amount: number }> = [];
  const debtors: Array<{ memberId: string; amount: number }> = [];

  for (const [memberId, balance] of balances.entries()) {
    if (balance > 0) {
      creditors.push({ memberId, amount: balance });
    } else if (balance < 0) {
      debtors.push({ memberId, amount: -balance });
    }
  }

  const transfers: SettlementTx[] = [];

  while (creditors.length > 0 && debtors.length > 0) {
    creditors.sort((a, b) => b.amount - a.amount || a.memberId.localeCompare(b.memberId));
    debtors.sort((a, b) => b.amount - a.amount || a.memberId.localeCompare(b.memberId));

    const creditor = creditors[0]!;
    const debtor = debtors[0]!;
    const settleAmount = Math.min(creditor.amount, debtor.amount);

    transfers.push({
      fromMemberId: debtor.memberId,
      toMemberId: creditor.memberId,
      amountPaise: settleAmount,
    });

    creditor.amount -= settleAmount;
    debtor.amount -= settleAmount;

    if (creditor.amount === 0) creditors.shift();
    if (debtor.amount === 0) debtors.shift();
  }

  return transfers;
}

/**
 * Computes direct pairwise debts without multi-party simplification.
 */
export function computePairwiseDebts(params: {
  expenses: Array<{
    deletedAt?: string | null;
    totalPaise: number;
    payers: PayerShare[];
    splits: SplitShare[];
  }>;
  settlements: Array<{
    fromMemberId: string;
    toMemberId: string;
    amountPaise: number;
  }>;
}): SettlementTx[] {
  // Directed map key: "from->to"
  const pairNet = new Map<string, number>();

  const addFlow = (from: string, to: string, amount: number) => {
    if (from === to || amount === 0) return;
    const [a, b] = from < to ? [from, to] : [to, from];
    const key = `${a}|${b}`;
    const signed = from < to ? amount : -amount;
    pairNet.set(key, (pairNet.get(key) ?? 0) + signed);
  };

  for (const exp of params.expenses) {
    if (exp.deletedAt) continue;
    // Attribute each debtor's split proportionally to payers using largest remainder
    const payerWeights = exp.payers.map((p) => ({
      memberId: p.memberId,
      weight: p.amountPaise,
    }));
    for (const split of exp.splits) {
      if (split.amountPaise <= 0) continue;
      const owedByPayer = distributeByWeights(split.amountPaise, payerWeights);
      for (const share of owedByPayer) {
        addFlow(split.memberId, share.memberId, share.amountPaise);
      }
    }
  }

  for (const s of params.settlements) {
    // Settlement reduces from->to debt, equivalent to adding flow to->from
    addFlow(s.toMemberId, s.fromMemberId, s.amountPaise);
  }

  const result: SettlementTx[] = [];
  for (const [key, signedAmount] of pairNet.entries()) {
    if (signedAmount === 0) continue;
    const [a = '', b = ''] = key.split('|');
    if (signedAmount > 0) {
      result.push({ fromMemberId: a, toMemberId: b, amountPaise: signedAmount });
    } else {
      result.push({ fromMemberId: b, toMemberId: a, amountPaise: -signedAmount });
    }
  }
  return result.sort((x, y) => y.amountPaise - x.amountPaise);
}
