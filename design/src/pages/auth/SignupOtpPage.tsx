import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, MailCheck, RefreshCw } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { AuthLayout } from './AuthLayout';

const DEMO_OTP = '482910';

export function SignupOtpPage() {
  const { signInDemo, pushToast } = usePrototype();
  const navigate = useNavigate();

  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [name, setName] = useState('Aarav Mehta');
  const [email, setEmail] = useState('aarav.mehta@iitb.ac.in');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [expirySeconds, setExpirySeconds] = useState(600);
  const [cooldownSeconds, setCooldownSeconds] = useState(60);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (step !== 'otp') return;
    const timer = window.setInterval(() => {
      setExpirySeconds((prev) => Math.max(0, prev - 1));
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorText(null);
    if (!name.trim() || !email.includes('@') || password.length < 8) {
      setErrorText(
        'Enter your name, a valid email address, and a password of at least 8 characters.'
      );
      return;
    }
    setStep('otp');
    setExpirySeconds(600);
    setCooldownSeconds(60);
    setAttemptsLeft(5);
    pushToast({ message: `Verification OTP sent to ${email} (demo code: ${DEMO_OTP})` });
  }

  function handleVerifyOtp(event: FormEvent) {
    event.preventDefault();
    setErrorText(null);
    if (attemptsLeft <= 0) {
      setErrorText('Too many incorrect OTP attempts. Request a fresh code.');
      return;
    }
    if (otp.trim() !== DEMO_OTP) {
      const nextAttempts = attemptsLeft - 1;
      setAttemptsLeft(nextAttempts);
      setErrorText(
        `Invalid verification code. ${nextAttempts} attempt${nextAttempts === 1 ? '' : 's'} remaining. (Demo OTP: ${DEMO_OTP})`
      );
      return;
    }
    signInDemo(name, email);
    navigate('/dashboard');
  }

  function handleResend() {
    if (cooldownSeconds > 0) return;
    setCooldownSeconds(60);
    setExpirySeconds(600);
    setAttemptsLeft(5);
    setErrorText(null);
    pushToast({ message: `Sent a new OTP to ${email} (demo code: ${DEMO_OTP})` });
  }

  const mins = String(Math.floor(expirySeconds / 60)).padStart(2, '0');
  const secs = String(expirySeconds % 60).padStart(2, '0');

  return (
    <AuthLayout>
      <div className="mx-auto max-w-md space-y-5">
        <Link
          to="/welcome"
          className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to welcome</span>
        </Link>

        <section className="theme-surface p-6 space-y-5">
          {step === 'form' ? (
            <>
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Create your account
                </h1>
                <p className="text-sm text-[var(--text-muted)]">
                  Account activates only after verifying your email OTP.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  signInDemo('Aarav Mehta', 'aarav.mehta@gmail.com');
                  navigate('/dashboard');
                }}
                className="theme-focus flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-raised)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
              >
                <span>Continue with Google (Demo)</span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[var(--border-subtle)]" />
                <span className="mx-3 text-xs text-[var(--text-muted)]">or email</span>
                <div className="flex-grow border-t border-[var(--border-subtle)]" />
              </div>

              {errorText && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--negative-soft-fg)]"
                >
                  {errorText}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-email"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    College or personal email
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-pass"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    Password (min 8 characters)
                  </label>
                  <input
                    id="signup-pass"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <button
                  type="submit"
                  className="theme-focus flex min-h-[48px] w-full items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-bold text-[var(--accent-fg)]"
                >
                  Send 6-digit OTP
                </button>
              </form>

              <p className="text-center text-xs text-[var(--text-muted)]">
                Already verified?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[var(--positive-fg)] underline"
                >
                  Log in
                </Link>
              </p>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--positive-soft-bg)] text-[var(--positive-soft-fg)]">
                  <MailCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Verify your email
                </h1>
                <p className="text-sm text-[var(--text-muted)]">
                  Enter the 6-digit OTP sent to <strong>{email}</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] bg-[var(--bg-raised)] px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  Expires in {mins}:{secs}
                </span>
                <span className="font-semibold text-[var(--text-muted)]">
                  {attemptsLeft}/5 attempts left · Demo OTP: <strong>{DEMO_OTP}</strong>
                </span>
              </div>

              {errorText && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--negative-soft-fg)]"
                >
                  {errorText}
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-otp"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    6-digit verification code
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder={DEMO_OTP}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="theme-focus min-h-[48px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] pl-10 pr-3 font-display text-lg font-bold tracking-[0.25em] tabular-nums text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="theme-focus flex min-h-[48px] w-full items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-bold text-[var(--accent-fg)]"
                >
                  Verify &amp; Create Account
                </button>
              </form>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="theme-focus min-h-[44px] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={cooldownSeconds > 0}
                  onClick={handleResend}
                  className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold text-[var(--positive-fg)] disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {cooldownSeconds > 0 ? `Resend in ${cooldownSeconds}s` : 'Resend OTP'}
                  </span>
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </AuthLayout>
  );
}
