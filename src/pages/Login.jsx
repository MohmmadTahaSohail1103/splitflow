import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, KeyRound, Info } from 'lucide-react';
import { dbService } from '../lib/dbService';

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('alex@example.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError('');
    setInfoMessage('');

    try {
      const { profile, error: err } = await dbService.login(email, password);
      if (err) throw err;

      if (profile) {
        onLoginSuccess(profile);
        navigate('/dashboard');
      } else {
        setError('Login succeeded, but no user profile was found in public.profiles. Did you run schema.sql?');
      }
    } catch (err) {
      console.error(err);
      setError(err?.message || 'Failed to authenticate. Make sure email and password are correct.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = () => {
    if (!email) {
      setError('Please enter your email address to request password reset.');
      return;
    }
    setInfoMessage(`Password reset link sent to ${email}! (Simulated in Demo Mode)`);
  };

  return (
    <div className="login-wrapper bg-[#0f172a] relative">
      {/* Background blurs */}
      <div className="absolute top-1/4 left-1/3 w-[300px] h-[300px] rounded-full bg-primary/20 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[300px] h-[300px] rounded-full bg-accent/10 blur-[80px] pointer-events-none" />

      <div className="glass-card login-card border border-white/10 relative z-10 bg-[#0f172a]/60 shadow-2xl p-8 rounded-3xl">
        <div className="logo-box flex items-center justify-center">
          <i className="fas fa-wallet text-white text-3xl"></i>
        </div>
        
        <h1 className="title text-4xl font-extrabold tracking-tight">SplitFlow</h1>
        <p className="subtitle text-sm text-muted mb-8">Split expenses, not friendships.</p>

        {dbService.isDemoMode && (
          <div className="mb-6 p-3 bg-primary/10 border border-primary/20 rounded-xl text-left text-xs text-indigo-200 flex items-start gap-2">
            <Info className="w-4.5 h-4.5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white">Demo Mode Enabled</span><br />
              Supabase environment variables are not set. Sign in with standard demo emails (e.g. <span className="font-semibold text-accent underline">alex@example.com</span>, <span className="font-semibold text-accent underline">sarah@example.com</span>, or <span className="font-semibold text-accent underline">john@example.com</span>) to try it out.
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-danger/15 border border-danger/30 rounded-xl text-xs text-white font-medium text-left">
            {error}
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 p-3 bg-success/15 border border-success/30 rounded-xl text-xs text-white font-medium text-left">
            {infoMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="input-group">
            <i className="fas fa-envelope"></i>
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          
          <div className="input-group">
            <i className="fas fa-lock"></i>
            <input
              type="password"
              placeholder="Password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center justify-center gap-2 hover:shadow-lg transition-all"
          >
            <LogIn className="w-5 h-5" />
            {loading ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-xs">
          <button
            onClick={handleResetPassword}
            className="text-primary hover:underline font-semibold flex items-center justify-center gap-1.5"
          >
            <KeyRound className="w-3.5 h-3.5" /> Forgot your password?
          </button>
          
          <p className="text-muted">
            Don't have an account?{' '}
            <Link to="/signup" className="text-accent hover:underline font-semibold">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
