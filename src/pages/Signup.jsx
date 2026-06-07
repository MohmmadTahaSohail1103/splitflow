import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, HelpCircle } from 'lucide-react';
import { dbService } from '../lib/dbService';

export default function Signup({ onSignupSuccess }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !name || !password) return;

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const { profile, error: err } = await dbService.signUp(email, name, password);
      if (err) throw err;

      if (dbService.isDemoMode) {
        if (profile) {
          onSignupSuccess(profile);
          navigate('/dashboard');
        }
      } else {
        setSuccessMsg(
          'Registration successful! We have sent a confirmation email to verify your email. Once verified, your permanent SplitFlow Expense ID will be generated.'
        );
      }
    } catch (err) {
      console.error(err);
      setError(err?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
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

        {error && (
          <div className="mb-4 p-3 bg-danger/15 border border-danger/30 rounded-xl text-xs text-white font-medium text-left">
            {error}
          </div>
        )}

        {successMsg ? (
          <div className="space-y-4 text-left">
            <div className="p-4 bg-success/15 border border-success/30 rounded-2xl text-xs text-white font-medium">
              {successMsg}
            </div>
            <Link
              to="/login"
              className="btn-primary block text-center w-full hover:shadow-lg transition-all"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="input-group">
              <i className="fas fa-user"></i>
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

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
                required
                placeholder="Password (min 6 chars)"
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl text-left text-[10px] text-muted flex items-start gap-1.5">
              <HelpCircle className="w-4.5 h-4.5 text-primary flex-shrink-0" />
              <span>Upon signup, SplitFlow automatically creates your unique, permanent Expense ID (e.g., SF-7G82K1) which acts as your public username for invites.</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center justify-center gap-2 hover:shadow-lg transition-all"
            >
              <UserPlus className="w-5 h-5" />
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        {!successMsg && (
          <div className="mt-6 text-xs text-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-accent hover:underline font-semibold">
              Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
