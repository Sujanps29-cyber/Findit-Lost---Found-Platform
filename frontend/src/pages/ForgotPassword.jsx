import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { AmbientBackground } from '../components/common/AmbientBackground';
import { BrandLogo } from '../components/common/BrandLogo';
import { authService } from '../services/authService';
import { extractApiError } from '../services/api';

export default function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const tokenParam = searchParams.get('token') || '';

  const [email, setEmail] = useState('');
  const [token, setToken] = useState(tokenParam);
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState(tokenParam ? 'reset' : 'request');
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setStatusMessage(
        res.message ||
          'If an account exists for this email, reset instructions have been dispatched.'
      );
    } catch (err) {
      setError(extractApiError(err, 'Unable to request password reset.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    setLoading(true);
    try {
      const res = await authService.resetPassword({ token, password });
      setStatusMessage(res.message || 'Password updated successfully. You may now sign in.');
    } catch (err) {
      setError(extractApiError(err, 'Invalid or expired reset token.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <AmbientBackground variant="auth" />
      <div className="mb-8">
        <BrandLogo />
      </div>

      <div className="w-full max-w-md surface-card rounded-2xl p-7 sm:p-8 shadow-elevated">
        <div className="flex items-center justify-between mb-4">
          <h1 className="font-display text-xl font-medium text-[#F5F5F7]">
            {mode === 'request' ? 'Reset your password' : 'Set a new password'}
          </h1>
          <button
            type="button"
            onClick={() => {
              setError('');
              setStatusMessage('');
              setMode((m) => (m === 'request' ? 'reset' : 'request'));
            }}
            className="text-xs font-medium text-sky-400 hover:underline"
          >
            {mode === 'request' ? 'Have a token?' : 'Request email'}
          </button>
        </div>

        <p className="text-xs text-[#9A9AA8] mb-6">
          {mode === 'request'
            ? 'Enter your account email and we will send password reset instructions.'
            : 'Paste your reset token and choose a strong new password.'}
        </p>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {statusMessage && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{statusMessage}</span>
          </div>
        )}

        {mode === 'request' ? (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#9A9AA8] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777786] z-10" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field pl-11"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Sending...' : 'Send Reset Instructions'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#9A9AA8] mb-1.5">
                Reset Token
              </label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="input-field font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA8] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777786] z-10" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 chars, upper, lower & number"
                  className="input-field pl-11"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A9AA8] hover:text-[#F5F5F7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
