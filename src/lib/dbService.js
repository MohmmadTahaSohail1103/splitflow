import { supabase } from './supabase';

// Helper to determine if Supabase is configured
const isSupabaseConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL || '';
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  return url && key && !url.includes('your-project') && key !== 'your-supabase-anon-key';
};

// ----------------------------------------------------
// LOCAL STORAGE MOCK DATABASE (Fallback / Demo Mode)
// ----------------------------------------------------

const MOCK_PROFILES_KEY = 'splitflow_mock_profiles';
const MOCK_GROUPS_KEY = 'splitflow_mock_groups';
const MOCK_MEMBERS_KEY = 'splitflow_mock_members';
const MOCK_EXPENSES_KEY = 'splitflow_mock_expenses';
const MOCK_SPLITS_KEY = 'splitflow_mock_splits';
const MOCK_SETTLEMENTS_KEY = 'splitflow_mock_settlements';
const CURRENT_USER_SESSION_KEY = 'splitflow_mock_session';

const initMockData = () => {
  if (!localStorage.getItem(MOCK_PROFILES_KEY)) {
    const defaultProfiles = [
      {
        id: 'user-alex-1111',
        name: 'Alex Carter',
        email: 'alex@example.com',
        avatar_url: 'https://i.pravatar.cc/150?img=11',
        expense_id: 'SF-7G82K1',
        updated_at: new Date().toISOString()
      },
      {
        id: 'user-sarah-2222',
        name: 'Sarah Jenkins',
        email: 'sarah@example.com',
        avatar_url: 'https://i.pravatar.cc/150?img=47',
        expense_id: 'SF-M4J9R2',
        updated_at: new Date().toISOString()
      },
      {
        id: 'user-john-3333',
        name: 'John Doe',
        email: 'john@example.com',
        avatar_url: 'https://i.pravatar.cc/150?img=33',
        expense_id: 'SF-A2B8C3',
        updated_at: new Date().toISOString()
      }
    ];

    const defaultGroups = [
      {
        id: 'group-goa-111',
        name: 'Goa Trip',
        description: 'Expenses for beach vibes in Goa!',
        created_by: 'user-alex-1111',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'group-hostel-222',
        name: 'Hostel Expenses',
        description: 'Room rent, groceries, wifi splits.',
        created_by: 'user-sarah-2222',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'group-friends-333',
        name: 'Friends Outing',
        description: 'Pizza nights and cinema splits.',
        created_by: 'user-john-3333',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    const defaultMembers = [
      // Goa Trip members
      { group_id: 'group-goa-111', profile_id: 'user-alex-1111', joined_at: new Date().toISOString() },
      { group_id: 'group-goa-111', profile_id: 'user-sarah-2222', joined_at: new Date().toISOString() },
      { group_id: 'group-goa-111', profile_id: 'user-john-3333', joined_at: new Date().toISOString() },
      // Hostel members
      { group_id: 'group-hostel-222', profile_id: 'user-alex-1111', joined_at: new Date().toISOString() },
      { group_id: 'group-hostel-222', profile_id: 'user-sarah-2222', joined_at: new Date().toISOString() },
      // Friends Outing members
      { group_id: 'group-friends-333', profile_id: 'user-alex-1111', joined_at: new Date().toISOString() },
      { group_id: 'group-friends-333', profile_id: 'user-john-3333', joined_at: new Date().toISOString() }
    ];

    const defaultExpenses = [
      {
        id: 'exp-goa-1',
        group_id: 'group-goa-111',
        title: 'Dinner at Olive Garden',
        amount: 360.00,
        paid_by: 'user-alex-1111',
        split_type: 'equal',
        notes: 'Cocktails and pasta',
        receipt_url: null,
        created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'exp-goa-2',
        group_id: 'group-goa-111',
        title: 'Cab to Airport',
        amount: 75.00,
        paid_by: 'user-sarah-2222',
        split_type: 'equal',
        notes: 'Pre-booked taxi',
        receipt_url: null,
        created_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'exp-friends-1',
        group_id: 'group-friends-333',
        title: 'Movie Tickets',
        amount: 30.00,
        paid_by: 'user-alex-1111',
        split_type: 'equal',
        notes: 'Inception re-run',
        receipt_url: null,
        created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    const defaultSplits = [
      // splits for dinner (equal split, 3 members, 120.00 each)
      { id: 'split-goa-1a', expense_id: 'exp-goa-1', user_id: 'user-alex-1111', amount: 120.00, share: 0, created_at: new Date().toISOString() },
      { id: 'split-goa-1b', expense_id: 'exp-goa-1', user_id: 'user-sarah-2222', amount: 120.00, share: 0, created_at: new Date().toISOString() },
      { id: 'split-goa-1c', expense_id: 'exp-goa-1', user_id: 'user-john-3333', amount: 120.00, share: 0, created_at: new Date().toISOString() },
      // splits for cab (equal split, 3 members, 25.00 each)
      { id: 'split-goa-2a', expense_id: 'exp-goa-2', user_id: 'user-alex-1111', amount: 25.00, share: 0, created_at: new Date().toISOString() },
      { id: 'split-goa-2b', expense_id: 'exp-goa-2', user_id: 'user-sarah-2222', amount: 25.00, share: 0, created_at: new Date().toISOString() },
      { id: 'split-goa-2c', expense_id: 'exp-goa-2', user_id: 'user-john-3333', amount: 25.00, share: 0, created_at: new Date().toISOString() },
      // splits for movie (equal split, 2 members, 15.00 each)
      { id: 'split-friends-1a', expense_id: 'exp-friends-1', user_id: 'user-alex-1111', amount: 15.00, share: 0, created_at: new Date().toISOString() },
      { id: 'split-friends-1b', expense_id: 'exp-friends-1', user_id: 'user-john-3333', amount: 15.00, share: 0, created_at: new Date().toISOString() }
    ];

    const defaultSettlements = [];

    localStorage.setItem(MOCK_PROFILES_KEY, JSON.stringify(defaultProfiles));
    localStorage.setItem(MOCK_GROUPS_KEY, JSON.stringify(defaultGroups));
    localStorage.setItem(MOCK_MEMBERS_KEY, JSON.stringify(defaultMembers));
    localStorage.setItem(MOCK_EXPENSES_KEY, JSON.stringify(defaultExpenses));
    localStorage.setItem(MOCK_SPLITS_KEY, JSON.stringify(defaultSplits));
    localStorage.setItem(MOCK_SETTLEMENTS_KEY, JSON.stringify(defaultSettlements));

    // Default session: Alex Carter
    localStorage.setItem(CURRENT_USER_SESSION_KEY, JSON.stringify(defaultProfiles[0]));
  }
};

initMockData();

// Helper to generate a random SplitFlow ID
const generateExpenseId = () => {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = 'SF-';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// ----------------------------------------------------
// DATABASE SERVICE EXPORT
// ----------------------------------------------------

export const dbService = {
  isDemoMode: !isSupabaseConfigured(),

  // ---------------- AUTHENTICATION APIs ----------------

  async signUp(email, name, password) {
    if (this.isDemoMode) {
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');
      
      // Check if email already registered
      if (profiles.some(p => p.email.toLowerCase() === email.toLowerCase())) {
        return { user: null, profile: null, error: { message: 'User already exists' } };
      }

      const newId = 'user-mock-' + Math.random().toString(36).substring(2, 9);
      const newProfile = {
        id: newId,
        name,
        email,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
        expense_id: generateExpenseId(),
        updated_at: new Date().toISOString()
      };

      profiles.push(newProfile);
      localStorage.setItem(MOCK_PROFILES_KEY, JSON.stringify(profiles));
      localStorage.setItem(CURRENT_USER_SESSION_KEY, JSON.stringify(newProfile));

      return { user: { id: newId, email }, profile: newProfile, error: null };
    }

    try {
      // Sign up user via Supabase with password
      const { data, error } = await supabase.auth.signUp({
        email,
        password: password || 'dummy-password-value',
        options: {
          data: { name }
        }
      });

      if (error) throw error;
      
      // Wait slightly for trigger to create profile record, then fetch it
      let profile = null;
      if (data.user) {
        let retries = 5;
        while (retries > 0) {
          const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
          if (p) {
            profile = p;
            break;
          }
          await new Promise(r => setTimeout(r, 300));
          retries--;
        }
      }

      return { user: data.user, profile, error: null };
    } catch (e) {
      return { user: null, profile: null, error: e };
    }
  },

  async login(email, password) {
    if (this.isDemoMode) {
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');
      const profile = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      
      if (!profile) {
        return { user: null, profile: null, error: { message: 'User not found in local mock db.' } };
      }

      localStorage.setItem(CURRENT_USER_SESSION_KEY, JSON.stringify(profile));
      return { user: { id: profile.id, email }, profile, error: null };
    }

    try {
      // Authenticate with email and password via Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: password || 'dummy-password-value'
      });
      if (error) throw error;
      
      // Retrieve profile
      let profile = null;
      if (data.user) {
        const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
        profile = p;
      }

      return { user: data.user, profile, error: null };
    } catch (e) {
      return { user: null, profile: null, error: e };
    }
  },

  async signOut() {
    if (this.isDemoMode) {
      localStorage.removeItem(CURRENT_USER_SESSION_KEY);
      return { error: null };
    }
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  async getCurrentUser() {
    if (this.isDemoMode) {
      const session = localStorage.getItem(CURRENT_USER_SESSION_KEY);
      return session ? JSON.parse(session) : null;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    return profile || null;
  },

  // ---------------- PROFILE APIs ----------------

  async updateProfile(id, name, avatarUrl) {
    if (this.isDemoMode) {
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');
      const index = profiles.findIndex(p => p.id === id);
      if (index === -1) return null;

      profiles[index].name = name;
      if (avatarUrl) {
        profiles[index].avatar_url = avatarUrl;
      }
      profiles[index].updated_at = new Date().toISOString();

      localStorage.setItem(MOCK_PROFILES_KEY, JSON.stringify(profiles));
      // Update session if it's the current user
      const current = localStorage.getItem(CURRENT_USER_SESSION_KEY);
      if (current && JSON.parse(current).id === id) {
        localStorage.setItem(CURRENT_USER_SESSION_KEY, JSON.stringify(profiles[index]));
      }

      return profiles[index];
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({ name, avatar_url: avatarUrl, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async searchProfiles(expenseId) {
    if (this.isDemoMode) {
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');
      return profiles.find(p => p.expense_id.toUpperCase() === expenseId.toUpperCase()) || null;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('expense_id', expenseId.toUpperCase())
      .maybeSingle();

    if (error) return null;
    return data;
  },

  // ---------------- GROUPS APIs ----------------

  async getGroups(userId) {
    if (this.isDemoMode) {
      const members = JSON.parse(localStorage.getItem(MOCK_MEMBERS_KEY) || '[]');
      const groups = JSON.parse(localStorage.getItem(MOCK_GROUPS_KEY) || '[]');
      
      const userGroupIds = members
        .filter(m => m.profile_id === userId)
        .map(m => m.group_id);

      const userGroups = groups.filter(g => userGroupIds.includes(g.id));

      // Append member counts
      return userGroups.map(g => {
        const count = members.filter(m => m.group_id === g.id).length;
        return { ...g, member_count: count };
      });
    }

    // Supabase queries
    const { data: memberships, error: memError } = await supabase
      .from('group_members')
      .select('group_id')
      .eq('profile_id', userId);

    if (memError || !memberships) return [];

    const groupIds = memberships.map(m => m.group_id);
    if (groupIds.length === 0) return [];

    const { data: groups, error: grpError } = await supabase
      .from('groups')
      .select('*, group_members(count)')
      .in('id', groupIds);

    if (grpError || !groups) return [];

    return groups.map(g => ({
      id: g.id,
      name: g.name,
      description: g.description,
      created_by: g.created_by,
      created_at: g.created_at,
      updated_at: g.updated_at,
      member_count: g.group_members?.[0]?.count || 0
    }));
  },

  async createGroup(name, description, creatorId, memberExpenseIds) {
    if (this.isDemoMode) {
      const groups = JSON.parse(localStorage.getItem(MOCK_GROUPS_KEY) || '[]');
      const members = JSON.parse(localStorage.getItem(MOCK_MEMBERS_KEY) || '[]');
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');

      const newGroup = {
        id: 'group-' + Math.random().toString(36).substring(2, 9),
        name,
        description,
        created_by: creatorId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      groups.push(newGroup);
      localStorage.setItem(MOCK_GROUPS_KEY, JSON.stringify(groups));

      // Add creator as member
      members.push({
        group_id: newGroup.id,
        profile_id: creatorId,
        joined_at: new Date().toISOString()
      });

      // Add invited members
      memberExpenseIds.forEach(expId => {
        const prof = profiles.find(p => p.expense_id.toUpperCase() === expId.toUpperCase());
        if (prof && prof.id !== creatorId) {
          members.push({
            group_id: newGroup.id,
            profile_id: prof.id,
            joined_at: new Date().toISOString()
          });
        }
      });

      localStorage.setItem(MOCK_MEMBERS_KEY, JSON.stringify(members));
      return { ...newGroup, member_count: memberExpenseIds.length + 1 };
    }

    // Supabase group insert
    const { data: group, error: grpError } = await supabase
      .from('groups')
      .insert({ name, description, created_by: creatorId })
      .select()
      .single();

    if (grpError || !group) throw grpError || new Error('Failed to create group');

    // Add creator as member
    const { error: creatorError } = await supabase
      .from('group_members')
      .insert({ group_id: group.id, profile_id: creatorId });

    if (creatorError) throw creatorError;

    // Add remaining members
    if (memberExpenseIds.length > 0) {
      // Find profiles
      const { data: profs } = await supabase
        .from('profiles')
        .select('id')
        .in('expense_id', memberExpenseIds.map(id => id.toUpperCase()));

      if (profs && profs.length > 0) {
        const insertions = profs
          .filter(p => p.id !== creatorId)
          .map(p => ({ group_id: group.id, profile_id: p.id }));
        
        if (insertions.length > 0) {
          await supabase.from('group_members').insert(insertions);
        }
      }
    }

    return group;
  },

  async deleteGroup(groupId) {
    if (this.isDemoMode) {
      const groups = JSON.parse(localStorage.getItem(MOCK_GROUPS_KEY) || '[]');
      const filteredGroups = groups.filter(g => g.id !== groupId);
      localStorage.setItem(MOCK_GROUPS_KEY, JSON.stringify(filteredGroups));
      return true;
    }

    const { error } = await supabase.from('groups').delete().eq('id', groupId);
    return !error;
  },

  async getGroupDetails(groupId) {
    if (this.isDemoMode) {
      const groups = JSON.parse(localStorage.getItem(MOCK_GROUPS_KEY) || '[]');
      const group = groups.find(g => g.id === groupId);
      if (!group) return null;

      const membersJunction = JSON.parse(localStorage.getItem(MOCK_MEMBERS_KEY) || '[]');
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');

      const groupMemberIds = membersJunction
        .filter(m => m.group_id === groupId)
        .map(m => m.profile_id);

      const groupMembers = profiles.filter(p => groupMemberIds.includes(p.id));

      return { group, members: groupMembers };
    }

    const { data: group, error: grpError } = await supabase
      .from('groups')
      .select('*')
      .eq('id', groupId)
      .single();

    if (grpError || !group) return null;

    const { data: memJunction, error: memError } = await supabase
      .from('group_members')
      .select('profile_id')
      .eq('group_id', groupId);

    if (memError || !memJunction) return null;

    const profileIds = memJunction.map(m => m.profile_id);
    const { data: members, error: profError } = await supabase
      .from('profiles')
      .select('*')
      .in('id', profileIds);

    if (profError || !members) return null;

    return { group: group, members: members };
  },

  async inviteMember(groupId, expenseId) {
    const profile = await this.searchProfiles(expenseId);
    if (!profile) return null;

    if (this.isDemoMode) {
      const members = JSON.parse(localStorage.getItem(MOCK_MEMBERS_KEY) || '[]');
      // Check if already in group
      if (members.some(m => m.group_id === groupId && m.profile_id === profile.id)) {
        return profile;
      }
      members.push({
        group_id: groupId,
        profile_id: profile.id,
        joined_at: new Date().toISOString()
      });
      localStorage.setItem(MOCK_MEMBERS_KEY, JSON.stringify(members));
      return profile;
    }

    const { error } = await supabase
      .from('group_members')
      .insert({ group_id: groupId, profile_id: profile.id });

    if (error && error.code !== '23505') {
      throw error;
    }
    return profile;
  },

  // ---------------- EXPENSES & SPLITS APIs ----------------

  async getGroupTransactions(groupId) {
    if (this.isDemoMode) {
      const allExpenses = JSON.parse(localStorage.getItem(MOCK_EXPENSES_KEY) || '[]');
      const allSplits = JSON.parse(localStorage.getItem(MOCK_SPLITS_KEY) || '[]');
      const allSettlements = JSON.parse(localStorage.getItem(MOCK_SETTLEMENTS_KEY) || '[]');
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');

      const groupExpenses = allExpenses.filter(e => e.group_id === groupId);
      const expenseIds = groupExpenses.map(e => e.id);
      
      const groupSplits = allSplits.filter(s => expenseIds.includes(s.expense_id));
      const groupSettlements = allSettlements.filter(s => s.group_id === groupId);

      // Join Profiles
      const mapProfiles = (arr) => {
        return arr.map(item => {
          const prof = profiles.find(p => p.id === (item.paid_by || item.user_id || item.payer_id || item.payee_id));
          return { ...item, profiles: prof };
        });
      };

      const groupExpensesJoined = mapProfiles(groupExpenses);
      const groupSplitsJoined = mapProfiles(groupSplits);
      const groupSettlementsJoined = groupSettlements.map(s => {
        return {
          ...s,
          payer_profile: profiles.find(p => p.id === s.payer_id),
          payee_profile: profiles.find(p => p.id === s.payee_id)
        };
      });

      return {
        expenses: groupExpensesJoined.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
        splits: groupSplitsJoined,
        settlements: groupSettlementsJoined.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      };
    }

    // Supabase queries
    const { data: expenses } = await supabase
      .from('expenses')
      .select('*, profiles:paid_by(*)')
      .eq('group_id', groupId);

    const { data: settlements } = await supabase
      .from('settlements')
      .select('*, payer_profile:payer_id(*), payee_profile:payee_id(*)')
      .eq('group_id', groupId);

    if (!expenses) return { expenses: [], splits: [], settlements: settlements || [] };

    const expenseIds = expenses.map(e => e.id);
    if (expenseIds.length === 0) return { expenses: [], splits: [], settlements: settlements || [] };

    const { data: splits } = await supabase
      .from('expense_splits')
      .select('*, profiles:user_id(*)')
      .in('expense_id', expenseIds);

    return {
      expenses: expenses || [],
      splits: splits || [],
      settlements: settlements || []
    };
  },

  async addExpense(
    groupId,
    title,
    amount,
    paidBy,
    splitType,
    notes,
    receiptFile,
    splitsData
  ) {
    let receiptUrl = null;

    if (receiptFile) {
      receiptUrl = await this.uploadReceipt(receiptFile);
    }

    if (this.isDemoMode) {
      const expenses = JSON.parse(localStorage.getItem(MOCK_EXPENSES_KEY) || '[]');
      const splits = JSON.parse(localStorage.getItem(MOCK_SPLITS_KEY) || '[]');
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');

      const newExpense = {
        id: 'exp-' + Math.random().toString(36).substring(2, 9),
        group_id: groupId,
        title,
        amount,
        paid_by: paidBy,
        split_type: splitType,
        notes,
        receipt_url: receiptUrl,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      expenses.push(newExpense);
      localStorage.setItem(MOCK_EXPENSES_KEY, JSON.stringify(expenses));

      const newSplits = splitsData.map(d => ({
        id: 'split-' + Math.random().toString(36).substring(2, 9),
        expense_id: newExpense.id,
        user_id: d.userId,
        amount: d.amount,
        share: d.share,
        created_at: new Date().toISOString()
      }));

      splits.push(...newSplits);
      localStorage.setItem(MOCK_SPLITS_KEY, JSON.stringify(splits));

      // Append profile properties
      newExpense.profiles = profiles.find(p => p.id === paidBy);

      return newExpense;
    }

    // Real Supabase insert
    const { data: expense, error: expError } = await supabase
      .from('expenses')
      .insert({
        group_id: groupId,
        title,
        amount,
        paid_by: paidBy,
        split_type: splitType,
        notes,
        receipt_url: receiptUrl
      })
      .select()
      .single();

    if (expError || !expense) throw expError || new Error('Failed to create expense');

    const splitInsertions = splitsData.map(d => ({
      expense_id: expense.id,
      user_id: d.userId,
      amount: d.amount,
      share: d.share
    }));

    const { error: splitError } = await supabase.from('expense_splits').insert(splitInsertions);
    if (splitError) throw splitError;

    return expense;
  },

  async deleteExpense(expenseId) {
    if (this.isDemoMode) {
      const expenses = JSON.parse(localStorage.getItem(MOCK_EXPENSES_KEY) || '[]');
      const splits = JSON.parse(localStorage.getItem(MOCK_SPLITS_KEY) || '[]');

      localStorage.setItem(MOCK_EXPENSES_KEY, JSON.stringify(expenses.filter(e => e.id !== expenseId)));
      localStorage.setItem(MOCK_SPLITS_KEY, JSON.stringify(splits.filter(s => s.expense_id !== expenseId)));
      return true;
    }

    const { error } = await supabase.from('expenses').delete().eq('id', expenseId);
    return !error;
  },

  // ---------------- SETTLEMENTS APIs ----------------

  async addSettlement(groupId, payerId, payeeId, amount) {
    if (this.isDemoMode) {
      const settlements = JSON.parse(localStorage.getItem(MOCK_SETTLEMENTS_KEY) || '[]');
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');

      const newSettlement = {
        id: 'settle-' + Math.random().toString(36).substring(2, 9),
        group_id: groupId,
        payer_id: payerId,
        payee_id: payeeId,
        amount,
        created_at: new Date().toISOString()
      };

      settlements.push(newSettlement);
      localStorage.setItem(MOCK_SETTLEMENTS_KEY, JSON.stringify(settlements));

      // Append profiles
      newSettlement.payer_profile = profiles.find(p => p.id === payerId);
      newSettlement.payee_profile = profiles.find(p => p.id === payeeId);

      return newSettlement;
    }

    const { data: settlement, error } = await supabase
      .from('settlements')
      .insert({ group_id: groupId, payer_id: payerId, payee_id: payeeId, amount })
      .select()
      .single();

    if (error) throw error;
    return settlement;
  },

  // ---------------- FILE UPLOAD STORAGE APIs ----------------

  async uploadReceipt(file) {
    if (this.isDemoMode) {
      // In local mock mode, create an Object URL to preview locally
      return URL.createObjectURL(file);
    }

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `receipts/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('receipts')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data } = supabase.storage.from('receipts').getPublicUrl(filePath);
      return data?.publicUrl || null;
    } catch (e) {
      console.error('Error uploading receipt to storage:', e);
      return null;
    }
  },

  // Get aggregated recent expenses across all groups the user belongs to
  async getRecentExpenses(userId) {
    if (this.isDemoMode) {
      const members = JSON.parse(localStorage.getItem(MOCK_MEMBERS_KEY) || '[]');
      const userGroupIds = members.filter(m => m.profile_id === userId).map(m => m.group_id);
      
      const allExpenses = JSON.parse(localStorage.getItem(MOCK_EXPENSES_KEY) || '[]');
      const profiles = JSON.parse(localStorage.getItem(MOCK_PROFILES_KEY) || '[]');

      const userExpenses = allExpenses.filter(e => userGroupIds.includes(e.group_id));
      
      // Join profiles
      const joined = userExpenses.map(e => ({
        ...e,
        profiles: profiles.find(p => p.id === e.paid_by)
      }));

      return joined.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 10);
    }

    // Real supabase fetch
    const { data: memberships } = await supabase.from('group_members').select('group_id').eq('profile_id', userId);
    if (!memberships || memberships.length === 0) return [];
    
    const groupIds = memberships.map(m => m.group_id);
    const { data: expenses } = await supabase
      .from('expenses')
      .select('*, profiles:paid_by(*)')
      .in('group_id', groupIds)
      .order('created_at', { ascending: false })
      .limit(10);

    return expenses || [];
  }
};
