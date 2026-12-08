import { describe, expect, it } from 'vitest';
import { GROUP_DETAIL, SETTLE_UP_PLAN } from '../data/mockData';
import {
  buildUpiDeepLink,
  formatINR,
  formatISTDateTime,
  paiseToUpiAmount,
} from './format';

describe('formatINR', () => {
  it('formats integer paise with Indian digit grouping', () => {
    expect(formatINR(12345650)).toBe('₹1,23,456.50');
    expect(formatINR(482000, { showPlus: true })).toBe('+₹4,820.00');
    expect(formatINR(-142000)).toBe('-₹1,420.00');
    expect(formatINR(0)).toBe('₹0.00');
    expect(formatINR(5)).toBe('₹0.05');
  });

  it('rejects non-integer float inputs', () => {
    expect(() => formatINR(123.45)).toThrow(RangeError);
  });
});

describe('UPI helpers', () => {
  it('formats paise without floats and builds valid UPI deep links', () => {
    expect(paiseToUpiAmount(184000)).toBe('1840.00');
    const link = buildUpiDeepLink({
      payeeVpa: 'aarav@okaxis',
      payeeName: 'Aarav Mehta',
      amountPaise: 184000,
      note: 'Goa villa',
    });
    expect(link.startsWith('upi://pay?')).toBe(true);
    const parsed = new URL(link);
    expect(parsed.searchParams.get('pa')).toBe('aarav@okaxis');
    expect(parsed.searchParams.get('am')).toBe('1840.00');
    expect(parsed.searchParams.get('cu')).toBe('INR');
  });
});

describe('formatISTDateTime', () => {
  it('formats UTC ISO timestamp in IST (Asia/Kolkata)', () => {
    const formatted = formatISTDateTime('2026-12-08T05:50:00Z');
    expect(formatted).toContain('08 Dec');
    expect(formatted).toContain('11:20 AM IST');
  });
});

describe('dummy data money invariants', () => {
  it('maintains zero-sum group balances and exact settlement clearance', () => {
    const netSum = GROUP_DETAIL.standings.reduce((acc, row) => acc + row.netPaise, 0);
    expect(netSum).toBe(0);

    const simulated = new Map<string, number>();
    for (const row of GROUP_DETAIL.standings) {
      simulated.set(row.memberId, row.netPaise);
    }
    for (const tx of SETTLE_UP_PLAN.suggestions) {
      simulated.set(
        tx.fromMemberId,
        (simulated.get(tx.fromMemberId) ?? 0) + tx.amountPaise
      );
      simulated.set(tx.toMemberId, (simulated.get(tx.toMemberId) ?? 0) - tx.amountPaise);
    }
    for (const remaining of simulated.values()) {
      expect(remaining).toBe(0);
    }
  });
});
