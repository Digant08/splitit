import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, Check, Plus, Search, Users } from 'lucide-react';
import { AvatarStack } from '../../components/AvatarStack';
import {
  PageTransition,
  StaggerItem,
  StaggerList,
} from '../../components/motion/MotionPrimitives';
import { AdaptiveSheetModal } from '../../components/ui/AdaptiveSheetModal';
import { PrototypeShell } from '../../components/ui/PrototypeShell';
import { ScreenStateGate } from '../../components/ui/ScreenStateGate';
import { usePrototype } from '../../context/PrototypeContext';
import type { GroupType } from '../../data/prototypeData';
import { formatINR } from '../../lib/format';

const GROUP_TYPES: GroupType[] = ['Room', 'Trip', 'Mess', 'Club', 'Other'];

export function GroupsPage() {
  const { user, members, groups, getGroupStandings, getMember, createGroup } =
    usePrototype();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<GroupType | 'All'>('All');
  const [showArchived, setShowArchived] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<GroupType>('Room');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([
    'u-rohan',
    'u-priya',
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  const visibleGroups = groups.filter((g) => {
    if (g.archived !== showArchived) return false;
    if (typeFilter !== 'All' && g.type !== typeFilter) return false;
    if (query.trim() && !g.name.toLowerCase().includes(query.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (!newName.trim()) {
      setFormError('Enter a group name (e.g., "Wing C · Room 108").');
      return;
    }
    const created = createGroup(newName, newType, selectedMembers);
    setCreateOpen(false);
    setNewName('');
    navigate(`/groups/${created.id}`);
  }

  return (
    <PrototypeShell>
      <PageTransition className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Groups
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Hostel rooms, trips, mess groups, and clubs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Group</span>
          </button>
        </div>

        <ScreenStateGate
          emptyTitle={showArchived ? 'No archived groups' : 'No groups yet'}
          emptyBody="Create a group for your hostel wing, Goa trip, or mess tiffin to start splitting."
          emptyActionLabel="Create Group"
          onEmptyAction={() => setCreateOpen(true)}
        >
          {/* Search + Active/Archived Switch */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search groups"
                placeholder="Search groups..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div
              role="group"
              aria-label="Archive filter"
              className="inline-flex rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
            >
              <button
                type="button"
                aria-pressed={!showArchived}
                onClick={() => setShowArchived(false)}
                className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold ${
                  !showArchived
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                Active
              </button>
              <button
                type="button"
                aria-pressed={showArchived}
                onClick={() => setShowArchived(true)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold ${
                  showArchived
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Archived</span>
              </button>
            </div>
          </div>

          {/* Type Chips */}
          <div className="flex flex-wrap gap-2">
            {(['All', ...GROUP_TYPES] as Array<GroupType | 'All'>).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={typeFilter === t}
                onClick={() => setTypeFilter(t)}
                className={`theme-focus min-h-[40px] rounded-full border px-3.5 py-1 text-xs font-semibold ${
                  typeFilter === t
                    ? 'border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {visibleGroups.length === 0 ? (
            <div className="theme-surface p-8 text-center text-sm text-[var(--text-muted)]">
              No matching groups found. Try clearing your search or type filter.
            </div>
          ) : (
            <StaggerList className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleGroups.map((group) => {
                const net = getGroupStandings(group.id).get(user.id) ?? 0;
                const isOwed = net >= 0;
                return (
                  <StaggerItem key={group.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/groups/${group.id}`)}
                      className="theme-surface theme-focus flex h-full w-full flex-col justify-between gap-4 p-4 text-left transition-transform active:scale-[0.98]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-raised)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-primary)]">
                            <Users className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {group.type} · {group.memberIds.length}
                            </span>
                          </span>
                          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                            {group.name}
                          </h2>
                        </div>
                        {group.archived && (
                          <span className="rounded-full bg-[var(--amber-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--amber-soft-fg)]">
                            Archived
                          </span>
                        )}
                      </div>

                      <div className="flex w-full items-end justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                        <AvatarStack
                          initialsList={group.memberIds.map(
                            (id) => getMember(id).initials
                          )}
                        />
                        <div className="text-right">
                          <span className="block text-[11px] text-[var(--text-muted)]">
                            {net === 0 ? 'Settled' : isOwed ? 'You are owed' : 'You owe'}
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
                      </div>
                    </button>
                  </StaggerItem>
                );
              })}
            </StaggerList>
          )}
        </ScreenStateGate>

        <AdaptiveSheetModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          title="Create a new group"
          subtitle="Choose a type and pick members to split with"
        >
          <form onSubmit={handleCreate} className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3 py-2 text-xs font-semibold text-[var(--negative-soft-fg)]"
              >
                {formError}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="new-group-name"
                className="block text-xs font-semibold text-[var(--text-muted)]"
              >
                Group name
              </label>
              <input
                id="new-group-name"
                type="text"
                placeholder="e.g., Hostel Wing B · 306"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[var(--text-muted)]">
                Group type
              </span>
              <div className="flex flex-wrap gap-2">
                {GROUP_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={newType === t}
                    onClick={() => setNewType(t)}
                    className={`min-h-[40px] rounded-full border px-3.5 text-xs font-semibold ${
                      newType === t
                        ? 'border-[var(--border-strong)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-muted)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[var(--text-muted)]">
                Add friends
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {members
                  .filter((m) => m.id !== user.id)
                  .map((m) => {
                    const picked = selectedMembers.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={picked}
                        onClick={() =>
                          setSelectedMembers((prev) =>
                            prev.includes(m.id)
                              ? prev.filter((id) => id !== m.id)
                              : [...prev, m.id]
                          )
                        }
                        className="theme-focus flex min-h-[44px] items-center justify-between rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                      >
                        <span>{m.name}</span>
                        {picked && (
                          <Check
                            className="h-4 w-4 text-[var(--positive-fg)]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 text-sm font-bold text-[var(--accent-fg)]"
              >
                Create group
              </button>
            </div>
          </form>
        </AdaptiveSheetModal>
      </PageTransition>
    </PrototypeShell>
  );
}
