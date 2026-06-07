import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wallet, Shield, Users, Receipt, ArrowRight, CheckCircle, Calculator } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';

export default function LandingPage() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white overflow-x-hidden">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[350px] h-[350px] rounded-full bg-accent/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-[500px] h-[500px] rounded-full bg-indigo-900/20 blur-[130px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3 font-bold text-2xl tracking-tight cursor-pointer" onClick={() => navigate('/')}>
          <div className="logo-box !w-10 !h-10 !m-0 !text-lg !rounded-lg flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <span className="bg-gradient-to-r from-[#818cf8] to-[#c084fc] bg-clip-text text-transparent">SplitFlow</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/login')}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/signup')}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-[#9333ea] hover:shadow-lg hover:shadow-primary/20 transition-all"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 text-center md:text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Column */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-accent">
              <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
              Meet SplitFlow v1.0
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
              Split expenses,<br />
              <span className="bg-gradient-to-r from-[#818cf8] via-accent to-[#c084fc] bg-clip-text text-transparent">
                not friendships.
              </span>
            </h1>
            
            <p className="text-muted text-lg max-w-xl">
              Track travel bills, rent, dinner parties, and daily life costs effortlessly. Use a permanent unique Expense ID to invite friends securely without sharing phone numbers.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2 justify-center md:justify-start">
              <button
                onClick={() => navigate('/signup')}
                className="px-8 py-4 bg-gradient-to-r from-primary to-[#9333ea] hover:scale-105 hover:shadow-lg hover:shadow-primary/20 transition-all font-semibold rounded-2xl flex items-center justify-center gap-2"
              >
                Create Free Account <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 transition-all font-semibold rounded-2xl"
              >
                Sign In to Dashboard
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10 max-w-md">
              <div>
                <div className="text-3xl font-extrabold text-white">0%</div>
                <div className="text-xs text-muted">Awkward Chats</div>
              </div>
              <div>
                <div className="text-3xl font-extrabold text-accent">1s</div>
                <div className="text-xs text-muted">Settlement Speed</div>
              </div>
              <div>
                <div className="text-3xl font-extrabold text-primary">SF-ID</div>
                <div className="text-xs text-muted">Privacy Searchable</div>
              </div>
            </div>
          </motion.div>

          {/* Right Hero Column */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-5 flex justify-center"
          >
            <GlassCard className="w-full max-w-[420px] p-8 border border-white/10 bg-[#0f172a]/40 shadow-2xl relative group hover:border-primary/20 hover:shadow-primary/5">
              <div className="absolute top-4 right-4 text-xs font-semibold text-accent flex items-center gap-1.5 bg-accent/10 px-3 py-1 rounded-full">
                Live Preview
              </div>

              {/* Title & Amount box */}
              <div className="space-y-4 mb-6 pt-2">
                <span className="text-xs text-muted font-bold uppercase tracking-wider">Expense Visualizer</span>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/20 flex items-center justify-center text-primary font-bold text-xl">
                    🍕
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">Dinner at Olive Garden</h3>
                    <p className="text-xs text-muted">Paid by <span className="text-primary font-semibold">Alex Carter</span></p>
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">$360.00</div>
              </div>

              {/* Split visualization list */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                {[
                  { name: 'Alex Carter', share: '33.3%', amount: '$120.00', status: 'Paid', isPayer: true },
                  { name: 'Sarah Jenkins', share: '33.3%', amount: '$120.00', status: 'Owes Alex $120.00' },
                  { name: 'John Doe', share: '33.3%', amount: '$120.00', status: 'Owes Alex $120.00' },
                ].map((member, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${member.isPayer ? 'bg-primary' : 'bg-danger'}`} />
                      <span className="font-semibold text-white">{member.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-white">{member.amount}</div>
                      <div className={`text-[10px] ${member.isPayer ? 'text-primary' : 'text-danger'}`}>{member.status}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-3 bg-success/15 border border-success/30 rounded-xl flex items-center gap-2 text-xs text-success">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>Perfectly split! All splits match the total amount.</span>
              </div>
            </GlassCard>
          </motion.div>

        </div>
      </main>

      {/* Feature Spotlight */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/10">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Packed with premium features</h2>
          <p className="text-muted">SplitFlow takes the headache out of tracking money, giving you privacy and flexibility.</p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {/* Card 1 */}
          <motion.div variants={itemVariants}>
            <GlassCard className="h-full p-8 flex flex-col gap-4 border border-white/10 hover:border-primary/30 transition-all hover:bg-white/[0.04]">
              <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center text-primary">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Expense ID Privacy</h3>
              <p className="text-muted text-sm leading-relaxed">
                Add friends using unique generated keys (e.g. `SF-7G82K1`). No phone numbers, no contacts syncing required. Keep your private details safe.
              </p>
            </GlassCard>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={itemVariants}>
            <GlassCard className="h-full p-8 flex flex-col gap-4 border border-white/10 hover:border-primary/30 transition-all hover:bg-white/[0.04]">
              <div className="w-12 h-12 rounded-2xl bg-accent/15 flex items-center justify-center text-accent">
                <Calculator className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Advanced Splits</h3>
              <p className="text-muted text-sm leading-relaxed">
                Split expenses equally, by exact dollar amounts, or by custom percentages. SplitFlow handles decimal roundings automatically.
              </p>
            </GlassCard>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={itemVariants}>
            <GlassCard className="h-full p-8 flex flex-col gap-4 border border-white/10 hover:border-primary/30 transition-all hover:bg-white/[0.04]">
              <div className="w-12 h-12 rounded-2xl bg-success/15 flex items-center justify-center text-success">
                <Receipt className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Receipt Storage</h3>
              <p className="text-muted text-sm leading-relaxed">
                Upload receipts in PDF, JPG, or PNG formats. Files are safely stored in Supabase Storage and accessible directly from expense details.
              </p>
            </GlassCard>
          </motion.div>

          {/* Card 4 */}
          <motion.div variants={itemVariants}>
            <GlassCard className="h-full p-8 flex flex-col gap-4 border border-white/10 hover:border-primary/30 transition-all hover:bg-white/[0.04]">
              <div className="w-12 h-12 rounded-2xl bg-[#c084fc]/15 flex items-center justify-center text-[#c084fc]">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Debt Simplification</h3>
              <p className="text-muted text-sm leading-relaxed">
                Minimize transactions using our greedy netting algorithm. Calculate who owes whom instantly, allowing direct settling.
              </p>
            </GlassCard>
          </motion.div>
        </motion.div>
      </section>

      {/* CTA section */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <GlassCard className="p-12 text-center bg-gradient-to-br from-[#1e1b4b]/60 to-[#0f172a]/60 border border-white/10 rounded-3xl relative overflow-hidden flex flex-col items-center">
          <div className="absolute top-0 right-0 w-[200px] h-[200px] rounded-full bg-primary/10 blur-[80px] pointer-events-none" />
          <h2 className="text-3xl sm:text-4xl font-extrabold max-w-lg mb-6">Ready to settle up without the stress?</h2>
          <p className="text-muted max-w-md mb-8 text-sm">Create a secure account, configure a group, search your friend's Expense ID and start splitting in seconds.</p>
          <button
            onClick={() => navigate('/signup')}
            className="px-8 py-4 bg-gradient-to-r from-primary to-[#9333ea] hover:scale-105 hover:shadow-lg hover:shadow-primary/20 transition-all font-semibold rounded-2xl flex items-center gap-2"
          >
            Start Splitting Now <ArrowRight className="w-5 h-5" />
          </button>
        </GlassCard>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-8 text-center text-xs text-muted border-t border-white/5 bg-black/20">
        <p>&copy; 2026 SplitFlow Inc. Built with React, Supabase, Tailwind and Framer Motion.</p>
      </footer>
    </div>
  );
}
