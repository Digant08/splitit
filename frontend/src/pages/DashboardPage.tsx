import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  CheckCircle2,
  Database,
  IndianRupee,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Avatar, Button, Card, SkeletonCard } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { fetchApiHealth, fetchDbHealth } from '../lib/api';
import { formatINR } from '../lib/format';

export function DashboardPage() {
  const { profile, profileLoading, profileError, refetchProfile } = useAuth();

  const apiHealth = useQuery({
    queryKey: ['health', 'api'],
    queryFn: fetchApiHealth,
    retry: false,
  });

  const dbHealth = useQuery({
    queryKey: ['health', 'db'],
    queryFn: fetchDbHealth,
    retry: false,
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Dashboard</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Verified account active in Indian Rupees (₹).
            </p>
          </div>
          <Link
            to="/settings"
            className="theme-focus inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold hover:bg-[var(--bg-raised)]"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>Profile &amp; Settings</span>
          </Link>
        </div>

        {profileLoading ? (
          <SkeletonCard />
        ) : profileError ? (
          <Card padding="lg" className="space-y-3 border-[var(--negative-fg)]/40">
            <h2 className="font-display text-lg font-bold text-[var(--negative-fg)]">
              Could not load your profile
            </h2>
            <p className="text-sm text-[var(--text-muted)]">{profileError.message}</p>
            <Button variant="secondary" onClick={() => void refetchProfile()}>
              Retry profile sync
            </Button>
          </Card>
        ) : (
          profile && (
            <>
              <Card variant="hero" padding="lg" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={profile.full_name} src={profile.avatar_url} size="lg" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-display text-xl font-bold text-[var(--text-hero)]">
                          Welcome, {profile.full_name}
                        </h2>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--positive-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--positive-soft-fg)]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Verified</span>
                        </span>
                      </div>
                      <p className="truncate text-xs text-[var(--text-hero-muted)]">
                        {profile.email}
                        {profile.upi_id ? ` · UPI: ${profile.upi_id}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[var(--radius-control)] border border-[var(--hero-subcard-border)] bg-[var(--hero-subcard-bg)] px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-[var(--text-hero-muted)]">
                      Overall net balance
                    </p>
                    <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-hero)]">
                      {formatINR(0)}
                    </p>
                  </div>
                </div>

                {!profile.upi_id && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--hero-subcard-border)] bg-[var(--hero-subcard-bg)] px-4 py-3 text-xs">
                    <span className="inline-flex items-center gap-2 text-[var(--text-hero-muted)]">
                      <IndianRupee
                        className="h-4 w-4 text-[var(--positive-fg)]"
                        aria-hidden="true"
                      />
                      <span>
                        Add your default UPI ID so friends can settle up in one tap.
                      </span>
                    </span>
                    <Link
                      to="/settings"
                      className="theme-focus font-bold text-[var(--positive-fg)] underline"
                    >
                      Add UPI ID
                    </Link>
                  </div>
                )}
              </Card>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <Card padding="md" className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Users className="h-4 w-4" aria-hidden="true" />
                      <span>Groups &amp; Expenses</span>
                    </span>
                    <span className="rounded-full bg-[var(--sky-soft-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--sky-soft-fg)]">
                      Phase 3–5
                    </span>
                  </div>
                  <p className="font-display text-base font-bold">Ready for groups</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Group creation, invites, splits &amp; settle-up activate next.
                  </p>
                </Card>

                <Card padding="md" className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Activity className="h-4 w-4" aria-hidden="true" />
                      <span>FastAPI Auth API</span>
                    </span>
                    <span className="rounded-full bg-[var(--positive-soft-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--positive-soft-fg)]">
                      {apiHealth.isSuccess ? 'Healthy' : 'Checking'}
                    </span>
                  </div>
                  <p className="font-display text-base font-bold">
                    {apiHealth.data
                      ? `${apiHealth.data.service} v${apiHealth.data.version}`
                      : 'JWT verified'}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    ES256 JWKS + verified email check
                  </p>
                </Card>

                <Card padding="md" className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Database className="h-4 w-4" aria-hidden="true" />
                      <span>Supabase Postgres</span>
                    </span>
                    <span className="rounded-full bg-[var(--positive-soft-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--positive-soft-fg)]">
                      {dbHealth.isSuccess ? 'Connected' : 'Checking'}
                    </span>
                  </div>
                  <p className="font-display text-base font-bold">
                    {dbHealth.data?.dialect ?? 'postgresql'}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    <Link
                      to="/foundation"
                      className="theme-focus inline-flex items-center gap-1 text-[var(--positive-fg)] hover:underline"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View system primitives</span>
                    </Link>
                  </p>
                </Card>
              </div>
            </>
          )
        )}
      </div>
    </AppShell>
  );
}
