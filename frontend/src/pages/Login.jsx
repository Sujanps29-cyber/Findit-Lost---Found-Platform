import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { FloatingLostItemsBackdrop } from '../components/common/FloatingLostItemsBackdrop';
import { BrandLogo } from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || null;

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form);
      if (redirectTo) {
        navigate(redirectTo, { replace: true });
      } else {
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err) {
      setError(extractApiError(err, 'Unable to sign in. Please verify your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <FloatingLostItemsBackdrop />

      {/* Minimal Auth Topbar */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <div className="rounded-xl bg-black/55 px-3.5 py-2 backdrop-blur-md border border-white/15">
          <BrandLogo />
        </div>
        <Link
          to="/"
          className="rounded-xl border border-white/25 bg-black/60 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-black/80"
        >
          Back to Home
        </Link>
      </header>

      <div className="relative z-20 flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-[430px] rounded-2xl border border-white/20 bg-[#08090D]/80 p-7 sm:p-8 backdrop-blur-xl shadow-[0_28px_70px_rgba(0,0,0,0.75)]"
        >
          {/* Mode Switch Tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-[9px] border border-white/12 bg-black/65 p-1 mb-6">
            <span className="flex items-center justify-center rounded-md bg-white/[0.12] border border-white/15 py-2 text-xs font-semibold text-[#F5F5F7]">
              Sign In
            </span>
            <Link
              to="/register"
              className="flex items-center justify-center rounded-md py-2 text-xs font-semibold text-[#B4B4C4] hover:text-[#F5F5F7]"
            >
              Register
            </Link>
          </div>

          <div className="mb-5">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-sky-400 mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>ENCRYPTED SESSION</span>
            </div>
            <h1 className="font-display text-2xl font-medium text-[#F5F5F7]">Welcome back</h1>
            <p className="mt-1 text-xs text-[#B4B4C4]">
              Enter your registered email and password to continue.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#D4D4DF] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9AA8] z-10" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#D4D4DF]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-sky-400 hover:text-sky-300"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9AA8] z-10" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Enter your password"
                  className="input-field pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9A9AA8] hover:text-[#F5F5F7] z-10"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#B4B4C4] cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={form.rememberMe}
                onChange={(e) => setForm((p) => ({ ...p, rememberMe: e.target.checked }))}
                className="h-4 w-4 rounded border-white/25 bg-[#0A0B10] text-sky-500 focus:ring-sky-500/30"
              />
              <span>Keep me signed in for 30 days</span>
            </label>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 border-t border-white/12 pt-4 text-center text-xs text-[#B4B4C4]">
            New to FindIt?{' '}
            <Link to="/register" className="font-semibold text-[#F5F5F7] underline">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
