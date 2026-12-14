import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Phone,
  User,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Users,
  Building2,
  Check,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { queloNotify } from '../services/queloNotify';
import { useAuth } from '../contexts/AuthContext';
import { queloInstitutionsAPI } from '../services/queloApi';
import { QueloLogo } from '../components/brand/QueloBrand';

const ACCOUNT_TYPES = [
  {
    id: 'COMMUNITY_MEMBER',
    title: 'Community Member',
    description: 'Join queues and recover lost belongings.',
    icon: Users,
  },
  {
    id: 'INSTITUTION_REP',
    title: 'Institution Representative',
    description: 'Manage queues, branches and claims.',
    icon: Building2,
  },
];

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [accountType, setAccountType] = useState('COMMUNITY_MEMBER');

  // Core registration fields (matching backend RegisterRequest)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Optional conditional institution application fields (submitted for Platform Admin approval)
  const [institutionName, setInstitutionName] = useState('');
  const [institutionCategory, setInstitutionCategory] = useState('Healthcare');
  const [institutionCity, setInstitutionCity] = useState('');
  const [institutionCountry, setInstitutionCountry] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const clearError = (key) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!firstName.trim()) errors.firstName = 'First name is required.';
    if (!lastName.trim()) errors.lastName = 'Last name is required.';
    if (!username.trim() || username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!phoneNumber.trim()) errors.phoneNumber = 'Phone number is required.';
    if (!password || password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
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
      // Never auto-grant administrative privileges during self-registration.
      // All self-registered accounts start with standard USER permissions;
      // institution representatives are elevated only after Platform Admin approval.
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
        role: 'USER',
      });

      // If Institution Representative provided institution details, submit a PENDING application
      if (accountType === 'INSTITUTION_REP' && institutionName.trim()) {
        try {
          await queloInstitutionsAPI.apply({
            name: institutionName.trim(),
            category: institutionCategory,
            city: institutionCity.trim(),
            country: institutionCountry.trim(),
            contactEmail: email.trim(),
            contactPhone: phoneNumber.trim(),
            description: `Submitted during registration by ${firstName.trim()} ${lastName.trim()}.`,
          });
          queloNotify.success({
            title: 'Account created',
            description: 'Your institution application has been submitted for admin review.',
          });
        } catch {
          queloNotify.info({
            title: 'Account created',
            description: 'You can complete your institution application from Profile.',
          });
        }
      } else {
        queloNotify.success({
          title: 'Account created',
          description: 'Sign in to continue to your Quelo account.',
        });
      }

      navigate('/login', { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        'Registration could not be completed. Please review your details and try again.';
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F8FAF9] text-[#082D2B] flex flex-col justify-center px-4 py-6 sm:px-6 pt-safe pb-safe">
      <div className="w-full max-w-[480px] mx-auto quelo-auth-enter">
        {/* Top Back Navigation + Brand */}
        <header className="mb-5">
          <div className="flex items-center justify-between mb-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#082D2B] transition-colors py-1.5 pr-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to sign in</span>
            </Link>
            <QueloLogo size="sm" />
          </div>

          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#082D2B] leading-tight">
            Create your account.
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            One Quelo account connects SmartQueue and Lost &amp; Found.
          </p>
        </header>

        {/* White Registration Surface */}
        <main className="bg-white rounded-3xl border border-[#E2E8E7] shadow-card p-5 sm:p-7 space-y-5">
          {/* Account Type Selector Cards */}
          <div>
            <p id="account-type-label" className="text-xs font-semibold text-[#082D2B] mb-2.5">
              Choose how you&apos;ll use Quelo
            </p>
            <div
              role="radiogroup"
              aria-labelledby="account-type-label"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            >
              {ACCOUNT_TYPES.map(({ id, title, description, icon: Icon }) => {
                const selected = accountType === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={submitting}
                    onClick={() => setAccountType(id)}
                    className={`relative text-left p-3.5 rounded-2xl border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] ${
                      selected
                        ? 'bg-[#E8F7F4] border-[#14B8A6] shadow-xs'
                        : 'bg-white border-[#E2E8E7] hover:border-[#CBD5E1] hover:bg-[#F8FAF9]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                          selected ? 'bg-[#082D2B] text-[#14B8A6]' : 'bg-[#F8FAF9] text-[#64748B]'
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                          selected
                            ? 'bg-[#14B8A6] border-[#14B8A6] text-white scale-100'
                            : 'border-[#CBD5E1] bg-white scale-95'
                        }`}
                        aria-hidden="true"
                      >
                        {selected && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#082D2B] leading-snug">{title}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5 leading-relaxed">{description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Server Error */}
          {serverError && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-medium flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            {/* First & Last Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-first-name" className="block text-xs font-semibold text-[#082D2B] mb-1">
                  First name <span className="text-[#14B8A6]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-first-name"
                    type="text"
                    autoComplete="given-name"
                    autoCapitalize="words"
                    disabled={submitting}
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      clearError('firstName');
                    }}
                    placeholder="Alex"
                    aria-invalid={!!fieldErrors.firstName}
                    className={`quelo-input h-11 pl-10 rounded-xl ${fieldErrors.firstName ? 'border-rose-400' : ''}`}
                  />
                </div>
                {fieldErrors.firstName && <p className="mt-1 text-[11px] text-rose-600">{fieldErrors.firstName}</p>}
              </div>

              <div>
                <label htmlFor="reg-last-name" className="block text-xs font-semibold text-[#082D2B] mb-1">
                  Last name <span className="text-[#14B8A6]">*</span>
                </label>
                <input
                  id="reg-last-name"
                  type="text"
                  autoComplete="family-name"
                  autoCapitalize="words"
                  disabled={submitting}
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    clearError('lastName');
                  }}
                  placeholder="Morgan"
                  aria-invalid={!!fieldErrors.lastName}
                  className={`quelo-input h-11 rounded-xl ${fieldErrors.lastName ? 'border-rose-400' : ''}`}
                />
                {fieldErrors.lastName && <p className="mt-1 text-[11px] text-rose-600">{fieldErrors.lastName}</p>}
              </div>
            </div>

            {/* Username */}
            <div>
              <label htmlFor="reg-username" className="block text-xs font-semibold text-[#082D2B] mb-1">
                Username <span className="text-[#14B8A6]">*</span>
              </label>
              <input
                id="reg-username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                disabled={submitting}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  clearError('username');
                }}
                placeholder="alexmorgan"
                aria-invalid={!!fieldErrors.username}
                className={`quelo-input h-11 rounded-xl ${fieldErrors.username ? 'border-rose-400' : ''}`}
              />
              {fieldErrors.username && <p className="mt-1 text-[11px] text-rose-600">{fieldErrors.username}</p>}
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#082D2B] mb-1">
                Email address <span className="text-[#14B8A6]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  disabled={submitting}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError('email');
                  }}
                  placeholder="alex@example.com"
                  aria-invalid={!!fieldErrors.email}
                  className={`quelo-input h-11 pl-10 rounded-xl ${fieldErrors.email ? 'border-rose-400' : ''}`}
                />
              </div>
              {fieldErrors.email && <p className="mt-1 text-[11px] text-rose-600">{fieldErrors.email}</p>}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#082D2B] mb-1">
                Phone number <span className="text-[#14B8A6]">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  disabled={submitting}
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    clearError('phoneNumber');
                  }}
                  placeholder="+250 788 000 000"
                  aria-invalid={!!fieldErrors.phoneNumber}
                  className={`quelo-input h-11 pl-10 rounded-xl ${fieldErrors.phoneNumber ? 'border-rose-400' : ''}`}
                />
              </div>
              {fieldErrors.phoneNumber && <p className="mt-1 text-[11px] text-rose-600">{fieldErrors.phoneNumber}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold text-[#082D2B] mb-1">
                Password <span className="text-[#14B8A6]">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  disabled={submitting}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError('password');
                  }}
                  placeholder="At least 6 characters"
                  aria-invalid={!!fieldErrors.password}
                  className={`quelo-input h-11 pl-10 pr-12 rounded-xl ${fieldErrors.password ? 'border-rose-400' : ''}`}
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#082D2B] hover:bg-[#F8FAF9] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1 text-[11px] text-rose-600">{fieldErrors.password}</p>}
            </div>

            {/* Conditional Institution Representative Section */}
            {accountType === 'INSTITUTION_REP' && (
              <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#D8E2E0] space-y-3 quelo-auth-enter">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#14B8A6] flex-shrink-0 mt-0.5" />
                  <div className="text-[11px] text-[#475569] leading-relaxed">
                    <p className="font-bold text-[#082D2B]">Platform approval required</p>
                    <p className="mt-0.5">
                      Institution workspaces are activated only after review by a Quelo Platform Administrator.
                      Optionally include your institution details below to submit an application now.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    disabled={submitting}
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="Institution name (optional)"
                    aria-label="Institution name"
                    className="quelo-input h-10 text-xs rounded-xl"
                  />
                  <select
                    disabled={submitting}
                    value={institutionCategory}
                    onChange={(e) => setInstitutionCategory(e.target.value)}
                    aria-label="Institution category"
                    className="quelo-input h-10 text-xs rounded-xl"
                  >
                    <option value="Healthcare">Healthcare</option>
                    <option value="Civic Services">Civic Services</option>
                    <option value="Education">Education</option>
                    <option value="Banking">Banking</option>
                    <option value="Community">Community</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    disabled={submitting}
                    value={institutionCity}
                    onChange={(e) => setInstitutionCity(e.target.value)}
                    placeholder="City (optional)"
                    aria-label="Institution city"
                    className="quelo-input h-10 text-xs rounded-xl"
                  />
                  <input
                    type="text"
                    disabled={submitting}
                    value={institutionCountry}
                    onChange={(e) => setInstitutionCountry(e.target.value)}
                    placeholder="Country (optional)"
                    aria-label="Institution country"
                    className="quelo-input h-10 text-xs rounded-xl"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="quelo-btn-primary w-full h-12 rounded-2xl text-sm font-bold active:scale-[0.99] mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#14B8A6]" />
                  <span>Creating account…</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4 text-[#14B8A6]" />
                </>
              )}
            </button>
          </form>
        </main>

        {/* Sign-In Prompt */}
        <footer className="mt-6 text-center space-y-2">
          <p className="text-sm text-[#64748B]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-[#082D2B] hover:text-[#0D9488] underline decoration-[#14B8A6] underline-offset-4 transition-colors"
            >
              Sign in.
            </Link>
          </p>
          <p className="text-[11px] text-[#94A3B8]">
            Connect. Access. Belong.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Register;
