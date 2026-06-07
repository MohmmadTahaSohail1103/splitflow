import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Pen, QrCode, Save, Sparkles, X } from 'lucide-react';
import { dbService } from '../lib/dbService';
import { GlassCard } from '../components/GlassCard';

export default function ProfilePage({ user, onProfileUpdate }) {
  const [name, setName] = useState(user.name);
  const [avatarSeed, setAvatarSeed] = useState(user.name);
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.expense_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const avatarUrl = editing && avatarSeed !== user.name 
        ? `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(avatarSeed)}`
        : user.avatar_url;

      const updatedProfile = await dbService.updateProfile(user.id, name, avatarUrl);
      if (updatedProfile) {
        onProfileUpdate(updatedProfile);
        setEditing(false);
        setSuccess('Profile updated successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to update profile.');
      }
    } catch (err) {
      setError(err?.message || 'An error occurred during save.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative space-y-8 max-w-4xl mx-auto w-full">
      {/* QR Code Modal Overlay */}
      <AnimatePresence>
        {showQr && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card p-8 w-full max-w-sm text-center relative border border-white/10 bg-[#0f172a]/95 rounded-3xl"
            >
              <button
                onClick={() => setShowQr(false)}
                className="absolute top-4 right-4 p-1 text-muted hover:text-white rounded-full hover:bg-white/10"
              >
                <X className="w-6 h-6" />
              </button>
              <h3 className="text-xl font-bold mb-2">SplitFlow QR Code</h3>
              <p className="text-xs text-muted mb-6">Scan to search and add {user.name} on SplitFlow</p>
              
              {/* Dynamic QR Code mockup SVG */}
              <div className="mx-auto w-48 h-48 bg-white p-4 rounded-2xl flex items-center justify-center shadow-lg relative group">
                <svg viewBox="0 0 100 100" className="w-full h-full text-[#0f172a]">
                  {/* Outer border & markers */}
                  <rect x="5" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                  <rect x="10" y="10" width="15" height="15" fill="currentColor" />
                  <rect x="70" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                  <rect x="75" y="10" width="15" height="15" fill="currentColor" />
                  <rect x="5" y="70" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                  <rect x="10" y="75" width="15" height="15" fill="currentColor" />
                  {/* QR details */}
                  <path d="M40 5h10v10H40zm15 0h10v15H55zm0 25h15v5H55zm-15 15h15v5H40zm30 0h20v20H70zm-30 20h10v10H40zm15 15h25v5H55z" fill="currentColor" />
                  <path d="M10 40h10v15H10zm20 5h5v20h-5zm15 15h10v10H45zm25-10h15v5H70zm0-15h20v5H70zm15 35h5v5h-5z" fill="currentColor" />
                  {/* Logo Center badge overlay */}
                  <rect x="42.5" y="42.5" width="15" height="15" rx="3" fill="#6366f1" />
                  <circle cx="50" cy="50" r="3.5" fill="white" />
                </svg>
              </div>

              <div className="mt-6 font-mono text-lg font-bold text-primary bg-primary/10 px-4 py-2 rounded-xl border border-primary/20">
                {user.expense_id}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12 pb-6 border-b border-white/10">
        {/* Avatar Wrapper */}
        <div className="relative group">
          <img
            src={user.avatar_url || 'https://i.pravatar.cc/150'}
            alt={user.name}
            className="w-32 h-32 md:w-36 md:h-36 rounded-full border-4 border-primary/40 object-cover shadow-2xl transition-transform duration-300 group-hover:scale-105"
          />
          <button
            onClick={() => setEditing(prev => !prev)}
            className="absolute bottom-0 right-0 w-10 h-10 bg-primary hover:bg-primary-hover text-white rounded-full flex items-center justify-center border-3 border-[#0f172a] shadow-lg transition-transform hover:scale-110"
          >
            <Pen className="w-4 h-4" />
          </button>
        </div>

        {/* Basic profile detail */}
        <div className="text-center md:text-left space-y-2 flex-1">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <h2 className="text-3xl font-extrabold text-white">{user.name}</h2>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 bg-primary/20 border border-primary/30 text-indigo-300 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-accent" /> Verified Profile
            </span>
          </div>
          <p className="text-muted text-sm">{user.email}</p>
        </div>
      </div>

      {/* Main Details and Forms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Edit profile Card */}
        <GlassCard className="h-full bg-white/[0.01]">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Pen className="w-5 h-5 text-primary" /> Edit Account Info
          </h3>

          {success && (
            <div className="mb-4 p-3 bg-success/15 border border-success/30 rounded-xl text-xs text-white font-medium">
              {success}
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 bg-danger/15 border border-danger/30 rounded-xl text-xs text-white font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-muted mb-2">Display Name</label>
              <div className="input-group">
                <i className="fas fa-user-circle"></i>
                <input
                  type="text"
                  required
                  placeholder="Enter name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-muted mb-2">
                Avatar Custom Seed <span className="text-[10px] text-muted">(Dicebear Generator)</span>
              </label>
              <div className="input-group">
                <i className="fas fa-magic"></i>
                <input
                  type="text"
                  placeholder="e.g. Robot Seed"
                  value={avatarSeed}
                  onChange={e => {
                    setAvatarSeed(e.target.value);
                    setEditing(true);
                  }}
                />
              </div>
              {avatarSeed !== user.name && (
                <p className="text-[10px] text-accent mt-1 animate-pulse">Save to update robot avatar design.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="btn-primary w-full flex items-center justify-center gap-2 hover:shadow-lg transition-all"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </GlassCard>

        {/* Expense ID & Share Card */}
        <div className="space-y-6 flex flex-col justify-between">
          <GlassCard className="bg-white/[0.01] flex-1 flex flex-col justify-between p-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" /> SplitFlow ID
              </h3>
              <p className="text-xs text-muted mb-6">
                This permanent unique ID is generated for your profile upon signup. Use this code to let friends add you to groups securely.
              </p>
            </div>

            <div className="id-card glass-card !bg-white/[0.02] border border-white/5 p-4 flex justify-between items-center rounded-2xl mb-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-xl pointer-events-none" />
              <div>
                <div className="id-label">Expense ID</div>
                <div className="id-value">{user.expense_id}</div>
              </div>
              <button
                onClick={handleCopyId}
                className="copy-btn p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-muted hover:text-white"
              >
                {copied ? <Check className="w-5 h-5 text-success animate-bounce" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowQr(true)}
                className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 hover:shadow-lg"
              >
                <QrCode className="w-5 h-5 text-accent" /> Show QR Code
              </button>
            </div>
          </GlassCard>
        </div>

      </div>
    </div>
  );
}
