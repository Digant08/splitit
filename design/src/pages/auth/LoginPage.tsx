import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogIn } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { AuthLayout } from './AuthLayout';

export function LoginPage() {
  const { signInDemo } = usePrototype();
  const navigate = useNavigate();

  const [email, setEmail] = useState('aarav.mehta@iitb.ac.in');
  const [password, setPassword] = useState('splitit-demo-pass');
  const [errorText, setErrorText] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorText(null);
    if (!email.includes('@') || !password.trim()) {
      setErrorText('Enter your verified email and password.');
      return;
    }
    if (password === 'wrong') {
      setErrorText('Incorrect email or password. Try any non-empty demo password.');
      return;
    }
    signInDemo(undefined, email);
    navigate('/dashboard');
  }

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
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Welcome back
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Log in to your verified SplitIt account.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              signInDemo();
              navigate('/dashboard');
            }}
            className="theme-focus flex min-h-[44px] w-full items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-raised)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
          >
            Continue with Google (Demo)
          </button>

          {errorText && (
            <div
              role="alert"
              className="rounded-[var(--radius-control)] bg-[var(--negative-soft-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--negative-soft-fg)]"
            >
              {errorText}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[var(--text-muted)]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-pass"
                  className="block text-xs font-semibold text-[var(--text-muted)]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[var(--positive-fg)] underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="theme-focus min-h-[44px] w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-raised)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            <button
              type="submit"
              className="theme-focus flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-bg)] px-4 py-2.5 text-sm font-bold text-[var(--accent-fg)]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Log in</span>
            </button>
          </form>

          <p className="text-center text-xs text-[var(--text-muted)]">
            New to SplitIt?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[var(--positive-fg)] underline"
            >
              Sign up with OTP
            </Link>
          </p>
        </section>
      </div>
    </AuthLayout>
  );
}
