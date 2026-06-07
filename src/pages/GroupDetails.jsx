import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Receipt, HandCoins, ArrowLeft, Plus, 
  Trash2, UserPlus, FileText, Check, AlertCircle, Edit2, ExternalLink, Calendar, X
} from 'lucide-react';
import { dbService } from '../lib/dbService';
import { calculateBalancesAndDebts } from '../utils/debtCalculator';
import { GlassCard } from '../components/GlassCard';
import { AddExpenseModal } from '../components/AddExpenseModal';
import { SettleModal } from '../components/SettleModal';

export default function GroupDetails({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [splits, setSplits] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [debts, setDebts] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('expenses');

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
  
  const [settlePayer, setSettlePayer] = useState('');
  const [settlePayee, setSettlePayee] = useState('');
  const [settleAmt, setSettleAmt] = useState(0);

  const [inviteId, setInviteId] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);

  const [activeReceiptUrl, setActiveReceiptUrl] = useState(null);

  const loadGroupDetails = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const details = await dbService.getGroupDetails(id);
      if (!details) {
        navigate('/dashboard');
        return;
      }
      setGroup(details.group);
      setMembers(details.members);

      const tx = await dbService.getGroupTransactions(id);
      setExpenses(tx.expenses);
      setSplits(tx.splits);
      setSettlements(tx.settlements);

      const calculations = calculateBalancesAndDebts(
        details.members,
        tx.expenses,
        tx.splits,
        tx.settlements,
        currentUser.id,
        true
      );
      setDebts(calculations.debts);
    } catch (err) {
      console.error('Error loading group details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroupDetails();
  }, [id, currentUser.id]);

  const handleInviteMember = async (e) => {
    e.preventDefault();
    if (!inviteId.trim() || !id) return;

    setInviteLoading(true);
    setInviteError('');
    setInviteSuccess('');
    const formattedId = inviteId.trim().toUpperCase();

    try {
      if (members.some(m => m.expense_id === formattedId)) {
        setInviteError('User is already a member of this group.');
        setInviteLoading(false);
        return;
      }

      const added = await dbService.inviteMember(id, formattedId);
      if (added) {
        setInviteSuccess(`Invited ${added.name} successfully!`);
        setInviteId('');
        loadGroupDetails();
      } else {
        setInviteError('No profile found with this Expense ID.');
      }
    } catch (err) {
      setInviteError('An error occurred. Make sure ID is correct.');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    
    try {
      const ok = await dbService.deleteExpense(expenseId);
      if (ok) {
        loadGroupDetails();
      }
    } catch (err) {
      console.error('Error deleting expense:', err);
    }
  };

  const handleTriggerSettle = (fromId, toId, amount) => {
    setSettlePayer(fromId);
    setSettlePayee(toId);
    setSettleAmt(amount);
    setIsSettleModalOpen(true);
  };

  const handleOpenEditExpense = (expense) => {
    const expSplits = splits.filter(s => s.expense_id === expense.id);
    const joinedExpense = { ...expense, expense_splits: expSplits };
    setExpenseToEdit(joinedExpense);
    setIsExpenseModalOpen(true);
  };

  const handleOpenCreateExpense = () => {
    setExpenseToEdit(null);
    setIsExpenseModalOpen(true);
  };

  const handleDeleteGroup = async () => {
    if (!id || !group) return;
    if (!window.confirm(`Are you sure you want to delete group "${group.name}"? This will delete all expenses.`)) return;

    try {
      const ok = await dbService.deleteGroup(id);
      if (ok) {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Error deleting group:', err);
    }
  };

  const handleCloseExpenseModal = () => {
    setIsExpenseModalOpen(false);
    setExpenseToEdit(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted text-sm animate-pulse">Loading group details...</p>
        </div>
      </div>
    );
  }

  if (!group) return null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full relative">
      
      {/* Receipt Preview Lightbox Modal */}
      <AnimatePresence>
        {activeReceiptUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-6 w-full max-w-lg bg-[#0f172a]/95 border border-white/10 rounded-3xl relative flex flex-col items-center"
            >
              <button
                onClick={() => setActiveReceiptUrl(null)}
                className="absolute top-4 right-4 p-1.5 text-muted hover:text-white rounded-full hover:bg-white/10"
              >
                <X className="w-6 h-6" />
              </button>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" /> Receipt Preview
              </h3>
              
              <div className="w-full h-80 rounded-2xl overflow-hidden bg-white/5 border border-white/5 flex items-center justify-center">
                {activeReceiptUrl.toLowerCase().endsWith('.pdf') || activeReceiptUrl.includes('blob') && activeReceiptUrl.includes('pdf') ? (
                  <div className="flex flex-col items-center gap-3 text-muted">
                    <FileText className="w-12 h-12 text-primary" />
                    <span className="text-sm font-semibold">PDF Receipt Document</span>
                    <a
                      href={activeReceiptUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-2"
                    >
                      Open PDF in New Tab <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                ) : (
                  <img
                    src={activeReceiptUrl}
                    alt="Receipt source"
                    className="max-w-full max-h-full object-contain"
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Header Navigation */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm text-muted hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        {group.created_by === currentUser.id && (
          <button
            onClick={handleDeleteGroup}
            className="px-4 py-2 border border-danger/20 hover:bg-danger/10 text-danger font-semibold rounded-xl text-xs flex items-center gap-2 transition-all"
          >
            <Trash2 className="w-4 h-4" /> Delete Group
          </button>
        )}
      </div>

      {/* Group Info GlassCard */}
      <GlassCard className="p-8 border border-white/10 relative overflow-hidden bg-[#0f172a]/30">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1.5 flex-1">
            <h2 className="text-3xl font-extrabold text-white">{group.name}</h2>
            <p className="text-muted text-sm max-w-xl">{group.description || 'No description provided.'}</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={handleOpenCreateExpense}
              className="flex-1 md:flex-initial px-5 py-3 bg-gradient-to-r from-primary to-[#9333ea] hover:shadow-lg hover:shadow-primary/20 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" /> Add Expense
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Tabs */}
      <div className="flex border-b border-white/10 pb-1 gap-2 overflow-x-auto scrollbar-thin">
        {[
          { id: 'expenses', label: 'Expenses', icon: <Receipt className="w-4 h-4" /> },
          { id: 'balances', label: 'Balances (Debts)', icon: <HandCoins className="w-4 h-4" /> },
          { id: 'settlements', label: 'Settlements', icon: <Check className="w-4 h-4" /> },
          { id: 'members', label: 'Members', icon: <Users className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-muted hover:text-white'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Splits layout */}
      <div className="content-split">
        {/* Left Side */}
        <div className="recent-section">
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="expense-list space-y-3">
                {expenses.map(exp => {
                  const isPayer = exp.paid_by === currentUser.id;
                  const payerName = isPayer ? 'You' : exp.profiles?.name || 'Group Member';
                  const hasReceipt = !!exp.receipt_url;

                  return (
                    <GlassCard
                      key={exp.id}
                      className="expense-item border border-white/5 bg-[#0f172a]/20 p-5 rounded-2xl flex items-center justify-between"
                    >
                      <div className="expense-left flex items-center gap-4">
                        <div className="expense-icon p-3.5 bg-white/5 rounded-xl text-muted flex items-center justify-center">
                          <Receipt className="w-5 h-5 text-indigo-300" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="expense-title text-sm font-bold text-white">{exp.title}</span>
                            {hasReceipt && (
                              <button
                                onClick={() => setActiveReceiptUrl(exp.receipt_url)}
                                className="p-1 bg-white/5 rounded hover:bg-white/10 text-accent"
                                title="View Receipt"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <div className="expense-paidby text-xs text-muted mt-0.5">
                            Paid <span className="font-bold text-white">${Number(exp.amount).toFixed(2)}</span> by{' '}
                            <span className="text-primary font-bold">{payerName}</span>
                          </div>
                          {exp.notes && <div className="text-[10px] text-muted italic mt-1 font-medium">Notes: {exp.notes}</div>}
                        </div>
                      </div>

                      <div className="expense-right flex items-center gap-4 text-right">
                        <div>
                          <div className="expense-date text-[10px] text-muted flex items-center justify-end gap-1 mb-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(exp.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleOpenEditExpense(exp)}
                            className="p-2 bg-white/5 hover:bg-white/10 hover:text-white text-muted rounded-lg transition-all"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="p-2 bg-white/5 hover:bg-danger/10 hover:text-danger text-muted rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}

                {expenses.length === 0 && (
                  <GlassCard className="p-8 text-center text-muted text-sm border border-white/5 bg-white/[0.01]">
                    No expenses logged in this group. Click "Add Expense" to start!
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'balances' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-2">P2P Balances & Debts</h3>
              
              <div className="space-y-3">
                {debts.map((debt, idx) => {
                  const youOwe = debt.fromId === currentUser.id;
                  const youAreOwed = debt.toId === currentUser.id;

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card border border-white/5 bg-[#0f172a]/20 p-5 rounded-2xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-white/5 rounded-xl flex items-center justify-center">
                          <HandCoins className={`w-5 h-5 ${youOwe ? 'text-danger' : youAreOwed ? 'text-success' : 'text-muted'}`} />
                        </div>
                        <div className="text-sm">
                          <span className={`font-bold ${youOwe ? 'text-danger' : 'text-white'}`}>{youOwe ? 'You' : debt.fromName}</span>
                          <span className="mx-1.5 text-muted text-xs">owes</span>
                          <span className={`font-bold ${youAreOwed ? 'text-success' : 'text-white'}`}>{youAreOwed ? 'You' : debt.toName}</span>
                          <div className="text-[10px] text-muted mt-0.5">
                            ID: {debt.fromExpenseId} &rarr; {debt.toExpenseId}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className={`font-extrabold text-lg ${youOwe ? 'text-danger' : youAreOwed ? 'text-success' : 'text-white'}`}>
                          ${debt.amount.toFixed(2)}
                        </span>
                        
                        {(youOwe || youAreOwed) && (
                          <button
                            onClick={() => handleTriggerSettle(debt.fromId, debt.toId, debt.amount)}
                            className="px-4 py-2 bg-success hover:bg-success/80 text-white rounded-xl text-xs font-bold transition-all hover:scale-105"
                          >
                            Settle Up
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {debts.length === 0 && (
                  <GlassCard className="p-8 text-center text-muted text-sm border border-white/5 bg-white/[0.01]">
                    Everyone is fully settled up! No outstanding balances.
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settlements' && (
            <div className="space-y-4">
              <div className="space-y-3">
                {settlements.map(settle => {
                  const isPayer = settle.payer_id === currentUser.id;
                  const isPayee = settle.payee_id === currentUser.id;

                  return (
                    <GlassCard
                      key={settle.id}
                      className="border border-white/5 bg-[#0f172a]/20 p-5 rounded-2xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-success/10 rounded-xl flex items-center justify-center text-success">
                          <Check className="w-5 h-5" />
                        </div>
                        <div className="text-sm">
                          <span className="font-bold text-white">{isPayer ? 'You' : settle.payer_profile?.name || 'Someone'}</span>
                          <span className="mx-1 text-muted text-xs">settled with</span>
                          <span className="font-bold text-white">{isPayee ? 'You' : settle.payee_profile?.name || 'Someone'}</span>
                          <div className="text-[10px] text-muted mt-0.5">
                            {new Date(settle.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>

                      <span className="font-extrabold text-success text-md">
                        ${Number(settle.amount).toFixed(2)}
                      </span>
                    </GlassCard>
                  );
                })}

                {settlements.length === 0 && (
                  <GlassCard className="p-8 text-center text-muted text-sm border border-white/5 bg-white/[0.01]">
                    No settlements recorded yet.
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-4">
              <div className="space-y-3">
                {members.map(member => (
                  <div
                    key={member.id}
                    className="glass-card border border-white/5 bg-[#0f172a]/20 p-4 rounded-2xl flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={member.avatar_url || 'https://i.pravatar.cc/150'}
                        alt={member.name}
                        className="w-10 h-10 rounded-full border border-white/10 object-cover"
                      />
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {member.name} {member.id === currentUser.id && '(You)'}
                        </div>
                        <div className="text-xs text-muted font-mono">{member.expense_id}</div>
                      </div>
                    </div>
                    {group.created_by === member.id && (
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-primary/20 border border-primary/30 text-indigo-300 rounded-full">Owner</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side */}
        <div className="groups-section space-y-6">
          <GlassCard className="p-6 bg-white/[0.01] border border-white/10">
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <UserPlus className="w-4.5 h-4.5 text-primary" /> Invite Member
            </h4>
            
            {inviteSuccess && (
              <div className="mb-3 p-3 bg-success/15 border border-success/30 rounded-xl text-xs text-white font-medium flex items-center gap-1.5">
                <Check className="w-4 h-4 text-success" /> {inviteSuccess}
              </div>
            )}
            {inviteError && (
              <div className="mb-3 p-3 bg-danger/15 border border-danger/30 rounded-xl text-xs text-white font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-danger" /> {inviteError}
              </div>
            )}

            <form onSubmit={handleInviteMember} className="space-y-3">
              <div className="input-group">
                <i className="fas fa-search text-xs"></i>
                <input
                  type="text"
                  required
                  placeholder="Expense ID: SF-XXXXXX"
                  value={inviteId}
                  onChange={e => setInviteId(e.target.value)}
                  className="!py-2.5 !pl-10 !text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={inviteLoading || !inviteId.trim()}
                className="btn-primary w-full !py-2.5 !mt-0 flex items-center justify-center gap-1 text-sm font-semibold"
              >
                {inviteLoading ? 'Searching...' : 'Invite to Group'}
              </button>
            </form>
          </GlassCard>

          <GlassCard className="p-6 bg-white/[0.01] border border-white/10 text-xs text-muted space-y-3">
            <span className="font-bold text-white uppercase tracking-wider block">Group Quick Stats</span>
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span>Expenses count:</span>
              <span className="text-white font-semibold">{expenses.length}</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span>Total spent:</span>
              <span className="text-white font-semibold">
                ${expenses.reduce((acc, curr) => acc + Number(curr.amount), 0).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between pb-1">
              <span>Members:</span>
              <span className="text-white font-semibold">{members.length}</span>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Expense Modal */}
      <AddExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={handleCloseExpenseModal}
        groupMembers={members}
        groupId={id || ''}
        onExpenseAdded={loadGroupDetails}
        expenseToEdit={expenseToEdit}
      />

      {/* Settle Modal */}
      <SettleModal
        isOpen={isSettleModalOpen}
        onClose={() => setIsSettleModalOpen(false)}
        groupMembers={members}
        groupId={id || ''}
        onSettlementAdded={loadGroupDetails}
        preselectedPayerId={settlePayer}
        preselectedPayeeId={settlePayee}
        preselectedAmount={settleAmt}
      />

    </div>
  );
}
