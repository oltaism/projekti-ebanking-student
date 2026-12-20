// Financial statistics calculated dynamically from the transaction data.
// Transfers between the customer's own accounts (isInternal) are excluded,
// because they are neither real income nor real expenses.

import { monthKey, lastMonthKeys } from '../utils/dates.js';

export function financialTransactions(transactions) {
  return transactions.filter((tx) => !tx.isInternal);
}

export function totalBalance(accounts) {
  return accounts.reduce((sum, account) => sum + account.balanceCents, 0);
}

/** Income, expenses and savings (income − expenses) for a list of transactions. */
export function calculateTotals(transactions) {
  let incomeCents = 0;
  let expenseCents = 0;
  for (const tx of financialTransactions(transactions)) {
    if (tx.type === 'income') incomeCents += tx.amountCents;
    else expenseCents += tx.amountCents;
  }
  return { incomeCents, expenseCents, savingsCents: incomeCents - expenseCents };
}

export function transactionsInMonth(transactions, key) {
  return transactions.filter((tx) => monthKey(tx.date) === key);
}

/** Totals for the current calendar month. */
export function currentMonthTotals(transactions) {
  const [currentKey] = lastMonthKeys(1);
  return calculateTotals(transactionsInMonth(transactions, currentKey));
}

/** Income vs expenses for each of the last `count` months (oldest first). */
export function monthlyTrend(transactions, count = 6) {
  return lastMonthKeys(count).map((key) => ({
    key,
    ...calculateTotals(transactionsInMonth(transactions, key)),
  }));
}

/** Expenses grouped by category, largest first, with percentages. */
export function spendingByCategory(transactions) {
  const totals = {};
  for (const tx of financialTransactions(transactions)) {
    if (tx.type !== 'expense') continue;
    totals[tx.category] = (totals[tx.category] || 0) + tx.amountCents;
  }
  const grandTotal = Object.values(totals).reduce((sum, value) => sum + value, 0);
  return Object.entries(totals)
    .map(([category, amountCents]) => ({
      category,
      amountCents,
      percent: grandTotal === 0 ? 0 : Math.round((amountCents / grandTotal) * 1000) / 10,
    }))
    .sort((a, b) => b.amountCents - a.amountCents);
}

export function largestExpenseCategory(transactions) {
  const list = spendingByCategory(transactions);
  return list.length > 0 ? list[0] : null;
}

/** Average monthly savings across the given monthly trend. */
export function averageMonthlySavings(trend) {
  if (trend.length === 0) return 0;
  const total = trend.reduce((sum, month) => sum + month.savingsCents, 0);
  return Math.round(total / trend.length);
}

/** Savings rate in percent (savings / income). */
export function savingsRate(totals) {
  if (totals.incomeCents === 0) return 0;
  return Math.round((totals.savingsCents / totals.incomeCents) * 100);
}
