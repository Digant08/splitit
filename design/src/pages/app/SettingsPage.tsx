import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, KeyRound, LogOut, Shield, Trash2 } from 'lucide-react';
import { AvatarBadge } from '../../components/AvatarStack';
import { ThemeSwitch } from '../../components/ThemeSwitch';
import { PageTransition } from '../../components/motion/MotionPrimitives';
import { AdaptiveSheetModal } from '../../components/ui/AdaptiveSheetModal';
import { PrototypeShell } from '../../components/ui/PrototypeShell';
import { ScreenStateGate } from '../../components/ui/ScreenStateGate';
import { usePrototype } from '../../context/PrototypeContext';
import { useTheme } from '../../context/ThemeContext';

export function SettingsPage() {
  const {
    user,
    groups,
    expenses,
    settlements,
    updateProfile,
    signOutDemo,
    deleteAccountDemo,
    pushToast,
  } = usePrototype();
  const { preference, resolvedTheme, systemPrefersDark, setPreference } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState(user.name);
  const [upiId, setUpiId] = useState(user.upiId);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    updateProfile({ name, upiId });
  }

  const exportPayload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      currency: 'INR (paise)',
      user,
      groupsCount: groups.length,
      expensesCount: expenses.length,
      settlementsCount: settlements.length,
    },
    null,
    2
  );

  return (
    <PrototypeShell>
      <PageTransition className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Profile &amp; settings
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Account identity, System/Light/Dark appearance, security, and data control.
          </p>
        </div>

        <ScreenStateGate
          emptyTitle="Profile unavailable"
          emptyBody="Log in to view and edit your SplitIt profile and preferences."
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Profile Form */}
            <section className="lg:col-span-7 theme-surface p-5 space-y-4">
              <div className="flex items-center gap-3">
                <AvatarBadge
                  initials={user.initials}
                  name={user.name}
                  hue={user.hue}
                  size="lg"
                />
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {user.name}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {user.email} · Photo from{' '}
                    {user.avatarSource === 'google' ? 'Google' : 'Initials'}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="prof-name"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    Display name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prof-upi"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    Default UPI ID (for settle-up links)
                  </label>
                  <input
                    id="prof-upi"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateProfile({
                        avatarSource:
                          user.avatarSource === 'google' ? 'initials' : 'google',
                      })
                    }
                    className="theme-focus min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Toggle Google / Initials photo
                  </button>

                  <button
                    type="submit"
                    className="theme-focus min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 text-sm font-bold text-[var(--accent-fg)]"
                  >
                    Save profile
                  </button>
                </div>
              </form>
            </section>

            {/* Appearance + Security */}
            <div className="lg:col-span-5 space-y-4">
              <section className="theme-surface p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Theme &amp; appearance
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Persists locally across reloads and follows your OS when set to System.
                </p>
                <ThemeSwitch value={preference} onChange={setPreference} />
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Active theme:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {resolvedTheme === 'dark' ? 'Midnight Dark' : 'Crisp Light'}
                  </strong>{' '}
                  {preference === 'system'
                    ? `(following OS: ${systemPrefersDark ? 'Dark' : 'Light'})`
                    : '(manual selection)'}
                </p>
              </section>

              <section className="theme-surface p-5 space-y-2.5">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Security &amp; privacy
                </h2>

                <button
                  type="button"
                  onClick={() => setPasswordOpen(true)}
                  className="theme-focus flex min-h-[44px] w-full items-center justify-between rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <span className="flex items-center gap-2">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>Change password</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="theme-focus flex min-h-[44px] w-full items-center justify-between rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <span className="flex items-center gap-2">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Export my data (JSON)</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="theme-focus flex min-h-[44px] w-full items-center justify-between rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="h-4 w-4" aria-hidden="true" />
                    <span>Privacy Policy &amp; Terms</span>
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      signOutDemo();
                      navigate('/welcome');
                    }}
                    className="theme-focus inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteOpen(true)}
                    className="theme-focus inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] text-xs font-bold text-[var(--negative-soft-fg)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete account</span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        </ScreenStateGate>

        <AdaptiveSheetModal
          open={passwordOpen}
          onClose={() => setPasswordOpen(false)}
          title="Change password"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPasswordOpen(false);
              pushToast({ message: 'Password updated (prototype demo)' });
            }}
            className="space-y-3"
          >
            <input
              type="password"
              aria-label="Current password"
              placeholder="Current password"
              required
              className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm"
            />
            <input
              type="password"
              aria-label="New password"
              placeholder="New password (min 8 chars)"
              minLength={8}
              required
              className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPasswordOpen(false)}
                className="min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 text-sm font-bold text-[var(--accent-fg)]"
              >
                Update
              </button>
            </div>
          </form>
        </AdaptiveSheetModal>

        <AdaptiveSheetModal
          open={exportOpen}
          onClose={() => setExportOpen(false)}
          title="Export my data"
          subtitle="All amounts exported in integer paise and UTC timestamps"
        >
          <div className="space-y-3">
            <pre className="max-h-64 overflow-auto rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-3 text-xs text-[var(--text-primary)]">
              {exportPayload}
            </pre>
            <button
              type="button"
              onClick={() => {
                setExportOpen(false);
                pushToast({ message: 'Prepared JSON export archive' });
              }}
              className="min-h-[44px] w-full rounded-[var(--radius-control)] bg-[var(--accent-bg)] text-sm font-bold text-[var(--accent-fg)]"
            >
              Download JSON snapshot
            </button>
          </div>
        </AdaptiveSheetModal>

        <AdaptiveSheetModal
          open={privacyOpen}
          onClose={() => setPrivacyOpen(false)}
          title="Privacy Policy & Terms"
        >
          <div className="space-y-3 text-sm text-[var(--text-muted)]">
            <p>
              SplitIt stores only the group, expense, settlement, and profile records you
              create. Passwords are handled exclusively by Supabase Auth (in Phase 2+),
              and every table enforces Row Level Security.
            </p>
            <p>
              You can export all your ledger data or delete your account and personal
              records at any time from Settings.
            </p>
          </div>
        </AdaptiveSheetModal>

        <AdaptiveSheetModal
          open={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          title="Delete account & data?"
          subtitle="This permanently clears your profile and prototype ledger."
        >
          <div className="space-y-4">
            <p className="text-sm text-[var(--text-muted)]">
              In production, account deletion is permitted only after confirming your
              identity and settling active balances.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                className="min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-4 text-sm font-semibold"
              >
                Keep account
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false);
                  deleteAccountDemo();
                  navigate('/welcome');
                }}
                className="min-h-[44px] rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-4 text-sm font-bold text-[var(--negative-soft-fg)]"
              >
                Confirm delete
              </button>
            </div>
          </div>
        </AdaptiveSheetModal>
      </PageTransition>
    </PrototypeShell>
  );
}
