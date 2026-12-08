export type DesignDirection = 'a' | 'b' | 'c';
export type ScreenId = 'dashboard' | 'group' | 'settle';
export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';
export type SplitType = 'Equal' | 'Exact' | 'Shares' | 'Percent';
export type GroupKind = 'Trip' | 'Room' | 'Mess' | 'Club';

export interface MemberProfile {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  upiId: string;
  isCurrentUser?: boolean;
  avatarHue: 'mint' | 'sky' | 'amber' | 'violet' | 'coral';
}

export interface GroupPreview {
  id: string;
  name: string;
  kind: GroupKind;
  memberCount: number;
  totalSpendPaise: number;
  /** Positive = user is owed; negative = user owes */
  userNetPaise: number;
  lastUpdatedLabel: string;
  memberInitials: string[];
}

export interface FriendBalancePreview {
  id: string;
  name: string;
  initials: string;
  context: string;
  /** Positive = friend owes user; negative = user owes friend */
  netPaise: number;
}

export interface ActivitySnippet {
  id: string;
  title: string;
  subtitle: string;
  amountPaise: number;
  tone: 'owed' | 'owe' | 'settled';
  utcIso: string;
}

export interface GroupExpenseItem {
  id: string;
  title: string;
  category: 'Stay' | 'Food' | 'Travel' | 'Other';
  totalPaise: number;
  payersLabel: string;
  isMultiPayer?: boolean;
  splitType: SplitType;
  splitSummary: string;
  /** Positive = user lent; negative = user borrowed */
  userDeltaPaise: number;
  utcIso: string;
  commentCount: number;
  notes?: string;
}

export interface GroupMemberStanding {
  memberId: string;
  netPaise: number;
}

export interface SuggestedSettlement {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  amountPaise: number;
  reasonNote: string;
}

export interface SettlementRecord {
  id: string;
  fromName: string;
  toName: string;
  amountPaise: number;
  method: 'UPI' | 'Cash';
  note: string;
  utcIso: string;
}

export const CURRENT_USER: MemberProfile = {
  id: 'u-aarav',
  name: 'Aarav Mehta',
  shortName: 'Aarav (You)',
  initials: 'AM',
  upiId: 'aarav@okaxis',
  isCurrentUser: true,
  avatarHue: 'mint',
};

export const GOA_MEMBERS: MemberProfile[] = [
  CURRENT_USER,
  {
    id: 'u-rohan',
    name: 'Rohan Sharma',
    shortName: 'Rohan',
    initials: 'RS',
    upiId: 'rohan.sharma@oksbi',
    avatarHue: 'sky',
  },
  {
    id: 'u-priya',
    name: 'Priya Nair',
    shortName: 'Priya',
    initials: 'PN',
    upiId: 'priyanair@okicici',
    avatarHue: 'violet',
  },
  {
    id: 'u-kabir',
    name: 'Kabir Verma',
    shortName: 'Kabir',
    initials: 'KV',
    upiId: 'kabirv@okhdfc',
    avatarHue: 'amber',
  },
  {
    id: 'u-meera',
    name: 'Meera Iyer',
    shortName: 'Meera',
    initials: 'MI',
    upiId: 'meeraiyer@ybl',
    avatarHue: 'coral',
  },
];

export const DASHBOARD_SUMMARY = {
  owedToUserPaise: 745000, // ₹7,450.00
  userOwesPaise: 263000, // ₹2,630.00
  netBalancePaise: 482000, // +₹4,820.00
};

export const DASHBOARD_GROUPS: GroupPreview[] = [
  {
    id: 'g-goa',
    name: "Goa Sem-Break '26",
    kind: 'Trip',
    memberCount: 5,
    totalSpendPaise: 2664000,
    userNetPaise: 324000,
    lastUpdatedLabel: 'Updated 25m ago',
    memberInitials: ['AM', 'RS', 'PN', 'KV', 'MI'],
  },
  {
    id: 'g-room',
    name: 'Hostel Wing B · 304',
    kind: 'Room',
    memberCount: 4,
    totalSpendPaise: 1428000,
    userNetPaise: 196000,
    lastUpdatedLabel: 'Wi-Fi & electricity',
    memberInitials: ['AM', 'RS', 'KV', 'SD'],
  },
  {
    id: 'g-mess',
    name: 'Mess & Tapri Club',
    kind: 'Mess',
    memberCount: 6,
    totalSpendPaise: 1980000,
    userNetPaise: -142000,
    lastUpdatedLabel: 'Monthly tiffin cycle',
    memberInitials: ['AM', 'PN', 'MI', 'AK'],
  },
  {
    id: 'g-club',
    name: 'Robotics Fest Stall',
    kind: 'Club',
    memberCount: 5,
    totalSpendPaise: 965000,
    userNetPaise: 104000,
    lastUpdatedLabel: 'Hardware & print run',
    memberInitials: ['AM', 'RS', 'PN', 'VS'],
  },
];

export const OUTSIDE_GROUP_FRIENDS: FriendBalancePreview[] = [
  {
    id: 'f-rohan',
    name: 'Rohan Sharma',
    initials: 'RS',
    context: 'Late night auto & cutting chai (1:1)',
    netPaise: -121000,
  },
  {
    id: 'f-ananya',
    name: 'Ananya Rao',
    initials: 'AR',
    context: 'Concert pass reimbursement (1:1)',
    netPaise: 121000,
  },
];

export const RECENT_ACTIVITY: ActivitySnippet[] = [
  {
    id: 'act-1',
    title: 'Anjuna Beach Villa (2 nights)',
    subtitle: "Goa Sem-Break '26 · Aarav & Rohan paid",
    amountPaise: 360000,
    tone: 'owed',
    utcIso: '2026-12-08T05:50:00Z',
  },
  {
    id: 'act-2',
    title: 'Rohan settled with Priya',
    subtitle: "Goa Sem-Break '26 · UPI payment recorded",
    amountPaise: 120000,
    tone: 'settled',
    utcIso: '2026-12-07T14:45:00Z',
  },
  {
    id: 'act-3',
    title: 'Swiggy Midnight Biryani',
    subtitle: 'Mess & Tapri Club · Dev paid ₹1,440.00',
    amountPaise: -36000,
    tone: 'owe',
    utcIso: '2026-12-07T18:10:00Z',
  },
];

export const GROUP_DETAIL = {
  id: 'g-goa',
  name: "Goa Sem-Break '26",
  kind: 'Trip' as GroupKind,
  totalSpendPaise: 2664000,
  userSharePaise: 510000,
  userNetPaise: 324000,
  simplifyDebts: true,
  expenses: [
    {
      id: 'exp-1',
      title: 'Anjuna Beach Villa (2 nights)',
      category: 'Stay',
      totalPaise: 1800000,
      payersLabel: 'Aarav & Rohan paid',
      isMultiPayer: true,
      splitType: 'Equal',
      splitSummary: 'Equal · 5 ways (₹3,600.00 each)',
      userDeltaPaise: 360000,
      utcIso: '2026-12-08T05:50:00Z',
      commentCount: 3,
      notes: 'Advance deposit split evenly across the room',
    },
    {
      id: 'exp-2',
      title: 'Thalassa Sunset Dinner',
      category: 'Food',
      totalPaise: 485000,
      payersLabel: 'Priya paid',
      splitType: 'Exact',
      splitSummary: 'Exact · custom itemised amounts',
      userDeltaPaise: -98000,
      utcIso: '2026-12-07T17:15:00Z',
      commentCount: 2,
    },
    {
      id: 'exp-3',
      title: 'Scooter Rentals (3 Activas + Fuel)',
      category: 'Travel',
      totalPaise: 315000,
      payersLabel: 'Aarav paid',
      splitType: 'Shares',
      splitSummary: 'Shares · 2:1:1:1 across riders',
      userDeltaPaise: 189000,
      utcIso: '2026-12-07T03:45:00Z',
      commentCount: 1,
    },
    {
      id: 'exp-4',
      title: 'Margao Train Snacks & Chai',
      category: 'Food',
      totalPaise: 64000,
      payersLabel: 'Kabir paid',
      splitType: 'Percent',
      splitSummary: 'Percent · 25% × 4 (largest remainder)',
      userDeltaPaise: -16000,
      utcIso: '2026-12-06T13:00:00Z',
      commentCount: 0,
    },
  ] satisfies GroupExpenseItem[],
  standings: [
    { memberId: 'u-aarav', netPaise: 324000 },
    { memberId: 'u-priya', netPaise: 95000 },
    { memberId: 'u-rohan', netPaise: -95000 },
    { memberId: 'u-kabir', netPaise: -184000 },
    { memberId: 'u-meera', netPaise: -140000 },
  ] satisfies GroupMemberStanding[],
};

export const SETTLE_UP_PLAN = {
  pairwiseCount: 6,
  simplifiedCount: 3,
  suggestions: [
    {
      id: 'set-1',
      fromMemberId: 'u-kabir',
      toMemberId: 'u-aarav',
      amountPaise: 184000,
      reasonNote: 'Goa villa + scooter balance',
    },
    {
      id: 'set-2',
      fromMemberId: 'u-meera',
      toMemberId: 'u-aarav',
      amountPaise: 140000,
      reasonNote: 'Goa villa share',
    },
    {
      id: 'set-3',
      fromMemberId: 'u-rohan',
      toMemberId: 'u-priya',
      amountPaise: 95000,
      reasonNote: 'Sunset dinner balance',
    },
  ] satisfies SuggestedSettlement[],
  recentSettlements: [
    {
      id: 'rec-1',
      fromName: 'Rohan Sharma',
      toName: 'Priya Nair',
      amountPaise: 120000,
      method: 'UPI',
      note: 'Partial dinner settle',
      utcIso: '2026-12-07T14:45:00Z',
    },
    {
      id: 'rec-2',
      fromName: 'Meera Iyer',
      toName: 'Kabir Verma',
      amountPaise: 45000,
      method: 'Cash',
      note: 'Ferry ticket cash',
      utcIso: '2026-12-06T10:15:00Z',
    },
  ] satisfies SettlementRecord[],
};

export function findMember(id: string): MemberProfile {
  return GOA_MEMBERS.find((member) => member.id === id) ?? CURRENT_USER;
}
