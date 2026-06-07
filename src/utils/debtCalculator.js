/**
 * Calculates net balances and generates the list of peer-to-peer debts.
 * Supports standard Splitwise debt minimization (simplification) as well as direct P2P netting.
 */
export function calculateBalancesAndDebts(
  members,
  expenses,
  splits,
  settlements,
  currentUserId,
  simplify = true
) {
  // 1. Calculate net balance for each member
  // Net Balance = (Paid by user) + (Received in settlements) - (User's splits) - (Paid in settlements)
  const netBalances = {};
  members.forEach(m => {
    netBalances[m.id] = 0;
  });

  // Process Expenses
  expenses.forEach(exp => {
    const amount = Number(exp.amount);
    if (isNaN(amount)) return;

    // Add to payer's credit
    if (netBalances[exp.paid_by] !== undefined) {
      netBalances[exp.paid_by] += amount;
    }
    
    // Find all splits for this expense
    const expSplits = splits.filter(s => s.expense_id === exp.id);
    expSplits.forEach(split => {
      const splitAmount = Number(split.amount);
      if (isNaN(splitAmount)) return;

      if (netBalances[split.user_id] !== undefined) {
        netBalances[split.user_id] -= splitAmount;
      }
    });
  });

  // Process Settlements
  settlements.forEach(settle => {
    const settleAmount = Number(settle.amount);
    if (isNaN(settleAmount)) return;

    // Payer loses money (settles their debt)
    if (netBalances[settle.payer_id] !== undefined) {
      netBalances[settle.payer_id] += settleAmount;
    }
    // Payee receives money
    if (netBalances[settle.payee_id] !== undefined) {
      netBalances[settle.payee_id] -= settleAmount;
    }
  });

  // 2. Generate Debts List
  const debtsList = [];
  const memberMap = new Map(members.map(m => [m.id, m]));

  if (simplify) {
    // Simplify debts using greedy matching
    const debtors = [];
    const creditors = [];

    Object.entries(netBalances).forEach(([id, balance]) => {
      if (balance < -0.01) {
        debtors.push({ id, amount: -balance });
      } else if (balance > 0.01) {
        creditors.push({ id, amount: balance });
      }
    });

    let dIdx = 0;
    let cIdx = 0;
    
    const activeDebtors = debtors.map(d => ({ ...d }));
    const activeCreditors = creditors.map(c => ({ ...c }));

    while (dIdx < activeDebtors.length && cIdx < activeCreditors.length) {
      const debtor = activeDebtors[dIdx];
      const creditor = activeCreditors[cIdx];

      const amount = Math.min(debtor.amount, creditor.amount);
      
      const fromUser = memberMap.get(debtor.id);
      const toUser = memberMap.get(creditor.id);

      if (fromUser && toUser && amount > 0.01) {
        debtsList.push({
          fromId: debtor.id,
          fromName: fromUser.name,
          fromExpenseId: fromUser.expense_id,
          toId: creditor.id,
          toName: toUser.name,
          toExpenseId: toUser.expense_id,
          amount: Number(amount.toFixed(2))
        });
      }

      debtor.amount -= amount;
      creditor.amount -= amount;

      if (debtor.amount <= 0.01) dIdx++;
      if (creditor.amount <= 0.01) cIdx++;
    }
  } else {
    // Direct P2P netting
    const owesMatrix = {};
    members.forEach(m => {
      owesMatrix[m.id] = {};
      members.forEach(m2 => {
        owesMatrix[m.id][m2.id] = 0;
      });
    });

    expenses.forEach(exp => {
      const payer = exp.paid_by;
      const expSplits = splits.filter(s => s.expense_id === exp.id);
      expSplits.forEach(split => {
        if (split.user_id !== payer) {
          owesMatrix[split.user_id][payer] += Number(split.amount);
        }
      });
    });

    settlements.forEach(settle => {
      owesMatrix[settle.payer_id][settle.payee_id] -= Number(settle.amount);
    });

    // Net between each pair
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const u1 = members[i].id;
        const u2 = members[j].id;

        const u1OwesU2 = owesMatrix[u1][u2] || 0;
        const u2OwesU1 = owesMatrix[u2][u1] || 0;

        if (u1OwesU2 > u2OwesU1) {
          const diff = u1OwesU2 - u2OwesU1;
          if (diff > 0.01) {
            const fromUser = memberMap.get(u1);
            const toUser = memberMap.get(u2);
            if (fromUser && toUser) {
              debtsList.push({
                fromId: u1,
                fromName: fromUser.name,
                fromExpenseId: fromUser.expense_id,
                toId: u2,
                toName: toUser.name,
                toExpenseId: toUser.expense_id,
                amount: Number(diff.toFixed(2))
              });
            }
          }
        } else {
          const diff = u2OwesU1 - u1OwesU2;
          if (diff > 0.01) {
            const fromUser = memberMap.get(u2);
            const toUser = memberMap.get(u1);
            if (fromUser && toUser) {
              debtsList.push({
                fromId: u2,
                fromName: fromUser.name,
                fromExpenseId: fromUser.expense_id,
                toId: u1,
                toName: toUser.name,
                toExpenseId: toUser.expense_id,
                amount: Number(diff.toFixed(2))
              });
            }
          }
        }
      }
    }
  }

  // 3. Compute current user's Owe, Owed, and Net
  let owe = 0;
  let owed = 0;

  debtsList.forEach(debt => {
    if (debt.fromId === currentUserId) {
      owe += debt.amount;
    } else if (debt.toId === currentUserId) {
      owed += debt.amount;
    }
  });

  return {
    netBalances,
    debts: debtsList,
    summary: {
      owe: Number(owe.toFixed(2)),
      owed: Number(owed.toFixed(2)),
      net: Number((owed - owe).toFixed(2))
    }
  };
}
