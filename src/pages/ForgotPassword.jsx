import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, CheckCircle2, HelpCircle } from 'lucide-react';
import { QueloLogo } from '../components/brand/QueloBrand';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter the email address associated with your account.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="min-h-[100dvh] bg-[#F8FAF9] text-[#082D2B] flex flex-col justify-center px-4 py-6 sm:px-6 pt-safe pb-safe">
      <div className="w-full max-w-[420px] mx-auto quelo-auth-enter">
        <header className="mb-6">
          <div className="flex items-center justify-between mb-5">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#082D2B] transition-colors py-1.5 pr-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to sign in</span>
            </Link>
            <QueloLogo size="sm" />
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#082D2B]">
            Reset your password.
          </h1>
          <p className="text-sm text-[#64748B] mt-1.5">
            Enter your account email and we&apos;ll guide you through recovery.
          </p>
        </header>

        <main className="bg-white rounded-3xl border border-[#E2E8E7] shadow-card p-6 sm:p-7">
          {submitted ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-2xl bg-[#E8F7F4] text-[#14B8A6] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base font-bold text-[#082D2B]">Recovery request noted</h2>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  For security, password resets for <strong className="text-[#082D2B]">{email}</strong> are verified through your institution administrator or Quelo support at <strong>support@quelo.app</strong>.
                </p>
              </div>
              <Link to="/login" className="quelo-btn-primary w-full h-11 rounded-2xl text-sm">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-[#082D2B] mb-1.5">
                  Account email address
                </label>
                <div className="relative">
                  <Mail className="w-[18px] h-[18px] text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@example.com"
                    className={`quelo-input h-12 pl-10 rounded-2xl ${error ? 'border-rose-400' : ''}`}
                  />
                </div>
                {error && <p className="mt-1.5 text-xs text-rose-600 font-medium">{error}</p>}
              </div>

              <button type="submit" className="quelo-btn-primary w-full h-12 rounded-2xl text-sm font-bold">
                Continue
              </button>

              <div className="pt-2 flex items-start gap-2 text-[11px] text-[#64748B]">
                <HelpCircle className="w-4 h-4 text-[#14B8A6] flex-shrink-0 mt-0.5" />
                <span>Need direct assistance? Contact support@quelo.app from your registered email.</span>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};

export default ForgotPassword;
