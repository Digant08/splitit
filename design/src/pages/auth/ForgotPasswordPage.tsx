import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { AuthLayout } from './AuthLayout';

export function ForgotPasswordPage() {
  const { pushToast } = usePrototype();
  const navigate = useNavigate();

  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('aarav.mehta@iitb.ac.in');
  const [code, setCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);

  function handleSendCode(event: FormEvent) {
    event.preventDefault();
    setErrorText(null);
    if (!email.includes('@')) {
      setErrorText('Enter your registered email address.');
      return;
    }
    setStep('reset');
    pushToast({ message: `Password reset OTP sent to ${email} (demo: 482910)` });
  }

  function handleReset(event: FormEvent) {
    event.preventDefault();
    setErrorText(null);
    if (code.trim().length < 6 || newPass.length < 8) {
      setErrorText('Enter the 6-digit code and a new password (min 8 chars).');
      return;
    }
    setStep('done');
    pushToast({ message: 'Password updated successfully' });
  }

  return (
    <AuthLayout>
      <div className="mx-auto max-w-md space-y-5">
        <Link
          to="/login"
          className="theme-focus inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to log in</span>
        </Link>

        <section className="theme-surface p-6 space-y-5">
          {step === 'request' && (
            <>
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Reset password
                </h1>
                <p className="text-sm text-[var(--text-muted)]">
                  We&apos;ll send a 6-digit recovery code to your verified email.
                </p>
              </div>
              {errorText && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--negative-soft-fg)]"
                >
                  {errorText}
                </div>
              )}
              <form onSubmit={handleSendCode} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="forgot-email"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    Email address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <button
                  type="submit"
                  className="theme-focus flex min-h-[48px] w-full items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-bold text-[var(--accent-fg)]"
                >
                  Send recovery code
                </button>
              </form>
            </>
          )}

          {step === 'reset' && (
            <>
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Set a new password
                </h1>
                <p className="text-sm text-[var(--text-muted)]">
                  Enter any 6-digit demo code (e.g. 482910) sent to {email}.
                </p>
              </div>
              {errorText && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--negative-soft-fg)]"
                >
                  {errorText}
                </div>
              )}
              <form onSubmit={handleReset} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-code"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    Recovery code
                  </label>
                  <input
                    id="reset-code"
                    type="text"
                    maxLength={6}
                    placeholder="482910"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 font-display font-bold tracking-widest text-[var(--text-primary)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-pass"
                    className="block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    New password (min 8 chars)
                  </label>
                  <input
                    id="reset-pass"
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <button
                  type="submit"
                  className="theme-focus flex min-h-[48px] w-full items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-bold text-[var(--accent-fg)]"
                >
                  Update password
                </button>
              </form>
            </>
          )}

          {step === 'done' && (
            <div className="space-y-4 text-center py-2">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--positive-soft-bg)] text-[var(--positive-soft-fg)]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Password updated
              </h1>
              <p className="text-sm text-[var(--text-muted)]">
                You can now log in to SplitIt with your new password.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="theme-focus inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-bold text-[var(--accent-fg)]"
              >
                Go to Log in
              </button>
            </div>
          )}
        </section>
      </div>
    </AuthLayout>
  );
}
