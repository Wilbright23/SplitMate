import { toCents, fromCents } from './currency';

/**
 * Calculates each member's net balance in cents from expenses and settlements.
 * Positive balance  => member should RECEIVE money ("is owed").
 * Negative balance  => member OWES money.
 */
export function calculateNetBalancesCents(memberIds, expenses, settlements) {
  const balances = {};

  memberIds.forEach((id) => {
    balances[id] = 0;
  });

  // Expenses: payer gets credited total amount; each split participant gets debited their share.
  expenses.forEach((expense) => {
    const paidBy = expense.paidBy;
    const totalCents = toCents(expense.amount);
    if (balances[paidBy] === undefined) balances[paidBy] = 0;
    balances[paidBy] += totalCents;

    (expense.splits || []).forEach((split) => {
      if (balances[split.userId] === undefined) balances[split.userId] = 0;
      balances[split.userId] -= toCents(split.amount);
    });
  });

  // Settlements: payer paid receiver -> payer's debt goes down (balance increases),
  // receiver's credit goes down (balance decreases).
  settlements.forEach((settlement) => {
    const cents = toCents(settlement.amount);
    if (balances[settlement.fromUserId] === undefined) balances[settlement.fromUserId] = 0;
    if (balances[settlement.toUserId] === undefined) balances[settlement.toUserId] = 0;
    balances[settlement.fromUserId] += cents;
    balances[settlement.toUserId] -= cents;
  });

  return balances;
}

export function calculateNetBalances(memberIds, expenses, settlements) {
  const centsMap = calculateNetBalancesCents(memberIds, expenses, settlements);
  const result = {};
  Object.keys(centsMap).forEach((id) => {
    result[id] = fromCents(centsMap[id]);
  });
  return result;
}

/**
 * Computes direct pairwise net debts between members.
 * Entry key is `${fromUserId}->${toUserId}` with positive amount in cents
 * meaning `fromUserId` directly owes `toUserId`.
 */
export function calculatePairwiseDebtsCents(expenses, settlements) {
  const ledger = {}; // key: `${debtorId}|${creditorId}` (sorted ids for net)

  const addFlow = (fromId, toId, cents) => {
    if (!fromId || !toId || fromId === toId || cents === 0) return;
    const [a, b] = [fromId, toId].sort();
    const key = `${a}|${b}`;
    // Positive ledger[key] means `a` owes `b`.
    const signed = fromId === a ? cents : -cents;
    ledger[key] = (ledger[key] || 0) + signed;
  };

  expenses.forEach((expense) => {
    const payer = expense.paidBy;
    (expense.splits || []).forEach((split) => {
      if (split.userId !== payer) {
        addFlow(split.userId, payer, toCents(split.amount));
      }
    });
  });

  settlements.forEach((settlement) => {
    // Payer gave money to receiver, reducing what payer owes receiver.
    addFlow(settlement.toUserId, settlement.fromUserId, toCents(settlement.amount));
  });

  const debts = [];
  Object.entries(ledger).forEach(([key, value]) => {
    if (value === 0) return;
    const [a, b] = key.split('|');
    if (value > 0) {
      debts.push({ fromUserId: a, toUserId: b, cents: value });
    } else {
      debts.push({ fromUserId: b, toUserId: a, cents: Math.abs(value) });
    }
  });

  return debts.sort((x, y) => y.cents - x.cents);
}

/**
 * Greedy Debt Simplification Algorithm:
 * Minimizes the number of transactions needed to settle all balances to zero.
 * Matches the largest debtor with the largest creditor at each step.
 */
export function simplifyDebtsFromCents(netBalancesCents) {
  const debtors = [];
  const creditors = [];

  Object.entries(netBalancesCents).forEach(([userId, cents]) => {
    if (cents < 0) {
      debtors.push({ userId, amount: -cents });
    } else if (cents > 0) {
      creditors.push({ userId, amount: cents });
    }
  });

  const transactions = [];

  while (debtors.length > 0 && creditors.length > 0) {
    // Always pick the largest remaining debtor and creditor.
    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    const debtor = debtors[0];
    const creditor = creditors[0];
    const transfer = Math.min(debtor.amount, creditor.amount);

    if (transfer > 0) {
      transactions.push({
        fromUserId: debtor.userId,
        toUserId: creditor.userId,
        amount: fromCents(transfer),
        cents: transfer,
      });
    }

    debtor.amount -= transfer;
    creditor.amount -= transfer;

    if (debtor.amount === 0) debtors.shift();
    if (creditor.amount === 0) creditors.shift();
  }

  return transactions;
}

/**
 * Computes full balance summary for a single group.
 */
export function computeGroupBalanceSummary(group, expenses, settlements) {
  if (!group) {
    return {
      netBalances: {},
      netBalancesCents: {},
      simplifiedDebts: [],
      pairwiseDebts: [],
      totalSpent: 0,
      totalSettled: 0,
    };
  }

  const groupExpenses = expenses.filter((e) => e.groupId === group.id);
  const groupSettlements = settlements.filter((s) => s.groupId === group.id);
  const netBalancesCents = calculateNetBalancesCents(
    group.memberIds || [],
    groupExpenses,
    groupSettlements
  );
  const netBalances = {};
  Object.entries(netBalancesCents).forEach(([id, cents]) => {
    netBalances[id] = fromCents(cents);
  });

  const simplifiedDebts = simplifyDebtsFromCents(netBalancesCents);
  const pairwiseDebts = calculatePairwiseDebtsCents(groupExpenses, groupSettlements).map((d) => ({
    ...d,
    amount: fromCents(d.cents),
  }));

  const totalSpentCents = groupExpenses.reduce((sum, e) => sum + toCents(e.amount), 0);
  const totalSettledCents = groupSettlements.reduce((sum, s) => sum + toCents(s.amount), 0);

  return {
    netBalances,
    netBalancesCents,
    simplifiedDebts,
    pairwiseDebts,
    totalSpent: fromCents(totalSpentCents),
    totalSettled: fromCents(totalSettledCents),
  };
}

/**
 * Calculates the maximum valid amount `fromUserId` can settle to `toUserId` in a group.
 * Prevents settling more than what is actually owed (either by payer's net debt or
 * receiver's net credit in that group).
 */
export function getMaxSettleableAmount(groupSummary, fromUserId, toUserId) {
  if (!groupSummary || !fromUserId || !toUserId || fromUserId === toUserId) {
    return { maxAmount: 0, suggestedAmount: 0, reason: '' };
  }

  const payerCents = groupSummary.netBalancesCents[fromUserId] ?? 0;
  const receiverCents = groupSummary.netBalancesCents[toUserId] ?? 0;

  if (payerCents >= 0) {
    return {
      maxAmount: 0,
      suggestedAmount: 0,
      reason: 'Selected payer does not currently owe money in this group.',
    };
  }

  if (receiverCents <= 0) {
    return {
      maxAmount: 0,
      suggestedAmount: 0,
      reason: 'Selected receiver is not currently owed money in this group.',
    };
  }

  const capCents = Math.min(Math.abs(payerCents), receiverCents);
  const simplifiedMatch = groupSummary.simplifiedDebts.find(
    (d) => d.fromUserId === fromUserId && d.toUserId === toUserId
  );

  return {
    maxAmount: fromCents(capCents),
    suggestedAmount: simplifiedMatch ? Math.min(simplifiedMatch.amount, fromCents(capCents)) : fromCents(capCents),
    reason: '',
  };
}

/**
 * Computes overall stats for a specific user across all groups they belong to.
 */
export function computeUserOverallStats(userId, groups, expenses, settlements) {
  let totalOwedToUserCents = 0; // Positive balances summed
  let totalUserOwesCents = 0;   // Negative balances summed (positive number)
  const groupBalances = {};

  const userGroups = groups.filter((g) => (g.memberIds || []).includes(userId));

  userGroups.forEach((group) => {
    const summary = computeGroupBalanceSummary(group, expenses, settlements);
    const myCents = summary.netBalancesCents[userId] ?? 0;
    groupBalances[group.id] = fromCents(myCents);
    if (myCents > 0) {
      totalOwedToUserCents += myCents;
    } else if (myCents < 0) {
      totalUserOwesCents += Math.abs(myCents);
    }
  });

  const netCents = totalOwedToUserCents - totalUserOwesCents;

  return {
    totalBalance: fromCents(netCents),
    youAreOwed: fromCents(totalOwedToUserCents),
    youOwe: fromCents(totalUserOwesCents),
    totalGroups: userGroups.length,
    groupBalances,
  };
}
