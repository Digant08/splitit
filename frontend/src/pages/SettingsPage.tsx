import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Download, KeyRound, LogOut, Shield, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import {
  Avatar,
  Button,
  Card,
  Input,
  Sheet,
  SkeletonCard,
  ThemeSwitch,
  useToast,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useOnlineStatus, usePwaInstallPrompt } from '../hooks/useOfflineAndPwa';
import { downloadPersonalCsv, exportMyData, type DataExportDto } from '../lib/api';
import {
  profileSchema,
  resetPasswordSchema,
  validateAvatarFile,
  type ProfileFormValues,
  type ResetPasswordValues,
} from '../lib/validation';

export function SettingsPage() {
  const {
    profile,
    profileLoading,
    accessToken,
    saveProfile,
    uploadAvatar,
    updatePassword,
    signOut,
    deleteAccount,
  } = useAuth();
  const { preference, resolvedTheme, systemPrefersDark } = useTheme();
  const { showToast } = useToast();
  const isOnline = useOnlineStatus();
  const { canInstall, isInstalled, promptInstall } = usePwaInstallPrompt();
  const [csvBusy, setCsvBusy] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [passwordSheetOpen, setPasswordSheetOpen] = useState(false);
  const [exportSheetOpen, setExportSheetOpen] = useState(false);
  const [exportPayload, setExportPayload] = useState<DataExportDto | null>(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [deleteSheetOpen, setDeleteSheetOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile?.full_name ?? '',
      upiId: profile?.upi_id ?? '',
    },
  });

  useEffect(() => {
    if (profile) {
      profileForm.reset({
        fullName: profile.full_name,
        upiId: profile.upi_id ?? '',
      });
    }
  }, [profile, profileForm]);

  const passwordForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  async function onSaveProfile(values: ProfileFormValues) {
    try {
      await saveProfile({
        full_name: values.fullName.trim(),
        upi_id: values.upiId.trim() || null,
      });
      showToast({ message: 'Profile saved', tone: 'success' });
    } catch (err) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to save profile',
        tone: 'danger',
      });
    }
  }

  async function onAvatarSelected(event: ChangeEvent<HTMLInputElement>) {
    setAvatarError(null);
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationErr = validateAvatarFile(file);
    if (validationErr) {
      setAvatarError(validationErr);
      return;
    }

    setAvatarBusy(true);
    try {
      await uploadAvatar(file);
      showToast({ message: 'Profile photo updated', tone: 'success' });
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setAvatarBusy(false);
    }
  }

  async function onRemoveAvatar() {
    setAvatarError(null);
    setAvatarBusy(true);
    try {
      await saveProfile({ avatar_url: null });
      showToast({ message: 'Profile photo cleared (using initials)' });
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Could not remove photo.');
    } finally {
      setAvatarBusy(false);
    }
  }

  async function onChangePassword(values: ResetPasswordValues) {
    try {
      await updatePassword(values.password);
      setPasswordSheetOpen(false);
      passwordForm.reset();
      showToast({ message: 'Password updated', tone: 'success' });
    } catch (err) {
      showToast({
        message: err instanceof Error ? err.message : 'Unable to update password',
        tone: 'danger',
      });
    }
  }

  async function handleOpenExport() {
    if (!accessToken) return;
    setExportSheetOpen(true);
    setExportLoading(true);
    try {
      const data = await exportMyData(accessToken);
      setExportPayload(data);
    } catch (err) {
      showToast({
        message: err instanceof Error ? err.message : 'Could not export account data',
        tone: 'danger',
      });
    } finally {
      setExportLoading(false);
    }
  }

  function handleDownloadExport() {
    if (!exportPayload) return;
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'splitit-account-export.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleSignOut() {
    await signOut();
    showToast({ message: 'Logged out' });
  }

  async function handleConfirmDelete() {
    setDeleteError(null);
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      setDeleteError('Type DELETE to permanently remove your account.');
      return;
    }
    setDeleteBusy(true);
    try {
      await deleteAccount();
      setDeleteSheetOpen(false);
      showToast({ message: 'Your account and data have been deleted.' });
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Account deletion failed.');
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            Profile &amp; settings
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage your profile identity, UPI ID, System/Light/Dark appearance, security,
            and account data.
          </p>
        </div>

        {profileLoading && !profile ? (
          <SkeletonCard />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Profile Form */}
            <Card padding="lg" className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    name={profile?.full_name ?? 'Member'}
                    src={profile?.avatar_url}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-lg font-bold">
                      {profile?.full_name ?? 'Verified member'}
                    </h2>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {profile?.email ?? ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    aria-label="Choose profile photo"
                    className="sr-only"
                    onChange={(e) => void onAvatarSelected(e)}
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={avatarBusy}
                    leftIcon={<Camera className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Upload photo
                  </Button>
                  {profile?.avatar_url && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={avatarBusy}
                      onClick={() => void onRemoveAvatar()}
                    >
                      Use initials
                    </Button>
                  )}
                </div>
              </div>

              {avatarError && (
                <p
                  role="alert"
                  className="rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--negative-soft-fg)]"
                >
                  {avatarError}
                </p>
              )}

              <p className="text-xs text-[var(--text-muted)]">
                Accepted photos: JPG, PNG, or WebP up to 5 MB (or automatic Google photo).
              </p>

              <form
                onSubmit={profileForm.handleSubmit(onSaveProfile)}
                className="space-y-4"
                noValidate
              >
                <Input
                  label="Display name"
                  autoComplete="name"
                  error={profileForm.formState.errors.fullName?.message}
                  {...profileForm.register('fullName')}
                />

                <Input
                  label="Default UPI ID (for settle-up links)"
                  placeholder="yourname@okaxis"
                  hint="Optional — used in one-tap upi://pay settle-up links."
                  error={profileForm.formState.errors.upiId?.message}
                  {...profileForm.register('upiId')}
                />

                <div className="flex justify-end pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    loading={profileForm.formState.isSubmitting}
                  >
                    Save profile
                  </Button>
                </div>
              </form>
            </Card>

            {/* Appearance + Security */}
            <div className="space-y-4 lg:col-span-5">
              <Card padding="lg" className="space-y-3">
                <h2 className="font-display text-base font-bold">
                  Theme &amp; appearance
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Switch between System, Light, and Dark modes at any time.
                </p>
                <ThemeSwitch />
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Active:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {resolvedTheme === 'dark' ? 'Midnight Dark' : 'Crisp Light'}
                  </strong>{' '}
                  {preference === 'system'
                    ? `(following OS: ${systemPrefersDark ? 'Dark' : 'Light'})`
                    : '(manual selection)'}
                </p>
              </Card>

              <Card padding="lg" className="space-y-2.5">
                <h2 className="font-display text-base font-bold">
                  Security &amp; privacy
                </h2>

                <Button
                  variant="secondary"
                  className="w-full justify-start"
                  leftIcon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setPasswordSheetOpen(true)}
                >
                  Change password
                </Button>

                <Button
                  variant="secondary"
                  className="w-full justify-start"
                  disabled={!isOnline}
                  leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => void handleOpenExport()}
                >
                  Export my data (JSON)
                </Button>

                <Button
                  variant="secondary"
                  className="w-full justify-start"
                  loading={csvBusy}
                  disabled={!isOnline || csvBusy}
                  leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                  onClick={async () => {
                    if (!accessToken) return;
                    setCsvBusy(true);
                    try {
                      await downloadPersonalCsv(accessToken);
                      showToast({ message: 'Downloaded CSV ledger', tone: 'success' });
                    } catch (err) {
                      showToast({
                        message:
                          err instanceof Error ? err.message : 'Unable to export CSV.',
                        tone: 'danger',
                      });
                    } finally {
                      setCsvBusy(false);
                    }
                  }}
                >
                  Export my ledger (CSV)
                </Button>

                {(canInstall || isInstalled) && (
                  <Button
                    variant="secondary"
                    className="w-full justify-start"
                    disabled={!canInstall}
                    leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => void promptInstall()}
                  >
                    {isInstalled ? 'SplitIt installed on device' : 'Install SplitIt App'}
                  </Button>
                )}

                <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-[var(--text-muted)]">
                  <Link
                    to="/privacy"
                    className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 hover:text-[var(--text-primary)]"
                  >
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Privacy Policy</span>
                  </Link>
                  <Link
                    to="/terms"
                    className="theme-focus inline-flex min-h-[44px] items-center hover:text-[var(--text-primary)]"
                  >
                    Terms of Service
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Button
                    variant="ghost"
                    leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => void handleSignOut()}
                  >
                    Log out
                  </Button>
                  <Button
                    variant="danger"
                    leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => {
                      setDeleteError(null);
                      setDeleteConfirmText('');
                      setDeleteSheetOpen(true);
                    }}
                  >
                    Delete account
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Change Password Sheet */}
      <Sheet
        open={passwordSheetOpen}
        onClose={() => setPasswordSheetOpen(false)}
        title="Change password"
      >
        <form
          onSubmit={passwordForm.handleSubmit(onChangePassword)}
          className="space-y-4"
          noValidate
        >
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            error={passwordForm.formState.errors.password?.message}
            {...passwordForm.register('password')}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={passwordForm.formState.errors.confirmPassword?.message}
            {...passwordForm.register('confirmPassword')}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPasswordSheetOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={passwordForm.formState.isSubmitting}
            >
              Update password
            </Button>
          </div>
        </form>
      </Sheet>

      {/* Export JSON Sheet */}
      <Sheet
        open={exportSheetOpen}
        onClose={() => setExportSheetOpen(false)}
        title="Export my data (JSON)"
      >
        <div className="space-y-4">
          {exportLoading ? (
            <SkeletonCard />
          ) : (
            <>
              <pre className="max-h-64 overflow-auto rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-3 text-xs text-[var(--text-primary)]">
                {exportPayload ? JSON.stringify(exportPayload, null, 2) : '{}'}
              </pre>
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setExportSheetOpen(false)}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  disabled={!exportPayload}
                  leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                  onClick={handleDownloadExport}
                >
                  Download JSON
                </Button>
              </div>
            </>
          )}
        </div>
      </Sheet>

      {/* Delete Account Confirmation Sheet */}
      <Sheet
        open={deleteSheetOpen}
        onClose={() => setDeleteSheetOpen(false)}
        title="Delete your SplitIt account?"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-muted)]">
            This permanently deletes your SplitIt profile, login credentials, and stored
            avatar photo. Outstanding group balances must be settled first.
          </p>

          {deleteError && (
            <p
              role="alert"
              className="rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--negative-soft-fg)]"
            >
              {deleteError}
            </p>
          )}

          <Input
            label="Type DELETE to confirm"
            placeholder="DELETE"
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
          />

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleteSheetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleteBusy}
              onClick={() => void handleConfirmDelete()}
            >
              Permanently delete
            </Button>
          </div>
        </div>
      </Sheet>
    </AppShell>
  );
}
