import { useState, type FormEvent } from 'react';
import { CheckCircle2, Plus, Search, UserPlus } from 'lucide-react';
import { AvatarBadge } from '../../components/AvatarStack';
import {
  PageTransition,
  SettleCelebration,
  StaggerItem,
  StaggerList,
} from '../../components/motion/MotionPrimitives';
import { AdaptiveSheetModal } from '../../components/ui/AdaptiveSheetModal';
import { PrototypeShell } from '../../components/ui/PrototypeShell';
import { ScreenStateGate } from '../../components/ui/ScreenStateGate';
import { usePrototype } from '../../context/PrototypeContext';
import { formatINR } from '../../lib/format';

export function FriendsPage() {
  const {
    user,
    members,
    getFriendNetPaise,
    openAddExpense,
    recordSettlement,
    addFriendDemo,
  } = usePrototype();

  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [friendUpi, setFriendUpi] = useState('');
  const [celebrationMsg, setCelebrationMsg] = useState<{
    key: string;
    title: string;
    subtitle: string;
  } | null>(null);

  const friends = members
    .filter((m) => m.id !== user.id)
    .filter((m) =>
      search.trim() ? m.name.toLowerCase().includes(search.trim().toLowerCase()) : true
    );

  function handleAddFriend(event: FormEvent) {
    event.preventDefault();
    if (!friendName.trim()) return;
    addFriendDemo(friendName, friendUpi);
    setFriendName('');
    setFriendUpi('');
    setAddOpen(false);
  }

  function handleQuickSettle(friendId: string, netPaise: number) {
    if (netPaise === 0) return;
    const friend = members.find((m) => m.id === friendId);
    if (!friend) return;
    const fromId = netPaise < 0 ? user.id : friend.id;
    const toId = netPaise < 0 ? friend.id : user.id;
    const absAmount = Math.abs(netPaise);
    const settled = recordSettlement({
      groupId: null,
      fromMemberId: fromId,
      toMemberId: toId,
      amountPaise: absAmount,
      method: 'UPI',
      note: '1:1 friend settle',
    });
    setCelebrationMsg({
      key: settled.id,
      title: `Settled ${formatINR(absAmount)} with ${friend.name}!`,
      subtitle: '1:1 balance is now ₹0.00.',
    });
  }

  return (
    <PrototypeShell>
      <PageTransition className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Friends (1:1)
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Direct expenses outside groups — chai, autos, and tickets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 text-sm font-bold text-[var(--accent-fg)]"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add Friend</span>
          </button>
        </div>

        <ScreenStateGate
          emptyTitle="No friends added yet"
          emptyBody="Add a friend by name or UPI ID to split 1:1 expenses outside groups."
          emptyActionLabel="Add Friend"
          onEmptyAction={() => setAddOpen(true)}
        >
          {celebrationMsg && (
            <SettleCelebration
              key={celebrationMsg.key}
              title={celebrationMsg.title}
              subtitle={celebrationMsg.subtitle}
            />
          )}

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search friends"
              placeholder="Search friends..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <StaggerList className="space-y-3">
            {friends.map((friend) => {
              const net = getFriendNetPaise(friend.id);
              const isOwed = net > 0;
              return (
                <StaggerItem key={friend.id}>
                  <div className="theme-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge
                        initials={friend.initials}
                        name={friend.name}
                        hue={friend.hue}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-base font-bold text-[var(--text-primary)]">
                          {friend.name}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {friend.upiId}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
                      <div className="text-left sm:text-right">
                        <span className="block text-[11px] text-[var(--text-muted)]">
                          {net === 0 ? 'Settled 1:1' : isOwed ? 'Owes you' : 'You owe'}
                        </span>
                        <span
                          className={`font-display text-base font-bold tabular-nums ${
                            net === 0
                              ? 'text-[var(--text-muted)]'
                              : isOwed
                                ? 'text-[var(--positive-fg)]'
                                : 'text-[var(--negative-fg)]'
                          }`}
                        >
                          {formatINR(Math.abs(net))}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openAddExpense({ defaultFriendId: friend.id })}
                          className="theme-focus inline-flex min-h-[44px] items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Split</span>
                        </button>
                        {net !== 0 && (
                          <button
                            type="button"
                            onClick={() => handleQuickSettle(friend.id, net)}
                            className="theme-focus inline-flex min-h-[44px] items-center gap-1 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-3 text-xs font-bold text-[var(--accent-fg)]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Settle</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerList>
        </ScreenStateGate>

        <AdaptiveSheetModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          title="Add a friend"
        >
          <form onSubmit={handleAddFriend} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="friend-name"
                className="block text-xs font-semibold text-[var(--text-muted)]"
              >
                Friend&apos;s name
              </label>
              <input
                id="friend-name"
                type="text"
                placeholder="e.g., Dev Patel"
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="friend-upi"
                className="block text-xs font-semibold text-[var(--text-muted)]"
              >
                UPI ID (optional)
              </label>
              <input
                id="friend-upi"
                type="text"
                placeholder="dev@okicici"
                value={friendUpi}
                onChange={(e) => setFriendUpi(e.target.value)}
                className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 text-sm font-bold text-[var(--accent-fg)]"
              >
                Add friend
              </button>
            </div>
          </form>
        </AdaptiveSheetModal>
      </PageTransition>
    </PrototypeShell>
  );
}
