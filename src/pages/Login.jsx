import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { queloNotify } from '../services/queloNotify';
import { useAuth, getDefaultRouteForRole } from '../contexts/AuthContext';
import { QueloLogo } from '../components/brand/QueloBrand';
import GoogleSignIn from '../components/GoogleSignIn';

const isGoogleAuthConfigured = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const { login, isAuthenticated, user, initializing } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!initializing && isAuthenticated) {
      navigate(getDefaultRouteForRole(user?.role), { replace: true });
    }
  }, [initializing, isAuthenticated, user, navigate]);

  const validate = () => {
    const errors = {};
    if (!identifier.trim()) {
      errors.identifier = 'Please enter your email address or username.';
    }
    if (!password) {
      errors.password = 'Please enter your password.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const trimmed = identifier.trim();
      const response = await login({
        email: trimmed,
        username: trimmed,
        password,
      });
      const loggedUser = response?.user || response;
      queloNotify.success({
        title: 'Welcome back',
        description: 'You are signed in to your Quelo account.',
      });
      navigate(getDefaultRouteForRole(loggedUser?.role), { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        (err?.response?.status === 401
          ? 'Incorrect email/username or password.'
          : 'Unable to sign in right now. Please check your credentials and connection.');
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F8FAF9] text-[#082D2B] flex flex-col justify-center px-5 py-8 sm:px-6 pt-safe pb-safe overflow-y-auto">
      <div className="w-full max-w-[440px] mx-auto quelo-auth-enter">
        {/* Brand & Welcome Header */}
        <header className="mb-7">
          <Link
            to="/home"
            className="inline-block mb-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] rounded-xl"
          >
            <QueloLogo size="sm" />
          </Link>

          <h1 className="text-[26px] sm:text-[28px] font-extrabold tracking-tight text-[#082D2B] leading-tight">
            Welcome back.
          </h1>
          <p className="text-sm text-[#64748B] mt-2 leading-relaxed">
            Sign in to continue to your Quelo account.
          </p>
        </header>

        {/* Form Surface */}
        <main className="bg-white rounded-2xl border border-[#E2E8E7] shadow-[0_2px_12px_rgba(8,45,43,0.04)] p-6 sm:p-8">
          {serverError && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email or Username — clean, icon-free input */}
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-[13px] font-semibold text-[#082D2B] mb-2"
              >
                Email address or username
              </label>
              <input
                id="login-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                disabled={submitting}
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (fieldErrors.identifier) {
                    setFieldErrors((prev) => ({ ...prev, identifier: '' }));
                  }
                }}
                placeholder="you@example.com or username"
                aria-invalid={!!fieldErrors.identifier}
                aria-describedby={fieldErrors.identifier ? 'login-identifier-err' : undefined}
                className={`w-full h-12 px-4 rounded-xl border text-sm text-[#082D2B] placeholder-[#94A3B8] bg-[#F8FAF9] focus:bg-white outline-none transition-all duration-150 disabled:opacity-60 ${
                  fieldErrors.identifier
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-[3px] focus:ring-rose-100'
                    : 'border-[#D8E2E0] focus:border-[#14B8A6] focus:ring-[3px] focus:ring-[#14B8A6]/15'
                }`}
              />
              {fieldErrors.identifier && (
                <p id="login-identifier-err" className="mt-1.5 text-xs text-rose-600 font-medium">
                  {fieldErrors.identifier}
                </p>
              )}
            </div>

            {/* Password — clean flex slot so text and Show/Hide can never overlap */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="login-password"
                  className="block text-[13px] font-semibold text-[#082D2B]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  tabIndex={submitting ? -1 : 0}
                  className="text-xs font-semibold text-[#0D9488] hover:text-[#082D2B] transition-colors focus:outline-none focus-visible:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <div
                className={`flex items-center w-full h-12 rounded-xl border bg-[#F8FAF9] focus-within:bg-white transition-all duration-150 ${
                  fieldErrors.password
                    ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-[3px] focus-within:ring-rose-100'
                    : 'border-[#D8E2E0] focus-within:border-[#14B8A6] focus-within:ring-[3px] focus-within:ring-[#14B8A6]/15'
                }`}
              >
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={submitting}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  placeholder="Enter your password"
                  aria-invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? 'login-password-err' : undefined}
                  className="flex-1 min-w-0 h-full pl-4 pr-2 bg-transparent text-sm text-[#082D2B] placeholder-[#94A3B8] outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="h-full px-3.5 flex items-center justify-center flex-shrink-0 text-[#64748B] hover:text-[#082D2B] transition-colors focus:outline-none focus-visible:text-[#082D2B] disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="login-password-err" className="mt-1.5 text-xs text-rose-600 font-medium">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Primary Sign In Action */}
            <button
              type="submit"
              disabled={submitting}
              className="quelo-btn-primary w-full h-12 rounded-xl text-sm font-bold active:scale-[0.99] mt-1"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#14B8A6]" />
                  <span>Signing in…</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          {/* Secondary Google Sign-In — shown only when OAuth client ID is configured */}
          {isGoogleAuthConfigured && (
            <>
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E2E8E7]" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  or
                </span>
                <div className="h-px flex-1 bg-[#E2E8E7]" />
              </div>
              <GoogleSignIn disabled={submitting} />
            </>
          )}
        </main>

        {/* Clean Footer Registration Prompt */}
        <footer className="mt-7 pb-4 text-center">
          <p className="text-sm text-[#64748B]">
            New to Quelo?{' '}
            <Link
              to="/register"
              className="font-bold text-[#082D2B] hover:text-[#0D9488] underline decoration-[#14B8A6] underline-offset-4 transition-colors"
            >
              Create an account
            </Link>
            .
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Login;
