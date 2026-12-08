import { describe, expect, it } from 'vitest';
import {
  computeNetBalances,
  computePairwiseDebts,
  parseRupeesToPaise,
  simplifyDebts,
  splitByBasisPoints,
  splitByShares,
  splitEqually,
} from './money';

describe('parseRupeesToPaise', () => {
  it('parses decimal and grouped rupee strings without floats', () => {
    expect(parseRupeesToPaise('1,23,456.50')).toBe(12345650);
    expect(parseRupeesToPaise('₹500')).toBe(50000);
    expect(parseRupeesToPaise('19.99')).toBe(1999);
    expect(parseRupeesToPaise('0')).toBeNull();
    expect(parseRupeesToPaise('-10')).toBeNull();
    expect(parseRupeesToPaise('12.345')).toBeNull();
  });
});

describe('largest-remainder split calculators', () => {
  it('splits 1000 paise equally 3 ways without losing a paisa', () => {
    const shares = splitEqually(1000, ['a', 'b', 'c']);
    expect(shares.map((s) => s.amountPaise)).toEqual([334, 333, 333]);
    expect(shares.reduce((acc, s) => acc + s.amountPaise, 0)).toBe(1000);
  });

  it('splits by basis points and shares with exact totals', () => {
    const bp = splitByBasisPoints(1001, [
      { memberId: 'a', basisPoints: 3334 },
      { memberId: 'b', basisPoints: 3333 },
      { memberId: 'c', basisPoints: 3333 },
    ]);
    expect(bp.reduce((acc, s) => acc + s.amountPaise, 0)).toBe(1001);

    const sh = splitByShares(315000, [
      { memberId: 'a', shares: 2 },
      { memberId: 'b', shares: 1 },
      { memberId: 'c', shares: 1 },
      { memberId: 'd', shares: 1 },
    ]);
    expect(sh.map((s) => s.amountPaise)).toEqual([126000, 63000, 63000, 63000]);
  });
});

describe('balances and debt simplification', () => {
  it('maintains zero-sum balances and brings every balance to zero after simplified payments', () => {
    const memberIds = ['a', 'b', 'c', 'd'];
    const expenses = [
      {
        totalPaise: 12000,
        payers: [
          { memberId: 'a', amountPaise: 8000 },
          { memberId: 'b', amountPaise: 4000 },
        ],
        splits: splitEqually(12000, memberIds),
      },
      {
        totalPaise: 5000,
        payers: [{ memberId: 'c', amountPaise: 5000 }],
        splits: [
          { memberId: 'a', amountPaise: 2500 },
          { memberId: 'd', amountPaise: 2500 },
        ],
      },
    ];
    const settlements = [{ fromMemberId: 'd', toMemberId: 'a', amountPaise: 1000 }];

    const net = computeNetBalances({ memberIds, expenses, settlements });
    const sum = Array.from(net.values()).reduce((acc, v) => acc + v, 0);
    expect(sum).toBe(0);

    const simplified = simplifyDebts(net);
    expect(simplified.length).toBeLessThanOrEqual(memberIds.length - 1);

    const after = computeNetBalances({
      memberIds,
      expenses,
      settlements: [...settlements, ...simplified],
    });
    for (const balance of after.values()) {
      expect(balance).toBe(0);
    }

    const pairwise = computePairwiseDebts({ expenses, settlements });
    expect(pairwise.length).toBeGreaterThan(0);
  });
});
