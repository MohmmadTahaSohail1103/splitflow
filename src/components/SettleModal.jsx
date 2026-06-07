import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, HandCoins, ArrowRight, AlertCircle } from 'lucide-react';
import { dbService } from '../lib/dbService';

export const SettleModal = ({
  isOpen,
  onClose,
  groupMembers,
  groupId,
  onSettlementAdded,
  preselectedPayerId,
  preselectedPayeeId,
  preselectedAmount
}) => {
  const [payerId, setPayerId] = useState('');
  const [payeeId, setPayeeId] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPayerId(preselectedPayerId || groupMembers[0]?.id || '');
      setPayeeId(preselectedPayeeId || groupMembers[1]?.id || '');
      setAmount(preselectedAmount ? preselectedAmount.toString() : '');
      setError('');
    }
  }, [isOpen, preselectedPayerId, preselectedPayeeId, preselectedAmount, groupMembers]);

  // Prevent selecting the same person as payer and payee
  useEffect(() => {
    if (payerId === payeeId && groupMembers.length > 1) {
      const nextMember = groupMembers.find(m => m.id !== payerId);
      if (nextMember) {
        setPayeeId(nextMember.id);
      }
    }
  }, [payerId, payeeId, groupMembers]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount to settle.');
      return;
    }

    if (payerId === payeeId) {
      setError('Payer and Recipient cannot be the same person.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await dbService.addSettlement(groupId, payerId, payeeId, parsedAmount);
      onSettlementAdded();
      handleClose();
    } catch (err) {
      console.error('Error adding settlement:', err);
      setError(err?.message || 'Failed to record settlement.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPayerId('');
    setPayeeId('');
    setAmount('');
    setError('');
    onClose();
  };

  const payerProfile = groupMembers.find(m => m.id === payerId);
  const payeeProfile = groupMembers.find(m => m.id === payeeId);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="glass-card w-full max-w-md overflow-hidden border border-white/10 bg-[#0f172a]/95 shadow-2xl rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <HandCoins className="w-5 h-5 text-success" /> Record Settlement
              </h3>
              <button
                onClick={handleClose}
                className="p-1 text-muted hover:text-white rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              
              {/* Visual settlement flow */}
              <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
                <div className="flex flex-col items-center gap-1.5 flex-1">
                  <img
                    src={payerProfile?.avatar_url || 'https://i.pravatar.cc/150'}
                    alt={payerProfile?.name}
                    className="w-12 h-12 rounded-full border border-white/10 object-cover"
                  />
                  <span className="text-xs text-white font-medium max-w-[80px] truncate text-center">{payerProfile?.name}</span>
                  <span className="text-[10px] text-muted">Debtor</span>
                </div>
                
                <ArrowRight className="w-5 h-5 text-success animate-pulse" />

                <div className="flex flex-col items-center gap-1.5 flex-1">
                  <img
                    src={payeeProfile?.avatar_url || 'https://i.pravatar.cc/150'}
                    alt={payeeProfile?.name}
                    className="w-12 h-12 rounded-full border border-white/10 object-cover"
                  />
                  <span className="text-xs text-white font-medium max-w-[80px] truncate text-center">{payeeProfile?.name}</span>
                  <span className="text-[10px] text-muted">Recipient</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Who is paying? (Debtor)</label>
                  <div className="input-group">
                    <i className="fas fa-arrow-up text-danger"></i>
                    <select value={payerId} onChange={e => setPayerId(e.target.value)}>
                      {groupMembers.map(m => (
                        <option key={m.id} value={m.id} className="bg-[#0f172a] text-white">
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Who is receiving? (Creditor)</label>
                  <div className="input-group">
                    <i className="fas fa-arrow-down text-success"></i>
                    <select value={payeeId} onChange={e => setPayeeId(e.target.value)}>
                      {groupMembers
                        .filter(m => m.id !== payerId)
                        .map(m => (
                          <option key={m.id} value={m.id} className="bg-[#0f172a] text-white">
                            {m.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Settlement Amount ($)</label>
                  <div className="input-group">
                    <i className="fas fa-hand-holding-usd"></i>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="0.00"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Error Banner */}
              {error && (
                <div className="p-3.5 bg-danger/15 border border-danger/30 rounded-2xl flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-white font-medium">{error}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-3 text-center text-white font-semibold rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !amount}
                  className="flex-1 py-3 bg-gradient-to-right from-success to-primary hover:shadow-lg hover:shadow-success/20 text-white font-semibold rounded-xl transition-all disabled:opacity-50"
                >
                  {loading ? 'Recording...' : 'Settle Debt'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
