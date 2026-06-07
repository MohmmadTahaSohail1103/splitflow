import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, ArrowUpRight, ArrowDownLeft, Plus, Users, Receipt, Calendar, RefreshCw } from 'lucide-react';
import { dbService } from '../lib/dbService';
import { calculateBalancesAndDebts } from '../utils/debtCalculator';
import { GlassCard } from '../components/GlassCard';
import { CreateGroupModal } from '../components/CreateGroupModal';

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [totals, setTotals] = useState({ owe: 0, owed: 0, net: 0 });
  
  const [loading, setLoading] = useState(true);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const userGroups = await dbService.getGroups(user.id);
      setGroups(userGroups);

      const expenses = await dbService.getRecentExpenses(user.id);
      setRecentExpenses(expenses);

      let totalOwe = 0;
      let totalOwed = 0;

      for (const group of userGroups) {
        const details = await dbService.getGroupDetails(group.id);
        if (details) {
          const txs = await dbService.getGroupTransactions(group.id);
          const { summary } = calculateBalancesAndDebts(
            details.members,
            txs.expenses,
            txs.splits,
            txs.settlements,
            user.id,
            true
          );
          totalOwe += summary.owe;
          totalOwed += summary.owed;
        }
      }

      setTotals({
        owe: Number(totalOwe.toFixed(2)),
        owed: Number(totalOwed.toFixed(2)),
        net: Number((totalOwed - totalOwe).toFixed(2))
      });
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user.id]);

  const getGroupIconBgClass = (index) => {
    const classes = ['bg-orange', 'bg-blue', 'bg-pink'];
    return classes[index % classes.length];
  };

  const getGroupIconClass = (index) => {
    const icons = ['fa-umbrella-beach', 'fa-building', 'fa-pizza-slice', 'fa-plane', 'fa-coffee'];
    return icons[index % icons.length];
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white">Hello, {user.name}!</h2>
          <p className="text-muted text-sm mt-1">Here is your expense overview for today.</p>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={loadDashboardData}
            className="glass-card icon-btn border border-white/10 p-2.5 flex items-center justify-center text-muted hover:text-white"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          
          <button
            onClick={() => setIsGroupModalOpen(true)}
            className="px-5 py-3 bg-gradient-to-r from-primary to-[#9333ea] hover:shadow-lg hover:shadow-primary/20 text-white font-semibold rounded-xl transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> New Group
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            <p className="text-muted text-sm animate-pulse">Calculating balances...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Dashboard Hero Stat Cards */}
          <div className="dashboard-hero">
            <GlassCard className="stat-card total border border-white/10 relative overflow-hidden bg-[#0f172a]/30">
              <div className="stat-content flex justify-between items-start">
                <div>
                  <div className="stat-label text-xs text-muted font-bold uppercase tracking-wider mb-2">Total Balance</div>
                  <div className={`stat-value total text-3xl font-extrabold ${totals.net >= 0 ? 'text-success' : 'text-danger'}`}>
                    {totals.net >= 0 ? `+$${totals.net.toFixed(2)}` : `-$${Math.abs(totals.net).toFixed(2)}`}
                  </div>
                </div>
                <div className="stat-icon p-3.5 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-primary" />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="stat-card owe border border-white/10 relative overflow-hidden bg-[#0f172a]/30">
              <div className="stat-content flex justify-between items-start">
                <div>
                  <div className="stat-label text-xs text-muted font-bold uppercase tracking-wider mb-2">You Owe</div>
                  <div className="stat-value owe text-3xl font-extrabold text-danger">
                    ${totals.owe.toFixed(2)}
                  </div>
                </div>
                <div className="stat-icon p-3.5 bg-danger/10 rounded-2xl flex items-center justify-center">
                  <ArrowUpRight className="w-6 h-6 text-danger" />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="stat-card owed border border-white/10 relative overflow-hidden bg-[#0f172a]/30">
              <div className="stat-content flex justify-between items-start">
                <div>
                  <div className="stat-label text-xs text-muted font-bold uppercase tracking-wider mb-2">Owed to You</div>
                  <div className="stat-value owed text-3xl font-extrabold text-success">
                    ${totals.owed.toFixed(2)}
                  </div>
                </div>
                <div className="stat-icon p-3.5 bg-success/10 rounded-2xl flex items-center justify-center">
                  <ArrowDownLeft className="w-6 h-6 text-success" />
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Splits section */}
          <div className="content-split">
            {/* Recent Expenses List */}
            <div className="recent-section space-y-4">
              <div className="section-header flex justify-between items-center">
                <h3 className="section-title text-xl font-bold text-white flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-primary" /> Recent Expenses
                </h3>
              </div>

              <div className="expense-list space-y-3">
                {recentExpenses.map((exp) => {
                  const isPayer = exp.paid_by === user.id;
                  const splits = exp.expense_splits || [];
                  const userSplit = splits.find(s => s.user_id === user.id);
                  const splitAmt = userSplit ? userSplit.amount : 0;

                  let rightAmountText = '';
                  let rightAmountColorClass = 'text-white';
                  
                  if (isPayer) {
                    const otherShare = exp.amount - splitAmt;
                    rightAmountText = otherShare > 0 ? `Owed $${otherShare.toFixed(2)}` : 'Settle Up';
                    rightAmountColorClass = otherShare > 0 ? 'text-success' : 'text-muted';
                  } else {
                    rightAmountText = splitAmt > 0 ? `You owe $${splitAmt.toFixed(2)}` : 'No share';
                    rightAmountColorClass = splitAmt > 0 ? 'text-danger' : 'text-muted';
                  }

                  return (
                    <GlassCard
                      key={exp.id}
                      onClick={() => navigate(`/group/${exp.group_id}`)}
                      className="expense-item hover:scale-[1.01] hover:bg-white/[0.04] transition-all cursor-pointer border border-white/5 bg-[#0f172a]/20 p-5 rounded-2xl flex items-center justify-between"
                    >
                      <div className="expense-left flex items-center gap-4">
                        <div className="expense-icon p-3.5 bg-white/5 rounded-xl text-muted flex items-center justify-center">
                          <Receipt className="w-5 h-5 text-indigo-300" />
                        </div>
                        <div>
                          <div className="expense-title text-sm font-semibold text-white">{exp.title}</div>
                          <div className="expense-paidby text-xs text-muted mt-0.5">
                            Paid by <span className="text-primary font-bold">{isPayer ? 'You' : exp.profiles?.name || 'Someone'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="expense-right text-right">
                        <div className={`expense-amount text-sm font-bold ${rightAmountColorClass}`}>
                          {rightAmountText}
                        </div>
                        <div className="expense-date text-[10px] text-muted flex items-center justify-end gap-1 mt-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(exp.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}

                {recentExpenses.length === 0 && (
                  <GlassCard className="p-8 text-center text-muted text-sm border border-white/5 bg-white/[0.01]">
                    No recent expenses. Open or create a group to add bills!
                  </GlassCard>
                )}
              </div>
            </div>

            {/* Groups Grid */}
            <div className="groups-section space-y-4">
              <div className="section-header flex justify-between items-center">
                <h3 className="section-title text-xl font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-accent" /> Active Groups
                </h3>
              </div>

              <div className="groups-grid">
                {groups.map((group, index) => (
                  <div
                    key={group.id}
                    onClick={() => navigate(`/group/${group.id}`)}
                    className="glass-card group-card border border-white/5 hover:border-primary/20 bg-[#0f172a]/20 p-5 text-center flex flex-col justify-between h-44 hover:translate-y-[-4px] transition-all cursor-pointer rounded-3xl"
                  >
                    <div className={`group-icon ${getGroupIconBgClass(index)} w-12 h-12 rounded-full flex items-center justify-center mx-auto text-lg`}>
                      <i className={`fas ${getGroupIconClass(index)}`}></i>
                    </div>
                    <div>
                      <div className="group-name text-sm font-bold text-white truncate px-1">{group.name}</div>
                      <div className="text-[10px] text-muted mt-1.5 flex items-center justify-center gap-1">
                        <Users className="w-3.5 h-3.5 text-accent" />
                        {group.member_count} members
                      </div>
                    </div>
                  </div>
                ))}

                {/* New Group Card Dash */}
                <div
                  onClick={() => setIsGroupModalOpen(true)}
                  className="glass-card group-card border border-dashed border-white/10 hover:border-primary/40 bg-white/[0.01] p-5 text-center flex flex-col justify-center h-44 hover:translate-y-[-4px] transition-all cursor-pointer rounded-3xl"
                >
                  <div className="group-icon bg-white/5 text-muted w-12 h-12 rounded-full flex items-center justify-center mx-auto text-lg mb-2">
                    <Plus className="w-6 h-6 text-muted" />
                  </div>
                  <div className="group-name text-sm font-semibold text-muted">Create Group</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Group Modal */}
      <CreateGroupModal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        creator={user}
        onGroupCreated={loadDashboardData}
      />
    </div>
  );
}
