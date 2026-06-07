import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Plus, Trash2 } from 'lucide-react';
import { dbService } from '../lib/dbService';

export const CreateGroupModal = ({
  isOpen,
  onClose,
  creator,
  onGroupCreated
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [expenseIdInput, setExpenseIdInput] = useState('');
  const [invitedMembers, setInvitedMembers] = useState([]);
  const [searchError, setSearchError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearchMember = async (e) => {
    e.preventDefault();
    if (!expenseIdInput.trim()) return;

    setSearchError('');
    const formattedId = expenseIdInput.trim().toUpperCase();

    if (formattedId === creator.expense_id) {
      setSearchError("You are already the creator of this group.");
      return;
    }

    if (invitedMembers.some(m => m.expense_id === formattedId)) {
      setSearchError("User is already added to the list.");
      return;
    }

    setLoading(true);
    try {
      const memberProfile = await dbService.searchProfiles(formattedId);
      if (memberProfile) {
        setInvitedMembers(prev => [...prev, memberProfile]);
        setExpenseIdInput('');
      } else {
        setSearchError("No profile found with this Expense ID.");
      }
    } catch (err) {
      setSearchError("An error occurred during search.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = (profileId) => {
    setInvitedMembers(prev => prev.filter(m => m.id !== profileId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      const memberExpenseIds = invitedMembers.map(m => m.expense_id);
      await dbService.createGroup(name, description, creator.id, memberExpenseIds);
      onGroupCreated();
      handleClose();
    } catch (err) {
      console.error("Error creating group:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setName('');
    setDescription('');
    setExpenseIdInput('');
    setInvitedMembers([]);
    setSearchError('');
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
            className="glass-card w-full max-w-lg overflow-hidden border border-white/10 bg-[#0f172a]/90 shadow-2xl rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" /> Create New Group
              </h3>
              <button
                onClick={handleClose}
                className="p-1 text-muted hover:text-white rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[75vh] space-y-6 scrollbar-thin">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Group Name *</label>
                  <div className="input-group">
                    <i className="fas fa-users"></i>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Goa Trip 2026"
                      value={name}
                      onChange={e => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Description</label>
                  <div className="input-group">
                    <i className="fas fa-align-left"></i>
                    <input
                      type="text"
                      placeholder="What is this group for?"
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10">
                  <label className="block text-sm font-medium text-muted mb-2">Invite Members by Expense ID</label>
                  <div className="flex gap-2">
                    <div className="input-group flex-1">
                      <i className="fas fa-search"></i>
                      <input
                        type="text"
                        placeholder="e.g. SF-7G82K1"
                        value={expenseIdInput}
                        onChange={e => setExpenseIdInput(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSearchMember}
                      disabled={loading || !expenseIdInput.trim()}
                      className="p-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-medium transition-colors flex items-center justify-center disabled:opacity-50"
                    >
                      <Search className="w-5 h-5" />
                    </button>
                  </div>
                  {searchError && (
                    <p className="mt-2 text-sm text-danger flex items-center gap-1">
                      <X className="w-4 h-4" /> {searchError}
                    </p>
                  )}
                </div>

                {/* Invited Members List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-muted uppercase tracking-wider">Group Members</h4>
                  
                  {/* Creator */}
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <img
                        src={creator.avatar_url || 'https://i.pravatar.cc/150'}
                        alt={creator.name}
                        className="w-8 h-8 rounded-full border border-white/10 object-cover"
                      />
                      <div>
                        <div className="text-sm font-medium text-white">{creator.name} (You)</div>
                        <div className="text-xs text-muted">{creator.expense_id}</div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-primary bg-primary/15 px-2.5 py-1 rounded-full">Owner</span>
                  </div>

                  {/* Other members */}
                  {invitedMembers.map(member => (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={member.id}
                      className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={member.avatar_url || 'https://i.pravatar.cc/150'}
                          alt={member.name}
                          className="w-8 h-8 rounded-full border border-white/10 object-cover"
                        />
                        <div>
                          <div className="text-sm font-medium text-white">{member.name}</div>
                          <div className="text-xs text-muted">{member.expense_id}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member.id)}
                        className="p-1.5 text-muted hover:text-danger hover:bg-white/5 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}

                  {invitedMembers.length === 0 && (
                    <p className="text-sm text-center text-muted py-2">No other members added yet. Search by Expense ID above.</p>
                  )}
                </div>

                {/* Actions */}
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
                    disabled={loading || !name.trim()}
                    className="flex-1 py-3 bg-gradient-to-right from-primary to-[#9333ea] hover:shadow-lg hover:shadow-primary/20 text-white font-semibold rounded-xl transition-all disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Group'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
