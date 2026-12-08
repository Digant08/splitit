const IN_INTEGER_FORMATTER = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const IST_DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

const IST_FULL_DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

/**
 * Formats integer paise into Indian Rupee notation (e.g. 12345650 -> "₹1,23,456.50")
 * without performing floating-point division on money values.
 */
export function formatINR(paise: number, options?: { showPlus?: boolean }): string {
  if (!Number.isSafeInteger(paise)) {
    throw new RangeError(`Expected safe integer paise, received: ${paise}`);
  }

  const isNegative = paise < 0;
  const absPaise = Math.abs(paise);
  const wholeRupees = Math.floor(absPaise / 100);
  const remainderPaise = absPaise % 100;

  const groupedRupees = IN_INTEGER_FORMATTER.format(wholeRupees);
  const formattedAbs = `₹${groupedRupees}.${String(remainderPaise).padStart(2, '0')}`;

  if (isNegative) {
    return `-${formattedAbs}`;
  }
  if (options?.showPlus && paise > 0) {
    return `+${formattedAbs}`;
  }
  return formattedAbs;
}

/**
 * Converts integer paise to plain decimal rupee text ("1840.00") for UPI deep links.
 */
export function paiseToUpiAmount(paise: number): string {
  if (!Number.isSafeInteger(paise) || paise <= 0) {
    throw new RangeError(`UPI amount must be positive integer paise, received: ${paise}`);
  }
  const wholeRupees = Math.floor(paise / 100);
  const remainderPaise = paise % 100;
  return `${wholeRupees}.${String(remainderPaise).padStart(2, '0')}`;
}

/**
 * Builds an NPCI-compatible upi://pay deep link from integer paise.
 */
export function buildUpiDeepLink(params: {
  payeeVpa: string;
  payeeName: string;
  amountPaise: number;
  note: string;
}): string {
  const query = new URLSearchParams({
    pa: params.payeeVpa,
    pn: params.payeeName,
    am: paiseToUpiAmount(params.amountPaise),
    cu: 'INR',
    tn: params.note,
  });
  return `upi://pay?${query.toString()}`;
}

/**
 * Formats a UTC ISO timestamp in Asia/Kolkata (IST).
 */
export function formatISTDateTime(utcIso: string, includeYear = false): string {
  const date = new Date(utcIso);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid UTC ISO timestamp: ${utcIso}`);
  }
  const formatted = includeYear
    ? IST_FULL_DATE_TIME_FORMATTER.format(date)
    : IST_DATE_TIME_FORMATTER.format(date);
  return `${formatted.replace(/\bam\b/i, 'AM').replace(/\bpm\b/i, 'PM')} IST`;
}
