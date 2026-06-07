import { useState } from 'react';
import { Database, RefreshCw, Bell, HelpCircle, ShieldCheck, Heart } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { dbService } from '../lib/dbService';

export default function SettingsPage() {
  const [resetting, setResetting] = useState(false);
  const [success, setSuccess] = useState('');

  const handleResetDb = () => {
    setResetting(true);
    setTimeout(() => {
      localStorage.clear();
      setResetting(false);
      setSuccess('Demo Database reset successfully! Reloading...');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }, 1000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto w-full">
      <div>
        <h2 className="text-3xl font-extrabold text-white">Settings</h2>
        <p className="text-muted text-sm mt-1">Configure your SplitFlow client configurations and database controls.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left column - options */}
        <div className="md:col-span-7 space-y-6">
          <GlassCard className="bg-white/[0.01]">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" /> Application Settings
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/5 rounded-2xl">
                <div>
                  <div className="text-sm font-semibold text-white">Push Notifications</div>
                  <div className="text-xs text-muted">Receive alerts when added to a group or split bills.</div>
                </div>
                <div className="w-10 h-6 bg-primary/20 rounded-full flex items-center p-1 cursor-pointer">
                  <div className="w-4 h-4 bg-primary rounded-full translate-x-4 transition-transform" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/5 rounded-2xl">
                <div>
                  <div className="text-sm font-semibold text-white">Net Debt Minimization</div>
                  <div className="text-xs text-muted">Automatically simplify debts group-wide using netting.</div>
                </div>
                <div className="w-10 h-6 bg-primary rounded-full flex items-center p-1 cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full translate-x-4 transition-transform" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/5 rounded-2xl">
                <div>
                  <div className="text-sm font-semibold text-white">Default Dark Theme</div>
                  <div className="text-xs text-muted">Keep glassmorphic indigo space style active.</div>
                </div>
                <div className="w-10 h-6 bg-primary rounded-full flex items-center p-1 cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full translate-x-4 transition-transform" />
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Dev Card */}
          <GlassCard className="bg-white/[0.01]">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 text-warning">
              <Database className="w-5 h-5 text-primary" /> Developer Controls
            </h3>
            <p className="text-xs text-muted mb-6">
              Use these tools to clean up states or reset variables when running local testing configurations.
            </p>

            {success && (
              <div className="mb-4 p-3.5 bg-success/15 border border-success/30 rounded-xl text-xs text-white font-medium flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-success" />
                {success}
              </div>
            )}

            <button
              onClick={handleResetDb}
              disabled={resetting}
              className="w-full py-3 bg-danger/15 hover:bg-danger/25 border border-danger/35 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
              Reset Local Storage Mock DB
            </button>
          </GlassCard>
        </div>

        {/* Right column - Connection status & instructions */}
        <div className="md:col-span-5 space-y-6">
          <GlassCard className="bg-white/[0.01] p-6 border border-white/10">
            <h3 className="text-md font-bold text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-accent" /> Connection Status
            </h3>
            
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl border flex items-center gap-3 bg-white/[0.02] border-white/5">
                <div className={`w-2.5 h-2.5 rounded-full ${dbService.isDemoMode ? 'bg-[#f59e0b]' : 'bg-success'}`} />
                <div>
                  <div className="text-xs font-semibold text-white">
                    {dbService.isDemoMode ? 'Local Demo Mode Active' : 'Supabase Connected'}
                  </div>
                  <p className="text-[10px] text-muted">
                    {dbService.isDemoMode ? 'Localstorage DB simulation.' : 'Real database queries active.'}
                  </p>
                </div>
              </div>

              <div className="p-3 text-[10px] text-muted border border-white/5 rounded-xl bg-white/[0.01]">
                <span className="font-bold text-white uppercase block mb-1">Bucket Setup Check</span>
                To host files, create a public storage bucket named <code className="text-accent bg-white/5 px-1 py-0.5 rounded">receipts</code> in your Supabase storage manager dashboard, enabling public file reading.
              </div>
            </div>
          </GlassCard>

          <GlassCard className="bg-white/[0.01] p-6 border border-white/10">
            <h3 className="text-md font-bold text-white mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#c084fc]" /> Need help?
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              If your Expense ID trigger fails on signup, make sure that the SQL trigger function <code className="text-[#c084fc] bg-white/5 px-1 rounded">public.handle_new_user()</code> is correctly configured in your database schema as defined in the <code className="text-[#c084fc] bg-white/5 px-1 rounded">schema.sql</code> script.
            </p>
          </GlassCard>
        </div>

      </div>

      <footer className="text-center py-6 text-[10px] text-muted flex items-center justify-center gap-1.5 pt-12 border-t border-white/5">
        Made with <Heart className="w-3.5 h-3.5 text-danger fill-danger" /> by Antigravity for SplitFlow Proj.
      </footer>
    </div>
  );
}
