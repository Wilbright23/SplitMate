import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Scale, ShieldAlert, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { normalizeEmail, validateEmail } from '../utils/validation';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { allUsers, login } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';
  const demoUsers = allUsers.filter((u) => u.isRegistered).slice(0, 4);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (!password) nextErrors.password = 'Password is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    const cleanEmail = normalizeEmail(email);
    const user = allUsers.find(
      (u) => normalizeEmail(u.email) === cleanEmail && u.isRegistered
    );

    if (!user || user.password !== password) {
      setLoading(false);
      setErrors({ form: 'Invalid email or password. Try a demo account below or register a new one.' });
      return;
    }

    login(user.id);
    toast.success(`Welcome back, ${user.name}!`);
    navigate(redirectTo, { replace: true });
  };

  const handleDemoLogin = (user) => {
    login(user.id);
    toast.success(`Signed in as demo user ${user.name}.`);
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-[#f4f6fa]">
      {/* Left branding panel (desktop) */}
      <div className="hidden lg:flex lg:w-[46%] bg-navy-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
            <Scale className="w-5 h-5 text-emerald-400" />
          </div>
          <span className="text-2xl font-bold tracking-tight">
            Split<span className="text-emerald-400">Mate</span>
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Share expenses effortlessly. Settle up without the math.
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            Track group trips, apartment bills, and dinner nights with equal, exact, or
            percentage splits — plus automatic debt simplification.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-2xl font-bold text-emerald-400">3 Modes</p>
              <p className="text-xs text-slate-300 mt-1">Equal, exact & percentage splits with cent-accurate rounding</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-2xl font-bold text-sky-400">Auto Simplify</p>
              <p className="text-xs text-slate-300 mt-1">Minimizes the number of payments to settle every group</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Built with React, Redux Toolkit, Tailwind CSS & Local Storage.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6 animate-fade-in">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-navy-900 flex items-center justify-center">
              <Scale className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              Split<span className="text-emerald-600">Mate</span>
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900">Sign in</h2>
            <p className="text-sm text-slate-500 mt-1">
              Welcome back! Enter your account details to continue.
            </p>

            {/* Demo disclaimer */}
            <div className="mt-4 flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs leading-relaxed">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>Frontend Demo Notice:</strong> Accounts are stored locally in your browser&apos;s
                Local Storage for learning purposes. Client-side passwords are not production-grade security.
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {errors.form && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {errors.form}
                </div>
              )}

              <Input
                label="Email Address"
                type="email"
                icon={Mail}
                placeholder="alex@splitmate.demo"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email || errors.form) setErrors({});
                }}
                error={errors.email}
                autoComplete="email"
                required
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  icon={Lock}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password || errors.form) setErrors({});
                  }}
                  error={errors.password}
                  autoComplete="current-password"
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <Button type="submit" variant="success" size="lg" loading={loading} className="w-full">
                Sign In
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <p className="text-sm text-center text-slate-500 mt-5">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-700">
                Create one
              </Link>
            </p>
          </div>

          {/* Quick Demo Accounts */}
          {demoUsers.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Quick Demo Sign-In
                </h3>
                <span className="text-[11px] text-slate-400">Password: password123</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {demoUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleDemoLogin(user)}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all text-left cursor-pointer"
                  >
                    <Avatar name={user.name} color={user.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
