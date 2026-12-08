import type { PayerShare, SplitShare } from '../lib/money';

export type GroupType = 'Room' | 'Trip' | 'Mess' | 'Club' | 'Other';
export type ExpenseCategory = 'Food' | 'Stay' | 'Travel' | 'Mess' | 'Utilities' | 'Other';
export type SplitMode = 'Equal' | 'Exact' | 'Percent' | 'Shares';
export type ScreenPreviewState = 'live' | 'loading' | 'empty' | 'error';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  upiId: string;
  initials: string;
  hue: 'mint' | 'sky' | 'amber' | 'violet' | 'coral';
  avatarSource: 'initials' | 'google';
  role?: 'admin' | 'member';
}

export interface GroupInvite {
  code: string;
  expiresAtIso: string;
  revoked: boolean;
}

export interface PrototypeGroup {
  id: string;
  name: string;
  type: GroupType;
  memberIds: string[];
  adminIds: string[];
  simplifyDebts: boolean;
  archived: boolean;
  invite: GroupInvite;
  createdAtIso: string;
}

export interface ExpenseComment {
  id: string;
  authorId: string;
  body: string;
  createdAtIso: string;
}

export interface PrototypeExpense {
  id: string;
  /** Group ID or null for 1:1 friend expense */
  groupId: string | null;
  /** When groupId is null, holds the 2 friend IDs */
  participantIds: string[];
  title: string;
  category: ExpenseCategory;
  totalPaise: number;
  payers: PayerShare[];
  splitMode: SplitMode;
  splits: SplitShare[];
  notes: string;
  receiptName?: string;
  utcIso: string;
  deletedAtIso: string | null;
  comments: ExpenseComment[];
}

export interface PrototypeSettlement {
  id: string;
  groupId: string | null;
  fromMemberId: string;
  toMemberId: string;
  amountPaise: number;
  method: 'UPI' | 'Cash';
  note: string;
  utcIso: string;
}

export interface ActivityEntry {
  id: string;
  kind: 'expense' | 'settlement' | 'comment' | 'group' | 'deleted';
  title: string;
  subtitle: string;
  amountPaise?: number;
  utcIso: string;
  targetPath: string;
  unread?: boolean;
}

export const INITIAL_USER: UserProfile = {
  id: 'u-aarav',
  name: 'Aarav Mehta',
  email: 'aarav.mehta@iitb.ac.in',
  upiId: 'aarav@okaxis',
  initials: 'AM',
  hue: 'mint',
  avatarSource: 'google',
};

export const DIRECTORY_MEMBERS: UserProfile[] = [
  INITIAL_USER,
  {
    id: 'u-rohan',
    name: 'Rohan Sharma',
    email: 'rohan.s@iitb.ac.in',
    upiId: 'rohan.sharma@oksbi',
    initials: 'RS',
    hue: 'sky',
    avatarSource: 'initials',
  },
  {
    id: 'u-priya',
    name: 'Priya Nair',
    email: 'priya.n@iitb.ac.in',
    upiId: 'priyanair@okicici',
    initials: 'PN',
    hue: 'violet',
    avatarSource: 'initials',
  },
  {
    id: 'u-kabir',
    name: 'Kabir Verma',
    email: 'kabir.v@iitb.ac.in',
    upiId: 'kabirv@okhdfc',
    initials: 'KV',
    hue: 'amber',
    avatarSource: 'initials',
  },
  {
    id: 'u-meera',
    name: 'Meera Iyer',
    email: 'meera.i@iitb.ac.in',
    upiId: 'meeraiyer@ybl',
    initials: 'MI',
    hue: 'coral',
    avatarSource: 'initials',
  },
  {
    id: 'u-siddharth',
    name: 'Siddharth Das',
    email: 'sid.das@iitb.ac.in',
    upiId: 'siddas@okaxis',
    initials: 'SD',
    hue: 'sky',
    avatarSource: 'initials',
  },
  {
    id: 'u-ananya',
    name: 'Ananya Rao',
    email: 'ananya.r@iitb.ac.in',
    upiId: 'ananyarao@oksbi',
    initials: 'AR',
    hue: 'violet',
    avatarSource: 'initials',
  },
];

export const INITIAL_GROUPS: PrototypeGroup[] = [
  {
    id: 'g-goa',
    name: "Goa Sem-Break '26",
    type: 'Trip',
    memberIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-kabir', 'u-meera'],
    adminIds: ['u-aarav', 'u-priya'],
    simplifyDebts: true,
    archived: false,
    invite: {
      code: 'GOA-26-MINT',
      expiresAtIso: '2026-12-15T18:29:00Z',
      revoked: false,
    },
    createdAtIso: '2026-12-01T10:00:00Z',
  },
  {
    id: 'g-room',
    name: 'Hostel Wing B · 304',
    type: 'Room',
    memberIds: ['u-aarav', 'u-rohan', 'u-kabir', 'u-siddharth'],
    adminIds: ['u-aarav'],
    simplifyDebts: true,
    archived: false,
    invite: {
      code: 'ROOM-304-B',
      expiresAtIso: '2026-12-20T18:29:00Z',
      revoked: false,
    },
    createdAtIso: '2026-11-12T09:00:00Z',
  },
  {
    id: 'g-mess',
    name: 'Mess & Tapri Club',
    type: 'Mess',
    memberIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-meera'],
    adminIds: ['u-priya'],
    simplifyDebts: true,
    archived: false,
    invite: {
      code: 'TAPRI-CHAI-9',
      expiresAtIso: '2026-12-18T18:29:00Z',
      revoked: false,
    },
    createdAtIso: '2026-11-20T14:00:00Z',
  },
  {
    id: 'g-club',
    name: 'Robotics Fest Stall',
    type: 'Club',
    memberIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-siddharth'],
    adminIds: ['u-aarav'],
    simplifyDebts: true,
    archived: false,
    invite: {
      code: 'ROBO-FEST-26',
      expiresAtIso: '2026-12-25T18:29:00Z',
      revoked: false,
    },
    createdAtIso: '2026-11-25T11:30:00Z',
  },
  {
    id: 'g-manali',
    name: "Manali Winter Trek '25",
    type: 'Trip',
    memberIds: ['u-aarav', 'u-rohan', 'u-kabir', 'u-meera'],
    adminIds: ['u-aarav'],
    simplifyDebts: true,
    archived: true,
    invite: {
      code: 'MANALI-25',
      expiresAtIso: '2025-12-30T18:29:00Z',
      revoked: true,
    },
    createdAtIso: '2025-12-10T08:00:00Z',
  },
];

export const INITIAL_EXPENSES: PrototypeExpense[] = [
  {
    id: 'exp-villa',
    groupId: 'g-goa',
    participantIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-kabir', 'u-meera'],
    title: 'Anjuna Beach Villa (2 nights)',
    category: 'Stay',
    totalPaise: 1800000,
    payers: [
      { memberId: 'u-aarav', amountPaise: 1100000 },
      { memberId: 'u-rohan', amountPaise: 700000 },
    ],
    splitMode: 'Equal',
    splits: [
      { memberId: 'u-aarav', amountPaise: 360000 },
      { memberId: 'u-rohan', amountPaise: 360000 },
      { memberId: 'u-priya', amountPaise: 360000 },
      { memberId: 'u-kabir', amountPaise: 360000 },
      { memberId: 'u-meera', amountPaise: 360000 },
    ],
    notes: 'Booking advance + check-in balance paid via UPI.',
    receiptName: 'anjuna_villa_invoice.jpg',
    utcIso: '2026-12-08T05:50:00Z',
    deletedAtIso: null,
    comments: [
      {
        id: 'c-1',
        authorId: 'u-rohan',
        body: 'I covered ₹7,000 at check-in, Aarav paid the ₹11,000 advance.',
        createdAtIso: '2026-12-08T06:05:00Z',
      },
      {
        id: 'c-2',
        authorId: 'u-priya',
        body: 'Got it, looks clean! Uploading the security deposit return later.',
        createdAtIso: '2026-12-08T06:12:00Z',
      },
    ],
  },
  {
    id: 'exp-dinner',
    groupId: 'g-goa',
    participantIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-kabir', 'u-meera'],
    title: 'Thalassa Sunset Dinner',
    category: 'Food',
    totalPaise: 485000,
    payers: [{ memberId: 'u-priya', amountPaise: 485000 }],
    splitMode: 'Exact',
    splits: [
      { memberId: 'u-aarav', amountPaise: 98000 },
      { memberId: 'u-rohan', amountPaise: 105000 },
      { memberId: 'u-priya', amountPaise: 92000 },
      { memberId: 'u-kabir', amountPaise: 100000 },
      { memberId: 'u-meera', amountPaise: 90000 },
    ],
    notes: 'Itemised main courses & mocktails with 5% service charge.',
    utcIso: '2026-12-07T17:15:00Z',
    deletedAtIso: null,
    comments: [
      {
        id: 'c-3',
        authorId: 'u-kabir',
        body: 'Checked my pasta + lime soda total, ₹1,000 exact is spot on.',
        createdAtIso: '2026-12-07T17:40:00Z',
      },
    ],
  },
  {
    id: 'exp-scooters',
    groupId: 'g-goa',
    participantIds: ['u-aarav', 'u-rohan', 'u-kabir', 'u-meera'],
    title: 'Scooter Rentals (3 Activas + Fuel)',
    category: 'Travel',
    totalPaise: 315000,
    payers: [{ memberId: 'u-aarav', amountPaise: 315000 }],
    splitMode: 'Shares',
    splits: [
      { memberId: 'u-aarav', amountPaise: 126000 },
      { memberId: 'u-rohan', amountPaise: 63000 },
      { memberId: 'u-kabir', amountPaise: 63000 },
      { memberId: 'u-meera', amountPaise: 63000 },
    ],
    notes: 'Priya rode solo on day 2; Aarav covered 2-day pillion share.',
    utcIso: '2026-12-07T03:45:00Z',
    deletedAtIso: null,
    comments: [],
  },
  {
    id: 'exp-snacks',
    groupId: 'g-goa',
    participantIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-meera'],
    title: 'Margao Train Snacks & Chai',
    category: 'Food',
    totalPaise: 64000,
    payers: [{ memberId: 'u-kabir', amountPaise: 64000 }],
    splitMode: 'Percent',
    splits: [
      { memberId: 'u-aarav', amountPaise: 16000 },
      { memberId: 'u-rohan', amountPaise: 16000 },
      { memberId: 'u-priya', amountPaise: 16000 },
      { memberId: 'u-meera', amountPaise: 16000 },
    ],
    notes: '25% each across the four tea drinkers.',
    utcIso: '2026-12-06T13:00:00Z',
    deletedAtIso: null,
    comments: [],
  },
  {
    id: 'exp-wifi',
    groupId: 'g-room',
    participantIds: ['u-aarav', 'u-rohan', 'u-kabir', 'u-siddharth'],
    title: 'ACT Fibernet + Electricity Bill',
    category: 'Utilities',
    totalPaise: 360000,
    payers: [{ memberId: 'u-aarav', amountPaise: 360000 }],
    splitMode: 'Equal',
    splits: [
      { memberId: 'u-aarav', amountPaise: 90000 },
      { memberId: 'u-rohan', amountPaise: 90000 },
      { memberId: 'u-kabir', amountPaise: 90000 },
      { memberId: 'u-siddharth', amountPaise: 90000 },
    ],
    notes: 'December hostel room broadband + AC meter.',
    utcIso: '2026-12-05T11:30:00Z',
    deletedAtIso: null,
    comments: [],
  },
  {
    id: 'exp-biryani',
    groupId: 'g-mess',
    participantIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-meera'],
    title: 'Swiggy Midnight Biryani',
    category: 'Mess',
    totalPaise: 144000,
    payers: [{ memberId: 'u-meera', amountPaise: 144000 }],
    splitMode: 'Equal',
    splits: [
      { memberId: 'u-aarav', amountPaise: 36000 },
      { memberId: 'u-rohan', amountPaise: 36000 },
      { memberId: 'u-priya', amountPaise: 36000 },
      { memberId: 'u-meera', amountPaise: 36000 },
    ],
    notes: 'Post-lab 1:30 AM order.',
    utcIso: '2026-12-07T18:10:00Z',
    deletedAtIso: null,
    comments: [],
  },
  {
    id: 'exp-tiffin',
    groupId: 'g-mess',
    participantIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-meera'],
    title: 'Monthly Tiffin Advance (Dec)',
    category: 'Mess',
    totalPaise: 424000,
    payers: [{ memberId: 'u-priya', amountPaise: 424000 }],
    splitMode: 'Equal',
    splits: [
      { memberId: 'u-aarav', amountPaise: 106000 },
      { memberId: 'u-rohan', amountPaise: 106000 },
      { memberId: 'u-priya', amountPaise: 106000 },
      { memberId: 'u-meera', amountPaise: 106000 },
    ],
    notes: 'Tiffin vendor monthly advance.',
    utcIso: '2026-12-02T07:00:00Z',
    deletedAtIso: null,
    comments: [],
  },
  {
    id: 'exp-robo',
    groupId: 'g-club',
    participantIds: ['u-aarav', 'u-rohan', 'u-priya', 'u-siddharth'],
    title: '3D Print Filament & Flex Banner',
    category: 'Other',
    totalPaise: 240000,
    payers: [{ memberId: 'u-aarav', amountPaise: 240000 }],
    splitMode: 'Equal',
    splits: [
      { memberId: 'u-aarav', amountPaise: 60000 },
      { memberId: 'u-rohan', amountPaise: 60000 },
      { memberId: 'u-priya', amountPaise: 60000 },
      { memberId: 'u-siddharth', amountPaise: 60000 },
    ],
    notes: 'Techfest stall hardware & booth print.',
    utcIso: '2026-12-04T09:15:00Z',
    deletedAtIso: null,
    comments: [],
  },
  {
    id: 'exp-manali',
    groupId: 'g-manali',
    participantIds: ['u-aarav', 'u-rohan', 'u-kabir', 'u-meera'],
    title: 'HRTC Volvo Bus Tickets',
    category: 'Travel',
    totalPaise: 400000,
    payers: [{ memberId: 'u-aarav', amountPaise: 400000 }],
    splitMode: 'Equal',
    splits: [
      { memberId: 'u-aarav', amountPaise: 100000 },
      { memberId: 'u-rohan', amountPaise: 100000 },
      { memberId: 'u-kabir', amountPaise: 100000 },
      { memberId: 'u-meera', amountPaise: 100000 },
    ],
    notes: 'Cleared and archived.',
    utcIso: '2025-12-12T10:00:00Z',
    deletedAtIso: null,
    comments: [],
  },
  // 1:1 Outside-group friend expenses
  {
    id: 'exp-friend-rohan',
    groupId: null,
    participantIds: ['u-aarav', 'u-rohan'],
    title: 'Late Night Auto & Cutting Chai',
    category: 'Food',
    totalPaise: 242000,
    payers: [{ memberId: 'u-rohan', amountPaise: 242000 }],
    splitMode: 'Equal',
    splits: [
      { memberId: 'u-aarav', amountPaise: 121000 },
      { memberId: 'u-rohan', amountPaise: 121000 },
    ],
    notes: '1:1 station ride & tapri snacks.',
    utcIso: '2026-12-06T19:15:00Z',
    deletedAtIso: null,
    comments: [],
  },
  {
    id: 'exp-friend-ananya',
    groupId: null,
    participantIds: ['u-aarav', 'u-ananya'],
    title: 'Mood Indigo Concert Pass',
    category: 'Other',
    totalPaise: 242000,
    payers: [{ memberId: 'u-aarav', amountPaise: 242000 }],
    splitMode: 'Equal',
    splits: [
      { memberId: 'u-aarav', amountPaise: 121000 },
      { memberId: 'u-ananya', amountPaise: 121000 },
    ],
    notes: '1:1 ticket split.',
    utcIso: '2026-12-03T12:00:00Z',
    deletedAtIso: null,
    comments: [],
  },
];

export const INITIAL_SETTLEMENTS: PrototypeSettlement[] = [
  {
    id: 'stl-1',
    groupId: 'g-goa',
    fromMemberId: 'u-rohan',
    toMemberId: 'u-priya',
    amountPaise: 120000,
    method: 'UPI',
    note: 'Partial dinner settle',
    utcIso: '2026-12-07T14:45:00Z',
  },
  {
    id: 'stl-2',
    groupId: 'g-goa',
    fromMemberId: 'u-meera',
    toMemberId: 'u-kabir',
    amountPaise: 45000,
    method: 'Cash',
    note: 'Ferry ticket cash',
    utcIso: '2026-12-06T10:15:00Z',
  },
  {
    id: 'stl-manali-1',
    groupId: 'g-manali',
    fromMemberId: 'u-rohan',
    toMemberId: 'u-aarav',
    amountPaise: 100000,
    method: 'UPI',
    note: 'Bus settle',
    utcIso: '2025-12-15T10:00:00Z',
  },
  {
    id: 'stl-manali-2',
    groupId: 'g-manali',
    fromMemberId: 'u-kabir',
    toMemberId: 'u-aarav',
    amountPaise: 100000,
    method: 'UPI',
    note: 'Bus settle',
    utcIso: '2025-12-15T10:05:00Z',
  },
  {
    id: 'stl-manali-3',
    groupId: 'g-manali',
    fromMemberId: 'u-meera',
    toMemberId: 'u-aarav',
    amountPaise: 100000,
    method: 'Cash',
    note: 'Bus settle',
    utcIso: '2025-12-15T10:10:00Z',
  },
];

export const INITIAL_ACTIVITY: ActivityEntry[] = [
  {
    id: 'act-1',
    kind: 'expense',
    title: 'Aarav & Rohan added "Anjuna Beach Villa (2 nights)"',
    subtitle: "Goa Sem-Break '26 · ₹18,000.00 split equally",
    amountPaise: 1800000,
    utcIso: '2026-12-08T05:50:00Z',
    targetPath: '/expenses/exp-villa',
    unread: true,
  },
  {
    id: 'act-2',
    kind: 'comment',
    title: 'Priya commented on "Anjuna Beach Villa (2 nights)"',
    subtitle: '"Got it, looks clean! Uploading the security deposit return later."',
    utcIso: '2026-12-08T06:12:00Z',
    targetPath: '/expenses/exp-villa',
    unread: true,
  },
  {
    id: 'act-3',
    kind: 'expense',
    title: 'Meera added "Swiggy Midnight Biryani"',
    subtitle: 'Mess & Tapri Club · ₹1,440.00 (you owe ₹360.00)',
    amountPaise: 144000,
    utcIso: '2026-12-07T18:10:00Z',
    targetPath: '/expenses/exp-biryani',
    unread: false,
  },
  {
    id: 'act-4',
    kind: 'settlement',
    title: 'Rohan paid Priya ₹1,200.00 via UPI',
    subtitle: "Goa Sem-Break '26 · Partial dinner settle",
    amountPaise: 120000,
    utcIso: '2026-12-07T14:45:00Z',
    targetPath: '/groups/g-goa',
    unread: false,
  },
];
