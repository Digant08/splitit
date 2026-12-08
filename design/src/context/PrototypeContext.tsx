import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DIRECTORY_MEMBERS,
  INITIAL_ACTIVITY,
  INITIAL_EXPENSES,
  INITIAL_GROUPS,
  INITIAL_SETTLEMENTS,
  INITIAL_USER,
  type ActivityEntry,
  type ExpenseCategory,
  type GroupType,
  type PrototypeExpense,
  type PrototypeGroup,
  type PrototypeSettlement,
  type ScreenPreviewState,
  type SplitMode,
  type UserProfile,
} from '../data/prototypeData';
import { formatINR } from '../lib/format';
import {
  computeNetBalances,
  computePairwiseDebts,
  simplifyDebts,
  type PayerShare,
  type SettlementTx,
  type SplitShare,
} from '../lib/money';

export interface ToastItem {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface AddExpenseDraft {
  editingExpenseId?: string;
  defaultGroupId?: string | null;
  defaultFriendId?: string;
}

export interface ExpenseInput {
  id?: string;
  groupId: string | null;
  participantIds: string[];
  title: string;
  category: ExpenseCategory;
  totalPaise: number;
  payers: PayerShare[];
  splitMode: SplitMode;
  splits: SplitShare[];
  notes: string;
  receiptName?: string;
  utcIso?: string;
}

interface PrototypeContextValue {
  user: UserProfile;
  isAuthenticated: boolean;
  members: UserProfile[];
  groups: PrototypeGroup[];
  expenses: PrototypeExpense[];
  settlements: PrototypeSettlement[];
  activity: ActivityEntry[];
  previewState: ScreenPreviewState;
  setPreviewState: (next: ScreenPreviewState) => void;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  expenseModalDraft: AddExpenseDraft | null;
  openAddExpense: (draft?: AddExpenseDraft) => void;
  closeAddExpense: () => void;
  getMember: (memberId: string) => UserProfile;
  getGroupStandings: (groupId: string) => Map<string, number>;
  getGroupTransfers: (groupId: string) => SettlementTx[];
  getFriendNetPaise: (friendId: string) => number;
  getOverallStandings: () => {
    owedToUserPaise: number;
    userOwesPaise: number;
    netPaise: number;
  };
  signInDemo: (name?: string, email?: string) => void;
  signOutDemo: () => void;
  updateProfile: (
    patch: Partial<Pick<UserProfile, 'name' | 'upiId' | 'avatarSource'>>
  ) => void;
  deleteAccountDemo: () => void;
  createGroup: (name: string, type: GroupType, memberIds: string[]) => PrototypeGroup;
  renameGroup: (groupId: string, nextName: string) => void;
  toggleArchiveGroup: (groupId: string) => void;
  toggleSimplifyDebts: (groupId: string) => void;
  revokeOrRefreshInvite: (groupId: string, action: 'revoke' | 'refresh') => void;
  leaveGroup: (groupId: string) => boolean;
  saveExpense: (input: ExpenseInput) => PrototypeExpense;
  softDeleteExpense: (expenseId: string) => void;
  restoreExpense: (expenseId: string) => void;
  addComment: (expenseId: string, body: string) => void;
  recordSettlement: (params: {
    groupId: string | null;
    fromMemberId: string;
    toMemberId: string;
    amountPaise: number;
    method: 'UPI' | 'Cash';
    note: string;
  }) => PrototypeSettlement;
  addFriendDemo: (name: string, upiId: string) => UserProfile;
  markAllNotificationsRead: () => void;
  unreadNotificationCount: number;
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null);

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [members, setMembers] = useState<UserProfile[]>(DIRECTORY_MEMBERS);
  const [groups, setGroups] = useState<PrototypeGroup[]>(INITIAL_GROUPS);
  const [expenses, setExpenses] = useState<PrototypeExpense[]>(INITIAL_EXPENSES);
  const [settlements, setSettlements] =
    useState<PrototypeSettlement[]>(INITIAL_SETTLEMENTS);
  const [activity, setActivity] = useState<ActivityEntry[]>(INITIAL_ACTIVITY);
  const [previewState, setPreviewState] = useState<ScreenPreviewState>('live');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [expenseModalDraft, setExpenseModalDraft] = useState<AddExpenseDraft | null>(
    null
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5000);
  }, []);

  const getMember = useCallback(
    (memberId: string): UserProfile => {
      if (memberId === user.id) return user;
      return members.find((m) => m.id === memberId) ?? members[0]!;
    },
    [members, user]
  );

  const getGroupStandings = useCallback(
    (groupId: string): Map<string, number> => {
      const group = groups.find((g) => g.id === groupId);
      if (!group) return new Map();
      return computeNetBalances({
        memberIds: group.memberIds,
        expenses: expenses.filter((e) => e.groupId === groupId),
        settlements: settlements.filter((s) => s.groupId === groupId),
      });
    },
    [expenses, groups, settlements]
  );

  const getGroupTransfers = useCallback(
    (groupId: string): SettlementTx[] => {
      const group = groups.find((g) => g.id === groupId);
      if (!group) return [];
      if (group.simplifyDebts) {
        return simplifyDebts(getGroupStandings(groupId));
      }
      return computePairwiseDebts({
        expenses: expenses.filter((e) => e.groupId === groupId),
        settlements: settlements.filter((s) => s.groupId === groupId),
      });
    },
    [expenses, getGroupStandings, groups, settlements]
  );

  const getFriendNetPaise = useCallback(
    (friendId: string): number => {
      const directExpenses = expenses.filter(
        (e) =>
          e.groupId === null &&
          e.deletedAtIso === null &&
          e.participantIds.includes(user.id) &&
          e.participantIds.includes(friendId)
      );
      const directSettlements = settlements.filter(
        (s) =>
          s.groupId === null &&
          ((s.fromMemberId === user.id && s.toMemberId === friendId) ||
            (s.fromMemberId === friendId && s.toMemberId === user.id))
      );
      const net = computeNetBalances({
        memberIds: [user.id, friendId],
        expenses: directExpenses,
        settlements: directSettlements,
      });
      return net.get(user.id) ?? 0;
    },
    [expenses, settlements, user.id]
  );

  const getOverallStandings = useCallback(() => {
    let owedToUserPaise = 0;
    let userOwesPaise = 0;

    for (const group of groups) {
      if (group.archived) continue;
      const net = getGroupStandings(group.id).get(user.id) ?? 0;
      if (net > 0) owedToUserPaise += net;
      if (net < 0) userOwesPaise += -net;
    }

    for (const member of members) {
      if (member.id === user.id) continue;
      const directNet = getFriendNetPaise(member.id);
      if (directNet > 0) owedToUserPaise += directNet;
      if (directNet < 0) userOwesPaise += -directNet;
    }

    return {
      owedToUserPaise,
      userOwesPaise,
      netPaise: owedToUserPaise - userOwesPaise,
    };
  }, [getFriendNetPaise, getGroupStandings, groups, members, user.id]);

  const signInDemo = useCallback(
    (name?: string, email?: string) => {
      if (name || email) {
        setUser((prev) => ({
          ...prev,
          name: name?.trim() || prev.name,
          email: email?.trim() || prev.email,
        }));
      }
      setIsAuthenticated(true);
      setPreviewState('live');
      pushToast({ message: `Signed in as ${name?.trim() || user.name}` });
    },
    [pushToast, user.name]
  );

  const signOutDemo = useCallback(() => {
    setIsAuthenticated(false);
    pushToast({ message: 'Signed out of SplitIt' });
  }, [pushToast]);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'upiId' | 'avatarSource'>>) => {
      setUser((prev) => {
        const nextName = patch.name?.trim() || prev.name;
        const initials = nextName
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase() ?? '')
          .join('');
        return {
          ...prev,
          ...patch,
          name: nextName,
          initials: initials || prev.initials,
        };
      });
      pushToast({ message: 'Profile updated' });
    },
    [pushToast]
  );

  const deleteAccountDemo = useCallback(() => {
    setIsAuthenticated(false);
    setGroups([]);
    setExpenses([]);
    setSettlements([]);
    setActivity([]);
    pushToast({ message: 'Account & prototype data cleared' });
  }, [pushToast]);

  const createGroup = useCallback(
    (name: string, type: GroupType, memberIds: string[]) => {
      const uniqueIds = Array.from(new Set([user.id, ...memberIds]));
      const newGroup: PrototypeGroup = {
        id: `g-${Date.now().toString(36)}`,
        name: name.trim(),
        type,
        memberIds: uniqueIds,
        adminIds: [user.id],
        simplifyDebts: true,
        archived: false,
        invite: {
          code: `${type.toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
          expiresAtIso: '2026-12-30T18:29:00Z',
          revoked: false,
        },
        createdAtIso: new Date().toISOString(),
      };
      setGroups((prev) => [newGroup, ...prev]);
      setActivity((prev) => [
        {
          id: `act-${Date.now()}`,
          kind: 'group',
          title: `${user.name} created "${newGroup.name}"`,
          subtitle: `${type} · ${uniqueIds.length} members`,
          utcIso: new Date().toISOString(),
          targetPath: `/groups/${newGroup.id}`,
          unread: true,
        },
        ...prev,
      ]);
      pushToast({ message: `Created "${newGroup.name}"` });
      return newGroup;
    },
    [pushToast, user.id, user.name]
  );

  const renameGroup = useCallback(
    (groupId: string, nextName: string) => {
      const trimmed = nextName.trim();
      if (!trimmed) return;
      setGroups((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, name: trimmed } : g))
      );
      pushToast({ message: `Renamed group to "${trimmed}"` });
    },
    [pushToast]
  );

  const toggleArchiveGroup = useCallback(
    (groupId: string) => {
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          const next = !g.archived;
          pushToast({
            message: next ? `Archived "${g.name}"` : `Restored "${g.name}"`,
          });
          return { ...g, archived: next };
        })
      );
    },
    [pushToast]
  );

  const toggleSimplifyDebts = useCallback(
    (groupId: string) => {
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          const next = !g.simplifyDebts;
          pushToast({
            message: `Simplify debts ${next ? 'enabled' : 'disabled'} for ${g.name}`,
          });
          return { ...g, simplifyDebts: next };
        })
      );
    },
    [pushToast]
  );

  const revokeOrRefreshInvite = useCallback(
    (groupId: string, action: 'revoke' | 'refresh') => {
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          if (action === 'revoke') {
            return { ...g, invite: { ...g.invite, revoked: true } };
          }
          return {
            ...g,
            invite: {
              code: `SPLIT-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
              expiresAtIso: '2026-12-30T18:29:00Z',
              revoked: false,
            },
          };
        })
      );
      pushToast({
        message:
          action === 'revoke' ? 'Invite link revoked' : 'Generated new invite link',
      });
    },
    [pushToast]
  );

  const leaveGroup = useCallback(
    (groupId: string): boolean => {
      const balance = getGroupStandings(groupId).get(user.id) ?? 0;
      if (balance !== 0) {
        pushToast({
          message: `Settle your ${formatINR(Math.abs(balance))} balance before leaving this group`,
        });
        return false;
      }
      setGroups((prev) => prev.filter((g) => g.id !== groupId));
      pushToast({ message: 'Left group cleanly (balance ₹0.00)' });
      return true;
    },
    [getGroupStandings, pushToast, user.id]
  );

  const restoreExpense = useCallback(
    (expenseId: string) => {
      setExpenses((prev) =>
        prev.map((e) => (e.id === expenseId ? { ...e, deletedAtIso: null } : e))
      );
      pushToast({ message: 'Expense restored' });
    },
    [pushToast]
  );

  const softDeleteExpense = useCallback(
    (expenseId: string) => {
      const target = expenses.find((e) => e.id === expenseId);
      if (!target || target.deletedAtIso) return;
      const nowIso = new Date().toISOString();
      setExpenses((prev) =>
        prev.map((e) => (e.id === expenseId ? { ...e, deletedAtIso: nowIso } : e))
      );
      pushToast({
        message: `Deleted "${target.title}"`,
        actionLabel: 'Undo',
        onAction: () => restoreExpense(expenseId),
      });
    },
    [expenses, pushToast, restoreExpense]
  );

  const saveExpense = useCallback(
    (input: ExpenseInput): PrototypeExpense => {
      const nowIso = input.utcIso ?? new Date().toISOString();
      if (input.id) {
        let updated: PrototypeExpense | undefined;
        setExpenses((prev) =>
          prev.map((exp) => {
            if (exp.id !== input.id) return exp;
            updated = {
              ...exp,
              groupId: input.groupId,
              participantIds: input.participantIds,
              title: input.title.trim(),
              category: input.category,
              totalPaise: input.totalPaise,
              payers: input.payers,
              splitMode: input.splitMode,
              splits: input.splits,
              notes: input.notes.trim(),
              receiptName: input.receiptName,
            };
            return updated;
          })
        );
        pushToast({ message: `Updated "${input.title.trim()}"` });
        return (
          updated ?? {
            ...input,
            id: input.id,
            utcIso: nowIso,
            deletedAtIso: null,
            comments: [],
          }
        );
      }

      const created: PrototypeExpense = {
        id: `exp-${Date.now().toString(36)}`,
        groupId: input.groupId,
        participantIds: input.participantIds,
        title: input.title.trim(),
        category: input.category,
        totalPaise: input.totalPaise,
        payers: input.payers,
        splitMode: input.splitMode,
        splits: input.splits,
        notes: input.notes.trim(),
        receiptName: input.receiptName,
        utcIso: nowIso,
        deletedAtIso: null,
        comments: [],
      };
      setExpenses((prev) => [created, ...prev]);
      const groupName = input.groupId
        ? (groups.find((g) => g.id === input.groupId)?.name ?? 'Group')
        : '1:1 Friend';
      setActivity((prev) => [
        {
          id: `act-${Date.now()}`,
          kind: 'expense',
          title: `${user.name} added "${created.title}"`,
          subtitle: `${groupName} · ${formatINR(created.totalPaise)} (${created.splitMode})`,
          amountPaise: created.totalPaise,
          utcIso: nowIso,
          targetPath: `/expenses/${created.id}`,
          unread: true,
        },
        ...prev,
      ]);
      pushToast({
        message: `Added "${created.title}" (${formatINR(created.totalPaise)})`,
      });
      return created;
    },
    [groups, pushToast, user.name]
  );

  const addComment = useCallback(
    (expenseId: string, body: string) => {
      const trimmed = body.trim();
      if (!trimmed) return;
      const nowIso = new Date().toISOString();
      const target = expenses.find((e) => e.id === expenseId);
      setExpenses((prev) =>
        prev.map((exp) =>
          exp.id === expenseId
            ? {
                ...exp,
                comments: [
                  ...exp.comments,
                  {
                    id: `c-${Date.now().toString(36)}`,
                    authorId: user.id,
                    body: trimmed,
                    createdAtIso: nowIso,
                  },
                ],
              }
            : exp
        )
      );
      if (target) {
        setActivity((prev) => [
          {
            id: `act-${Date.now()}`,
            kind: 'comment',
            title: `${user.name} commented on "${target.title}"`,
            subtitle: `"${trimmed}"`,
            utcIso: nowIso,
            targetPath: `/expenses/${target.id}`,
          },
          ...prev,
        ]);
      }
      pushToast({ message: 'Comment posted' });
    },
    [expenses, pushToast, user.id, user.name]
  );

  const recordSettlement = useCallback(
    (params: {
      groupId: string | null;
      fromMemberId: string;
      toMemberId: string;
      amountPaise: number;
      method: 'UPI' | 'Cash';
      note: string;
    }): PrototypeSettlement => {
      const nowIso = new Date().toISOString();
      const rec: PrototypeSettlement = {
        id: `stl-${Date.now().toString(36)}`,
        groupId: params.groupId,
        fromMemberId: params.fromMemberId,
        toMemberId: params.toMemberId,
        amountPaise: params.amountPaise,
        method: params.method,
        note: params.note.trim() || 'Settled up',
        utcIso: nowIso,
      };
      setSettlements((prev) => [rec, ...prev]);
      const fromName = getMember(params.fromMemberId).name;
      const toName = getMember(params.toMemberId).name;
      setActivity((prev) => [
        {
          id: `act-${Date.now()}`,
          kind: 'settlement',
          title: `${fromName} paid ${toName} ${formatINR(params.amountPaise)} via ${params.method}`,
          subtitle: rec.note,
          amountPaise: params.amountPaise,
          utcIso: nowIso,
          targetPath: params.groupId ? `/groups/${params.groupId}` : '/friends',
          unread: true,
        },
        ...prev,
      ]);
      pushToast({
        message: `Settled ${formatINR(params.amountPaise)} (${params.method})`,
      });
      return rec;
    },
    [getMember, pushToast]
  );

  const addFriendDemo = useCallback(
    (name: string, upiId: string): UserProfile => {
      const cleanName = name.trim();
      const initials = cleanName
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('');
      const created: UserProfile = {
        id: `u-${Date.now().toString(36)}`,
        name: cleanName,
        email: `${cleanName.toLowerCase().replace(/\s+/g, '.')}@iitb.ac.in`,
        upiId: upiId.trim() || `${cleanName.toLowerCase().replace(/\s+/g, '')}@okaxis`,
        initials: initials || 'FR',
        hue: 'sky',
        avatarSource: 'initials',
      };
      setMembers((prev) => [...prev, created]);
      pushToast({ message: `Added ${cleanName} to Friends` });
      return created;
    },
    [pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setActivity((prev) => prev.map((a) => ({ ...a, unread: false })));
    pushToast({ message: 'All notifications marked as read' });
  }, [pushToast]);

  const unreadNotificationCount = useMemo(
    () => activity.filter((item) => item.unread).length,
    [activity]
  );

  const openAddExpense = useCallback((draft: AddExpenseDraft = {}) => {
    setExpenseModalDraft(draft);
  }, []);

  const closeAddExpense = useCallback(() => {
    setExpenseModalDraft(null);
  }, []);

  const value = useMemo<PrototypeContextValue>(
    () => ({
      user,
      isAuthenticated,
      members,
      groups,
      expenses,
      settlements,
      activity,
      previewState,
      setPreviewState,
      toasts,
      pushToast,
      dismissToast,
      expenseModalDraft,
      openAddExpense,
      closeAddExpense,
      getMember,
      getGroupStandings,
      getGroupTransfers,
      getFriendNetPaise,
      getOverallStandings,
      signInDemo,
      signOutDemo,
      updateProfile,
      deleteAccountDemo,
      createGroup,
      renameGroup,
      toggleArchiveGroup,
      toggleSimplifyDebts,
      revokeOrRefreshInvite,
      leaveGroup,
      saveExpense,
      softDeleteExpense,
      restoreExpense,
      addComment,
      recordSettlement,
      addFriendDemo,
      markAllNotificationsRead,
      unreadNotificationCount,
    }),
    [
      activity,
      addComment,
      addFriendDemo,
      closeAddExpense,
      createGroup,
      deleteAccountDemo,
      dismissToast,
      expenseModalDraft,
      expenses,
      getFriendNetPaise,
      getGroupStandings,
      getGroupTransfers,
      getMember,
      getOverallStandings,
      groups,
      isAuthenticated,
      leaveGroup,
      markAllNotificationsRead,
      members,
      openAddExpense,
      previewState,
      pushToast,
      recordSettlement,
      renameGroup,
      restoreExpense,
      revokeOrRefreshInvite,
      saveExpense,
      settlements,
      signInDemo,
      signOutDemo,
      softDeleteExpense,
      toasts,
      toggleArchiveGroup,
      toggleSimplifyDebts,
      unreadNotificationCount,
      updateProfile,
      user,
    ]
  );

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePrototype(): PrototypeContextValue {
  const ctx = useContext(PrototypeContext);
  if (!ctx) {
    throw new Error('usePrototype must be used within a PrototypeProvider');
  }
  return ctx;
}
