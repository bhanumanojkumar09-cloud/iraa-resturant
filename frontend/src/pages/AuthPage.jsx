import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Mail, Lock, Phone, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function AuthPage() {
  useDocumentTitle('Customer Login & Signup', 'Sign in or create your IRAA Restaurant account.');

  const { signIn, signUp, resetPassword, loginDemoRole, isSupabaseConfigured } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // login | signup | forgot
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn({ email: email.trim(), password });
        navigate('/profile');
      } else if (mode === 'signup') {
        await signUp({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
        navigate('/profile');
      } else {
        await resetPassword(email.trim());
        setInfo('If an account exists for this email, password reset instructions have been sent.');
      }
    } catch (err) {
      setError(err.message || 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-iraa-surface border border-iraa-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center">
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
            IRAA Member Access
          </span>
          <h1 className="font-display text-3xl font-bold text-iraa-text mt-1">
            {mode === 'login'
              ? 'Welcome Back'
              : mode === 'signup'
              ? 'Create Account'
              : 'Reset Password'}
          </h1>
          <p className="text-xs text-iraa-muted mt-1">
            Save delivery addresses, track orders, and manage table bookings.
          </p>
        </div>

        {/* Mode Tabs */}
        {mode !== 'forgot' && (
          <div className="grid grid-cols-2 rounded-xl bg-iraa-bg p-1 border border-iraa-border">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === 'login' ? 'bg-iraa-primary text-white' : 'text-iraa-text'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === 'signup' ? 'bg-iraa-primary text-white' : 'text-iraa-text'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-iraa-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-iraa-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-iraa-muted mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-iraa-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-semibold text-iraa-muted mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-iraa-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-iraa-primary hover:bg-iraa-primary-hover text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'signup'
              ? 'Create Account'
              : 'Send Reset Link'}
          </button>

          <div className="text-center">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-xs text-iraa-primary hover:underline cursor-pointer"
              >
                Forgot your password?
              </button>
            ) : mode === 'forgot' ? (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-xs text-iraa-primary hover:underline cursor-pointer"
              >
                Back to Sign In
              </button>
            ) : null}
          </div>
        </form>

        {!isSupabaseConfigured && (
          <div className="pt-4 border-t border-iraa-border space-y-2.5">
            <div className="flex items-start gap-2 text-[11px] text-iraa-muted">
              <Info className="w-3.5 h-3.5 text-iraa-primary shrink-0 mt-0.5" />
              <span>
                Running in Local Preview Mode (configure <code>.env</code> for live Supabase Auth). Quick preview sign-in:
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  loginDemoRole('customer');
                  navigate('/profile');
                }}
                className="px-3 py-2 rounded-xl border border-iraa-border hover:border-iraa-primary text-xs font-semibold cursor-pointer"
              >
                Preview Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  loginDemoRole('admin');
                  navigate('/admin');
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-iraa-primary text-iraa-primary text-xs font-semibold hover:bg-iraa-primary hover:text-white cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Preview Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
