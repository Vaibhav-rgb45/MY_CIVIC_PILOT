import { useState, useEffect } from 'react';
import { Mail, ArrowLeft, AlertCircle, CheckCircle, Shield, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

interface ForgotPasswordProps {
  onBack: () => void;
  onHome: () => void;
}

export default function ForgotPassword({ onBack, onHome }: ForgotPasswordProps) {
  const { resetPassword, user } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  // New password fields (for recovery flow)
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  // If a user session exists on this page, we're in the recovery flow
  const isRecoveryFlow = !!user;

  const validateEmail = (value: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value) { setEmailError('Email address is required'); return false; }
    if (!re.test(value)) { setEmailError('Please enter a valid email address'); return false; }
    setEmailError(null);
    return true;
  };

  const validateNewPassword = (value: string): boolean => {
    if (!value) { setPasswordError('New password is required'); return false; }
    if (value.length < 6) { setPasswordError('Password must be at least 6 characters'); return false; }
    setPasswordError(null);
    return true;
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateEmail(email)) return;

    setLoading(true);
    const { error: resetError } = await resetPassword(email);
    setLoading(false);

    if (resetError) {
      setError(resetError);
      return;
    }

    setSuccess(true);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPasswordUpdated(false);

    const passValid = validateNewPassword(newPassword);
    if (newPassword !== confirmNewPassword) {
      setConfirmError('Passwords do not match');
    } else {
      setConfirmError(null);
    }

    if (!passValid || newPassword !== confirmNewPassword) return;

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setPasswordUpdated(true);
  };

  // Clear any stale success state when switching between flows
  useEffect(() => {
    setSuccess(false);
    setError(null);
  }, [isRecoveryFlow]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 pt-24 pb-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <button onClick={onHome} className="inline-flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-3">
            {isRecoveryFlow ? 'Set a New Password' : 'Reset Your Password'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {isRecoveryFlow
              ? 'Enter your new password below to complete the reset.'
              : "Enter your email address and we'll send you a secure link to reset your password."}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6">
          {/* Recovery flow: set new password */}
          {isRecoveryFlow && !passwordUpdated && (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label htmlFor="new-password" className="block text-sm font-semibold text-slate-700 mb-1.5">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); if (passwordError) validateNewPassword(e.target.value); }}
                    placeholder="At least 6 characters"
                    className={`w-full pl-11 pr-11 py-3 border-2 rounded-xl text-sm text-slate-800 bg-white focus:outline-none transition-colors ${
                      passwordError ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-blue-500'
                    }`}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((s) => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordError && <p className="text-xs text-red-500 mt-1.5">{passwordError}</p>}
              </div>

              <div>
                <label htmlFor="confirm-new-password" className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="confirm-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={confirmNewPassword}
                    onChange={(e) => { setConfirmNewPassword(e.target.value); if (confirmError && e.target.value === newPassword) setConfirmError(null); }}
                    placeholder="Re-enter your new password"
                    className={`w-full pl-11 pr-4 py-3 border-2 rounded-xl text-sm text-slate-800 bg-white focus:outline-none transition-colors ${
                      confirmError ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-blue-500'
                    }`}
                    autoComplete="new-password"
                  />
                </div>
                {confirmError && <p className="text-xs text-red-500 mt-1.5">{confirmError}</p>}
              </div>

              {error && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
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
                  'Update Password'
                )}
              </button>
            </form>
          )}

          {/* Recovery flow: success */}
          {isRecoveryFlow && passwordUpdated && (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
              <h2 className="font-bold text-slate-800 text-lg mb-2">Password Updated</h2>
              <p className="text-sm text-slate-500 leading-relaxed mb-5">
                Your password has been changed successfully. You can now continue using your account with your new password.
              </p>
              <button
                onClick={onHome}
                className="flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900 transition-colors mx-auto"
              >
                Back to Home
              </button>
            </div>
          )}

          {/* Request reset flow: success */}
          {!isRecoveryFlow && success && (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
              <h2 className="font-bold text-slate-800 text-lg mb-2">Check your email</h2>
              <p className="text-sm text-slate-500 leading-relaxed mb-5">
                If an account exists for <span className="font-semibold text-slate-700">{email}</span>, you will receive a password reset link shortly. The link will expire, so please check your inbox soon.
              </p>
              <p className="text-xs text-slate-400 mb-6">
                For security reasons, we don't confirm whether an email address is registered.
              </p>
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900 transition-colors mx-auto"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </button>
            </div>
          )}

          {/* Request reset flow: form */}
          {!isRecoveryFlow && !success && (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if (emailError) validateEmail(e.target.value); }}
                    placeholder="you@example.com"
                    className={`w-full pl-11 pr-4 py-3 border-2 rounded-xl text-sm text-slate-800 bg-white focus:outline-none transition-colors ${
                      emailError ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-blue-500'
                    }`}
                    autoComplete="email"
                  />
                </div>
                {emailError && <p className="text-xs text-red-500 mt-1.5">{emailError}</p>}
              </div>

              {error && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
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
                  'Send Reset Link'
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={onBack}
                  className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors mx-auto"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
