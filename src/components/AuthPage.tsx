import { useState } from 'react';
import { Eye, EyeOff, Shield, Mail, Lock, User, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useLanguage } from '../lib/language';

interface AuthPageProps {
  initialMode: 'login' | 'register';
  onModeChange: (mode: 'login' | 'register') => void;
  onForgotPassword: () => void;
  onSuccess: () => void;
  onHome: () => void;
  onPrivacy: () => void;
}

export default function AuthPage({ initialMode, onModeChange, onForgotPassword, onSuccess, onHome, onPrivacy }: AuthPageProps) {
  const { signIn, signUp } = useAuth();
  const { t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const switchMode = (newMode: 'login' | 'register') => {
    setMode(newMode);
    setError(null);
    setSuccess(null);
    setEmailError(null);
    setPasswordError(null);
    setConfirmError(null);
    setNameError(null);
    onModeChange(newMode);
  };

  const validateEmail = (value: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value) { setEmailError('Email address is required'); return false; }
    if (!re.test(value)) { setEmailError('Please enter a valid email address'); return false; }
    setEmailError(null);
    return true;
  };

  const validatePassword = (value: string): boolean => {
    if (!value) { setPasswordError('Password is required'); return false; }
    if (value.length < 6) { setPasswordError('Password must be at least 6 characters'); return false; }
    setPasswordError(null);
    return true;
  };

  const handleLogin = async () => {
    setError(null);
    const emailValid = validateEmail(email);
    const passValid = validatePassword(password);
    if (!emailValid || !passValid) return;

    setLoading(true);
    const { error: signInError } = await signIn(email, password);
    setLoading(false);

    if (signInError) {
      setError(signInError);
      return;
    }
    onSuccess();
  };

  const handleRegister = async () => {
    setError(null);
    setSuccess(null);

    const emailValid = validateEmail(email);
    const passValid = validatePassword(password);

    if (!displayName.trim()) { setNameError('Full name is required'); }
    else { setNameError(null); }

    if (password !== confirmPassword) {
      setConfirmError('Passwords do not match');
    } else {
      setConfirmError(null);
    }

    if (!acceptTerms) {
      setError('Please accept the privacy policy and terms to continue');
      return;
    }

    if (!emailValid || !passValid || !displayName.trim() || password !== confirmPassword || !acceptTerms) return;

    setLoading(true);
    const { error: signUpError } = await signUp(email, password, displayName.trim());
    setLoading(false);

    if (signUpError) {
      setError(signUpError);
      return;
    }

    setSuccess('Account created successfully! You are now signed in.');
    setTimeout(() => onSuccess(), 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') handleLogin();
    else handleRegister();
  };

  const inputClass = "w-full pl-11 pr-4 py-3 border-2 rounded-xl text-sm text-slate-800 bg-white focus:outline-none transition-colors";
  const errorInputClass = "border-red-300 focus:border-red-500";
  const normalInputClass = "border-slate-200 focus:border-blue-500";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 pt-24 pb-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6">
          <button onClick={onHome} className="inline-flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-3">
            {mode === 'login' ? t('auth.signInTitle') : t('auth.registerTitle')}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {mode === 'login' ? t('auth.signInSubtitle') : t('auth.registerSubtitle')}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-white border-2 border-slate-200 rounded-xl p-1 mb-6 shadow-sm">
          <button
            onClick={() => switchMode('login')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              mode === 'login' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t('auth.signInTab')}
          </button>
          <button
            onClick={() => switchMode('register')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              mode === 'register' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t('auth.registerTab')}
          </button>
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="display-name" className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="display-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className={`${inputClass} ${nameError ? errorInputClass : normalInputClass}`}
                    autoComplete="name"
                  />
                </div>
                {nameError && <p className="text-xs text-red-500 mt-1.5">{nameError}</p>}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (emailError) validateEmail(e.target.value); }}
                  placeholder="you@example.com"
                  className={`${inputClass} ${emailError ? errorInputClass : normalInputClass}`}
                  autoComplete="email"
                />
              </div>
              {emailError && <p className="text-xs text-red-500 mt-1.5">{emailError}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (passwordError) validatePassword(e.target.value); }}
                  placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
                  className={`${inputClass} pr-11 ${passwordError ? errorInputClass : normalInputClass}`}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && <p className="text-xs text-red-500 mt-1.5">{passwordError}</p>}
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="confirm-password" className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); if (confirmError) { if (e.target.value === password) setConfirmError(null); } }}
                    placeholder="Re-enter your password"
                    className={`${inputClass} ${confirmError ? errorInputClass : normalInputClass}`}
                    autoComplete="new-password"
                  />
                </div>
                {confirmError && <p className="text-xs text-red-500 mt-1.5">{confirmError}</p>}
              </div>
            )}

            {mode === 'register' && (
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-500 leading-relaxed">
                  I agree to the{' '}
                  <button type="button" onClick={onPrivacy} className="text-blue-700 hover:text-blue-900 underline font-semibold">
                    privacy policy and terms
                  </button>
                  . I understand that Civic Copilot is not a government website and does not store Aadhaar numbers or bank credentials.
                </span>
              </label>
            )}

            {error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-700/20"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {mode === 'login' ? t('auth.signInButton') : t('auth.createButton')}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {mode === 'login' && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors"
                >
                  {t('auth.forgotPassword')}
                </button>
              </div>
            )}
          </form>

          <div className="mt-5 pt-5 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              {mode === 'login' ? t('auth.noAccount') : t('auth.haveAccount')}
              <button
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="font-semibold text-blue-700 hover:text-blue-900 transition-colors"
              >
                {mode === 'login' ? t('auth.registerLink') : t('auth.signInLink')}
              </button>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          Your password is securely handled by Supabase Auth. We never store passwords in plain text.
        </p>
      </div>
    </div>
  );
}
