import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { formatINR } from '../../lib/format';
import { AuthLayout } from './AuthLayout';

export function WelcomePage() {
  const { signInDemo } = usePrototype();
  const navigate = useNavigate();

  function handleEnterDemo() {
    signInDemo();
    navigate('/dashboard');
  }

  return (
    <AuthLayout>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--positive-soft-bg)] px-3 py-1 text-xs font-bold text-[var(--positive-soft-fg)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Built for Indian hostels, trips &amp; mess clubs</span>
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-[var(--text-primary)]">
            Split shared expenses in <span className="text-[var(--positive-fg)]">₹</span>{' '}
            without losing a paisa.
          </h1>

          <p className="max-w-xl text-base text-[var(--text-muted)]">
            Track multi-payer Goa villas, hostel Wi-Fi bills, and midnight chai runs with
            exact integer-paise math, largest-remainder splits, simplified settle-up
            plans, and one-tap UPI deep links.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleEnterDemo}
              className="theme-focus inline-flex min-h-[48px] items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-5 py-3 text-sm font-bold text-[var(--accent-fg)] transition-transform active:scale-95"
            >
              <span>Open Prototype App</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link
              to="/signup"
              className="theme-focus inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              Create Account (OTP)
            </Link>

            <Link
              to="/login"
              className="theme-focus inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              Log in
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="theme-surface p-3.5 space-y-1">
              <CheckCircle2
                className="h-4 w-4 text-[var(--positive-fg)]"
                aria-hidden="true"
              />
              <p className="text-xs font-bold text-[var(--text-primary)]">
                Exact paise math
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Zero float rounding errors on splits or totals.
              </p>
            </div>
            <div className="theme-surface p-3.5 space-y-1">
              <Smartphone
                className="h-4 w-4 text-[var(--sky-soft-fg)]"
                aria-hidden="true"
              />
              <p className="text-xs font-bold text-[var(--text-primary)]">
                UPI-ready settle up
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Simplify debts + one-tap upi://pay deep links.
              </p>
            </div>
            <div className="theme-surface p-3.5 space-y-1">
              <ShieldCheck
                className="h-4 w-4 text-[var(--violet-soft-fg)]"
                aria-hidden="true"
              />
              <p className="text-xs font-bold text-[var(--text-primary)]">
                Verified accounts
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                10-min email OTP or Google sign-in.
              </p>
            </div>
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="lg:col-span-5">
          <div className="theme-hero p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-hero-muted)]">
                Live sample ledger
              </span>
              <span className="rounded-full bg-[var(--positive-soft-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--positive-soft-fg)]">
                Indian grouping
              </span>
            </div>

            <div>
              <span className="text-xs text-[var(--text-hero-muted)]">
                Goa Sem-Break &apos;26 · Net standing
              </span>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[var(--text-hero)]">
                {formatINR(12345650)}
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  label: 'Anjuna Beach Villa',
                  tag: 'Equal · Multi-payer',
                  amt: '+₹3,600.00',
                },
                { label: 'Thalassa Sunset Dinner', tag: 'Exact', amt: '-₹980.00' },
                { label: 'Scooter Rentals', tag: 'Shares 2:1:1:1', amt: '+₹1,890.00' },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    backgroundColor: 'var(--hero-subcard-bg)',
                    borderColor: 'var(--hero-subcard-border)',
                  }}
                  className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-hero)]">
                      {row.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-hero-muted)]">{row.tag}</p>
                  </div>
                  <span className="font-display text-xs font-bold tabular-nums text-[var(--hero-positive-fg)]">
                    {row.amt}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
