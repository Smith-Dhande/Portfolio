import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, ArrowLeft, Sun, Moon, ShieldCheck, AlertCircle } from 'lucide-react';
import { authService, DEFAULT_OWNER_EMAIL } from '../services/authService';
import { useTheme } from '../../context/ThemeContext';

export const CrmAuthGate = ({ onAuthenticated }) => {
  const { theme, toggleTheme } = useTheme();
  const [isInitialized, setIsInitialized] = useState(() => authService.isInitialized());
  const [email, setEmail] = useState(() => authService.getRegisteredEmail());
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(() =>
    Math.ceil(authService.getLockoutRemainingMs() / 1000)
  );

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      const rem = Math.ceil(authService.getLockoutRemainingMs() / 1000);
      setLockSeconds(rem);
      if (rem <= 0) setError('');
    }, 500);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Enter both your owner email and passphrase.');
      return;
    }

    if (!isInitialized && password !== confirmPassword) {
      setError('Passphrases do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const session = isInitialized
        ? await authService.login({ email, password, remember })
        : await authService.setupOwner({ email, password });

      setIsInitialized(true);
      onAuthenticated(session);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
      const rem = Math.ceil(authService.getLockoutRemainingMs() / 1000);
      if (rem > 0) setLockSeconds(rem);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col justify-between px-4 py-6 sm:px-8">
      {/* Top utility bar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-text-secondary hover:text-accent-blue transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Public Portfolio</span>
        </Link>

        <button
          type="button"
          onClick={(e) => toggleTheme(e.currentTarget.getBoundingClientRect())}
          className="p-2 rounded-lg border border-border bg-bg-secondary text-text-secondary hover:text-text hover:border-accent-blue transition-colors"
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </header>

      {/* Auth Card */}
      <main className="max-w-md w-full mx-auto my-10">
        <div className="rounded-2xl border border-border bg-bg-secondary p-7 sm:p-9 shadow-sm">
          <div className="flex items-center justify-between pb-5 mb-6 border-b border-border">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1.5">
                <Lock size={12} />
                <span>Private Studio Access</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
                {isInitialized ? 'Owner Sign In' : 'Initialize Owner Access'}
              </h1>
            </div>
            <div className="w-10 h-10 rounded-xl accent-icon-badge flex items-center justify-center shrink-0">
              <ShieldCheck size={18} />
            </div>
          </div>

          <p className="text-xs sm:text-sm text-text-secondary font-sans leading-relaxed mb-6">
            {isInitialized
              ? 'Restricted single-owner workspace for managing leads, clients, revenue, and portfolio content.'
              : `First-time browser setup. Set a private passphrase for ${DEFAULT_OWNER_EMAIL} to lock this studio workspace.`}
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-mono flex items-start gap-2.5"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="crm-email"
                className="block text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-1.5"
              >
                Owner Email
              </label>
              <input
                id="crm-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={DEFAULT_OWNER_EMAIL}
                className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="crm-password"
                className="block text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-1.5"
              >
                {isInitialized ? 'Passphrase' : 'Create Passphrase (min 8 chars)'}
              </label>
              <div className="relative">
                <input
                  id="crm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isInitialized ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your private passphrase"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-bg border border-border text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text transition-colors"
                  aria-label={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {!isInitialized && (
              <div>
                <label
                  htmlFor="crm-confirm-password"
                  className="block text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-1.5"
                >
                  Confirm Passphrase
                </label>
                <input
                  id="crm-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat passphrase"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue transition-colors"
                />
              </div>
            )}

            {isInitialized && (
              <label className="flex items-center gap-2.5 text-xs text-text-secondary cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-border accent-accent-blue"
                />
                <span>Keep this browser unlocked for 7 days</span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting || lockSeconds > 0}
              className="w-full mt-2 py-3 rounded-xl bg-accent-blue text-white font-mono text-xs font-semibold uppercase tracking-wider hover:bg-accent-blue-hover active:scale-[0.99] transition-all disabled:opacity-50"
            >
              {lockSeconds > 0
                ? `Locked (${lockSeconds}s)`
                : submitting
                  ? 'Verifying...'
                  : isInitialized
                    ? 'Unlock Studio CRM'
                    : 'Set Passphrase & Enter'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-border text-[11px] font-mono text-text-muted leading-relaxed">
            Secured with HttpOnly JWT session cookies, bcrypt hashing, and backend login rate
            limiting. Default owner seeded via <code className="text-text-secondary">Server/.env</code>.
          </div>
        </div>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center text-[11px] font-mono text-text-muted">
        Sumit Dhande · Portfolio CRM Workspace
      </footer>
    </div>
  );
};
