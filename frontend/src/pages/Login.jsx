import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import LoadingScreen from '../components/LoadingScreen';

const DEMO_EMAIL = 'demo@jobtrack.app';
const DEMO_PASSWORD = 'DemoUser123';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD);
      toast.success('Signed in to Demo Account');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in to demo account.');
    } finally {
      setDemoLoading(false);
    }
  };

  const handleForgotPassword = () => {
    toast('Use "Try Demo Account" or register a new account for quick access.', {
      icon: 'ℹ️',
    });
  };

  return (
    <>
      {(submitting || demoLoading) && (
        <LoadingScreen
          title={demoLoading ? 'Launching Demo Workspace...' : 'Signing you in...'}
          subtitle="Fetching your job pipeline & analytics"
        />
      )}
      <AuthLayout
        title="Welcome Back!"
        subtitle="Login to track your job applications and never miss an opportunity."
      >
      {error && (
        <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div className="relative">
          <Mail className="w-4.5 h-4.5 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            aria-label="Email Address"
            required
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b63e5]/30 focus:border-[#0b63e5] transition-colors"
          />
        </div>

        {/* Password Field */}
        <div className="relative">
          <Lock className="w-4.5 h-4.5 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            required
            className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b63e5]/30 focus:border-[#0b63e5] transition-colors"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
          </button>
        </div>

        {/* Remember Me + Forgot Password */}
        <div className="flex items-center justify-between text-xs sm:text-sm pt-0.5">
          <label className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#0b63e5] focus:ring-[#0b63e5] cursor-pointer"
            />
            <span>Remember Me</span>
          </label>
          <button
            type="button"
            onClick={handleForgotPassword}
            className="font-semibold text-[#0b63e5] dark:text-blue-400 hover:underline cursor-pointer"
          >
            Forgot Password?
          </button>
        </div>

        {/* Login CTA */}
        <button
          type="submit"
          disabled={submitting || demoLoading}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full text-sm font-bold text-white bg-[#0b63e5] hover:bg-[#0953c4] shadow-md shadow-blue-500/25 disabled:opacity-60 transition-all duration-150 active:scale-[0.98] cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="w-4.5 h-4.5 animate-spin" />
          ) : (
            <LogIn className="w-4.5 h-4.5" />
          )}
          Login
        </button>
      </form>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">OR</span>
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      {/* One-Click Demo Button */}
      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={submitting || demoLoading}
        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 disabled:opacity-60 transition-all duration-150 active:scale-[0.98] cursor-pointer"
      >
        {demoLoading ? (
          <Loader2 className="w-4.5 h-4.5 animate-spin text-[#0b63e5]" />
        ) : (
          <Sparkles className="w-4.5 h-4.5 text-[#0b63e5] dark:text-blue-400" />
        )}
        Try Demo Account
      </button>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-semibold text-[#0b63e5] dark:text-blue-400 hover:underline"
        >
          Register
        </Link>
      </p>
      </AuthLayout>
    </>
  );
};

export default Login;
