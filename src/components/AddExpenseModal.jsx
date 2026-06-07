import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Receipt, Upload, AlertCircle } from 'lucide-react';
import { dbService } from '../lib/dbService';

export const AddExpenseModal = ({
  isOpen,
  onClose,
  groupMembers,
  groupId,
  onExpenseAdded,
  expenseToEdit
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [splitType, setSplitType] = useState('equal');
  const [notes, setNotes] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const [memberSplits, setMemberSplits] = useState({});
  const [validationError, setValidationError] = useState('');

  // 1. Initialize fields
  useEffect(() => {
    if (isOpen) {
      if (expenseToEdit) {
        setTitle(expenseToEdit.title);
        setAmount(expenseToEdit.amount.toString());
        setPaidBy(expenseToEdit.paid_by);
        setSplitType(expenseToEdit.split_type);
        setNotes(expenseToEdit.notes || '');
        setReceiptFile(null);

        // Load splits
        if (expenseToEdit.expense_splits) {
          const splitsObj = {};
          
          if (expenseToEdit.split_type === 'equal') {
            groupMembers.forEach(m => {
              splitsObj[m.id] = expenseToEdit.expense_splits.some(s => s.user_id === m.id);
            });
          } else if (expenseToEdit.split_type === 'exact') {
            expenseToEdit.expense_splits.forEach(s => {
              splitsObj[s.user_id] = s.amount.toString();
            });
          } else if (expenseToEdit.split_type === 'percentage') {
            expenseToEdit.expense_splits.forEach(s => {
              splitsObj[s.user_id] = s.share.toString();
            });
          }
          setMemberSplits(splitsObj);
        }
      } else {
        // Create Mode
        setTitle('');
        setAmount('');
        setPaidBy(groupMembers[0]?.id || '');
        setSplitType('equal');
        setNotes('');
        setReceiptFile(null);

        // Default: everyone is checked for equal split
        const initialSplits = {};
        groupMembers.forEach(m => {
          initialSplits[m.id] = true;
        });
        setMemberSplits(initialSplits);
      }
      setValidationError('');
    }
  }, [isOpen, expenseToEdit, groupMembers]);

  // 2. Recalculate and validate splits on change
  useEffect(() => {
    const totalAmount = parseFloat(amount) || 0;
    if (totalAmount <= 0) {
      setValidationError('Please enter a valid expense amount.');
      return;
    }

    setValidationError('');

    if (splitType === 'equal') {
      const checkedCount = Object.values(memberSplits).filter(Boolean).length;
      if (checkedCount === 0) {
        setValidationError('At least one member must be selected to split.');
      }
    } else if (splitType === 'exact') {
      let sum = 0;
      groupMembers.forEach(m => {
        const val = parseFloat(memberSplits[m.id]) || 0;
        sum += val;
      });
      
      const diff = totalAmount - sum;
      if (Math.abs(diff) > 0.01) {
        setValidationError(`Sum of exact splits ($${sum.toFixed(2)}) must equal total amount ($${totalAmount.toFixed(2)}). Difference: $${diff.toFixed(2)}`);
      }
    } else if (splitType === 'percentage') {
      let sum = 0;
      groupMembers.forEach(m => {
        const val = parseFloat(memberSplits[m.id]) || 0;
        sum += val;
      });

      const diff = 100 - sum;
      if (Math.abs(diff) > 0.01) {
        setValidationError(`Sum of percentages (${sum.toFixed(1)}%) must equal 100%. Difference: ${diff.toFixed(1)}%`);
      }
    }
  }, [amount, memberSplits, splitType, groupMembers]);

  const handleSplitTypeChange = (type) => {
    setSplitType(type);
    const initialSplits = {};
    
    if (type === 'equal') {
      groupMembers.forEach(m => {
        initialSplits[m.id] = true;
      });
    } else {
      groupMembers.forEach(m => {
        initialSplits[m.id] = '';
      });
    }
    setMemberSplits(initialSplits);
  };

  const handleSplitValueChange = (userId, val) => {
    setMemberSplits(prev => ({
      ...prev,
      [userId]: val
    }));
  };

  const handleSelectAllEqual = (check) => {
    const updated = {};
    groupMembers.forEach(m => {
      updated[m.id] = check;
    });
    setMemberSplits(updated);
  };

  const handleDistributeEqually = () => {
    const totalAmount = parseFloat(amount) || 0;
    if (totalAmount <= 0) return;

    if (splitType === 'exact') {
      const share = (totalAmount / groupMembers.length).toFixed(2);
      const updated = {};
      groupMembers.forEach(m => {
        updated[m.id] = share;
      });
      setMemberSplits(updated);
    } else if (splitType === 'percentage') {
      const share = (100 / groupMembers.length).toFixed(1);
      const updated = {};
      groupMembers.forEach(m => {
        updated[m.id] = share;
      });
      setMemberSplits(updated);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const totalAmount = parseFloat(amount);
    if (isNaN(totalAmount) || totalAmount <= 0 || validationError) return;

    setLoading(true);
    try {
      const finalSplits = [];
      
      if (splitType === 'equal') {
        const checkedMembers = groupMembers.filter(m => memberSplits[m.id] === true);
        const splitAmt = Number((totalAmount / checkedMembers.length).toFixed(2));
        let sum = splitAmt * checkedMembers.length;
        let remainder = Number((totalAmount - sum).toFixed(2));

        checkedMembers.forEach((m, idx) => {
          const extra = idx === 0 ? remainder : 0;
          finalSplits.push({
            userId: m.id,
            share: 0,
            amount: Number((splitAmt + extra).toFixed(2))
          });
        });
      } else if (splitType === 'exact') {
        groupMembers.forEach(m => {
          const amt = parseFloat(memberSplits[m.id]) || 0;
          if (amt > 0) {
            finalSplits.push({
              userId: m.id,
              share: amt,
              amount: amt
            });
          }
        });
      } else if (splitType === 'percentage') {
        groupMembers.forEach(m => {
          const pct = parseFloat(memberSplits[m.id]) || 0;
          if (pct > 0) {
            const splitAmt = Number(((pct / 100) * totalAmount).toFixed(2));
            finalSplits.push({
              userId: m.id,
              share: pct,
              amount: splitAmt
            });
          }
        });
      }

      if (expenseToEdit) {
        await dbService.deleteExpense(expenseToEdit.id);
      }

      await dbService.addExpense(
        groupId,
        title,
        totalAmount,
        paidBy,
        splitType,
        notes || null,
        receiptFile,
        finalSplits
      );

      onExpenseAdded();
      handleClose();
    } catch (err) {
      console.error('Error adding expense:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setAmount('');
    setPaidBy('');
    setNotes('');
    setReceiptFile(null);
    setMemberSplits({});
    setValidationError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="glass-card w-full max-w-2xl overflow-hidden border border-white/10 bg-[#0f172a]/95 shadow-2xl rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" />
                {expenseToEdit ? 'Edit Expense' : 'Add Expense'}
              </h3>
              <button
                onClick={handleClose}
                className="p-1 text-muted hover:text-white rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[75vh] space-y-6 scrollbar-thin">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left Column - General Info */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-muted mb-2">Description / Title *</label>
                    <div className="input-group">
                      <i className="fas fa-file-invoice-dollar"></i>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Flight tickets, Dinner"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-2">Total Amount ($) *</label>
                    <div className="input-group">
                      <i className="fas fa-dollar-sign"></i>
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

                  <div>
                    <label className="block text-sm font-medium text-muted mb-2">Paid By *</label>
                    <div className="input-group">
                      <i className="fas fa-user-circle"></i>
                      <select value={paidBy} onChange={e => setPaidBy(e.target.value)}>
                        {groupMembers.map(m => (
                          <option key={m.id} value={m.id} className="bg-[#0f172a] text-white">
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-2">Notes</label>
                    <div className="input-group">
                      <i className="fas fa-pen"></i>
                      <input
                        type="text"
                        placeholder="Optional extra details"
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Receipt Upload */}
                  <div>
                    <label className="block text-sm font-medium text-muted mb-2">Receipt Upload (PDF, JPG, PNG)</label>
                    <div className="relative border-2 border-dashed border-white/10 hover:border-primary/50 transition-colors rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-white/[0.02]">
                      <input
                        type="file"
                        accept="image/png, image/jpeg, application/pdf"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <Upload className="w-6 h-6 text-muted mb-2" />
                      <p className="text-xs text-white font-medium">
                        {receiptFile ? receiptFile.name : 'Click or Drag receipt here'}
                      </p>
                      <p className="text-[10px] text-muted mt-1">Max file size 5MB</p>
                    </div>
                  </div>
                </div>

                {/* Right Column - Splits Config */}
                <div className="flex flex-col h-full space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-muted mb-2">Split Type</label>
                    <div className="grid grid-cols-3 gap-2 p-1 bg-white/5 rounded-xl border border-white/5">
                      <button
                        type="button"
                        onClick={() => handleSplitTypeChange('equal')}
                        className={`py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                          splitType === 'equal' ? 'bg-primary text-white shadow' : 'text-muted hover:text-white'
                        }`}
                      >
                        Equal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSplitTypeChange('exact')}
                        className={`py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                          splitType === 'exact' ? 'bg-primary text-white shadow' : 'text-muted hover:text-white'
                        }`}
                      >
                        Exact ($)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSplitTypeChange('percentage')}
                        className={`py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                          splitType === 'percentage' ? 'bg-primary text-white shadow' : 'text-muted hover:text-white'
                        }`}
                      >
                        Percent (%)
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col p-4 bg-white/5 border border-white/5 rounded-2xl overflow-hidden min-h-[200px]">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold text-muted uppercase tracking-wider">Split Breakdown</span>
                      {splitType === 'equal' && (
                        <div className="flex gap-2 text-[10px] font-semibold">
                          <button
                            type="button"
                            onClick={() => handleSelectAllEqual(true)}
                            className="text-primary hover:underline"
                          >
                            All
                          </button>
                          <span className="text-muted">|</span>
                          <button
                            type="button"
                            onClick={() => handleSelectAllEqual(false)}
                            className="text-primary hover:underline"
                          >
                            None
                          </button>
                        </div>
                      )}
                      {splitType !== 'equal' && (
                        <button
                          type="button"
                          onClick={handleDistributeEqually}
                          disabled={!amount}
                          className="text-[10px] font-semibold text-primary hover:underline disabled:opacity-50"
                        >
                          Distribute Equally
                        </button>
                      )}
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
                      {groupMembers.map(member => {
                        const totalAmount = parseFloat(amount) || 0;
                        let splitAmt = 0;

                        if (splitType === 'equal') {
                          const checkedCount = Object.values(memberSplits).filter(Boolean).length;
                          const isChecked = memberSplits[member.id] === true;
                          splitAmt = isChecked && checkedCount > 0 ? totalAmount / checkedCount : 0;
                        } else if (splitType === 'exact') {
                          splitAmt = parseFloat(memberSplits[member.id]) || 0;
                        } else if (splitType === 'percentage') {
                          const pct = parseFloat(memberSplits[member.id]) || 0;
                          splitAmt = (pct / 100) * totalAmount;
                        }

                        return (
                          <div key={member.id} className="flex items-center justify-between p-2.5 bg-white/[0.02] border border-white/[0.03] rounded-xl">
                            <div className="flex items-center gap-2.5">
                              {splitType === 'equal' && (
                                <input
                                  type="checkbox"
                                  checked={!!memberSplits[member.id]}
                                  onChange={e => handleSplitValueChange(member.id, e.target.checked)}
                                  className="w-4.5 h-4.5 rounded border-white/20 bg-white/5 text-primary focus:ring-0 cursor-pointer"
                                />
                              )}
                              <img
                                src={member.avatar_url || 'https://i.pravatar.cc/150'}
                                alt={member.name}
                                className="w-8 h-8 rounded-full border border-white/10 object-cover"
                              />
                              <span className="text-sm font-medium text-white max-w-[120px] truncate">{member.name}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              {splitType !== 'equal' && (
                                <div className="relative w-24">
                                  <input
                                    type="number"
                                    step="any"
                                    placeholder="0"
                                    value={memberSplits[member.id] || ''}
                                    onChange={e => handleSplitValueChange(member.id, e.target.value)}
                                    className="w-full text-right p-1.5 pr-6 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:border-primary focus:ring-0 outline-none"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted font-bold">
                                    {splitType === 'exact' ? '$' : '%'}
                                  </span>
                                </div>
                              )}
                              <span className="text-xs text-muted font-semibold w-16 text-right">
                                ${splitAmt.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Error Banner */}
              {validationError && (
                <div className="p-4 bg-danger/15 border border-danger/30 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-white font-medium">{validationError}</p>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex gap-4 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-3 text-center text-white font-semibold rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !title.trim() || !amount || !!validationError}
                  className="flex-1 py-3 bg-gradient-to-right from-primary to-[#9333ea] hover:shadow-lg hover:shadow-primary/20 text-white font-semibold rounded-xl transition-all disabled:opacity-50"
                >
                  {loading ? 'Processing...' : expenseToEdit ? 'Save Changes' : 'Add Expense'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
