import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Lock,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { FloatingLostItemsBackdrop } from '../components/common/FloatingLostItemsBackdrop';
import { BrandLogo } from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';
import { evaluatePasswordStrength } from '../utils/formatters';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = evaluatePasswordStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Password and confirmation password do not match.');
      return;
    }
    if (
      !strength.checks.length ||
      !strength.checks.lower ||
      !strength.checks.upper ||
      !strength.checks.number
    ) {
      setError('Password must be 8+ characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (!form.termsAccepted) {
      setError('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Registration failed. Please review your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <FloatingLostItemsBackdrop />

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
          className="w-full max-w-[460px] rounded-2xl border border-white/20 bg-[#08090D]/80 p-7 sm:p-8 backdrop-blur-xl shadow-[0_28px_70px_rgba(0,0,0,0.75)]"
        >
          <div className="grid grid-cols-2 gap-1 rounded-[9px] border border-white/12 bg-black/65 p-1 mb-6">
            <Link
              to="/login"
              className="flex items-center justify-center rounded-md py-2 text-xs font-semibold text-[#B4B4C4] hover:text-[#F5F5F7]"
            >
              Sign In
            </Link>
            <span className="flex items-center justify-center rounded-md bg-white/[0.12] border border-white/15 py-2 text-xs font-semibold text-[#F5F5F7]">
              Register
            </span>
          </div>

          <div className="mb-5">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-[#D4A853] mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>VERIFIED IDENTITY</span>
            </div>
            <h1 className="font-display text-2xl font-medium text-[#F5F5F7]">Create an account</h1>
            <p className="mt-1 text-xs text-[#B4B4C4]">
              Join FindIt to report items and manage recovery workflows.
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
              <label className="block text-xs font-medium text-[#D4D4DF] mb-1.5">Full Name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9AA8] z-10" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Alex Morgan"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#D4D4DF] mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9AA8] z-10" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="input-field pl-11"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#D4D4DF] mb-1.5">Phone</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9AA8] z-10" />
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+1 555 010 2020"
                    className="input-field pl-11"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D4D4DF] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9AA8] z-10" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Min. 8 chars, upper, lower & number"
                  className="input-field pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9A9AA8] hover:text-[#F5F5F7] z-10"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {form.password && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#9A9AA8]">Password strength</span>
                    <span className="font-semibold text-[#F5F5F7]">{strength.label}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {[1, 2, 3, 4, 5].map((idx) => (
                      <div
                        key={idx}
                        className={`h-1 rounded-full transition-colors ${
                          idx <= strength.score ? strength.color : 'bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D4D4DF] mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9AA8] z-10" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  placeholder="Re-enter password"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#B4B4C4] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={form.termsAccepted}
                onChange={(e) => setForm((p) => ({ ...p, termsAccepted: e.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-white/25 bg-[#0A0B10] text-sky-500 focus:ring-sky-500/30"
              />
              <span>
                I agree to submit truthful item reports and adhere to FindIt&apos;s Privacy &amp;
                Safe Handover Guidelines.
              </span>
            </label>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-1">
              <span>{loading ? 'Creating account...' : 'Create Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 border-t border-white/12 pt-4 text-center text-xs text-[#B4B4C4]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#F5F5F7] underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
