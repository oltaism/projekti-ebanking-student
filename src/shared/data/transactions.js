// Fictional transaction history (30 records).
// Dates are generated relative to "today" so the demo always shows recent activity.

import { daysAgoISO } from '../utils/dates.js';

// [daysAgo, hour, accountId, name, category, type, amountCents, description]
const templates = [
  [1, 9, 'acc-current', 'Viva Fresh Market', 'groceries', 'expense', 4380, 'Groceries'],
  [1, 13, 'acc-payment', 'Cafe Prishtina', 'dining', 'expense', 650, 'Coffee'],
  [2, 18, 'acc-current', 'Elira Gashi', 'transfer', 'income', 3500, 'Dinner split'],
  [3, 8, 'acc-current', 'City Bus Card', 'transport', 'expense', 1500, 'Monthly bus card'],
  [4, 20, 'acc-payment', 'StreamPlus', 'subscriptions', 'expense', 1199, 'Monthly subscription'],
  [6, 11, 'acc-current', 'NetLink Demo', 'utilities', 'expense', 2500, 'Internet bill'],
  [8, 9, 'acc-current', 'Kodra Studio – Paga', 'salary', 'income', 145000, 'Salary'],
  [9, 16, 'acc-current', 'Albi Mall Fashion', 'shopping', 'expense', 8950, 'Clothes'],
  [11, 10, 'acc-current', 'Farmacia Shëndeti', 'health', 'expense', 2240, 'Pharmacy'],
  [14, 19, 'acc-payment', 'Kinema Cineplex', 'entertainment', 'expense', 1400, 'Cinema tickets'],
  [17, 12, 'acc-current', 'Energia Demo Sh.A.', 'utilities', 'expense', 6230, 'Electricity bill'],
  [21, 15, 'acc-current', 'Viva Fresh Market', 'groceries', 'expense', 5610, 'Groceries'],
  [26, 9, 'acc-current', 'Petrol Station Rruga B', 'transport', 'expense', 4500, 'Fuel'],
  [34, 21, 'acc-payment', 'Restaurant Liburnia', 'dining', 'expense', 3870, 'Dinner'],
  [38, 9, 'acc-current', 'Kodra Studio – Paga', 'salary', 'income', 145000, 'Salary'],
  [41, 14, 'acc-current', 'Driton Hoxha', 'transfer', 'expense', 32000, 'Apartment rent'],
  [45, 10, 'acc-current', 'Ujësjellësi Demo', 'utilities', 'expense', 1850, 'Water bill'],
  [52, 17, 'acc-current', 'TechPoint Store', 'shopping', 'expense', 21900, 'Headphones'],
  [59, 12, 'acc-savings', 'Interest payment', 'interest', 'income', 2190, 'Quarterly interest'],
  [64, 18, 'acc-current', 'Viva Fresh Market', 'groceries', 'expense', 4790, 'Groceries'],
  [68, 9, 'acc-current', 'Kodra Studio – Paga', 'salary', 'income', 145000, 'Salary'],
  [71, 14, 'acc-current', 'Driton Hoxha', 'transfer', 'expense', 32000, 'Apartment rent'],
  [77, 20, 'acc-payment', 'Gym Pro Fitness', 'health', 'expense', 3000, 'Gym membership'],
  [83, 11, 'acc-current', 'Mobi Demo', 'utilities', 'expense', 1500, 'Mobile top-up'],
  [90, 16, 'acc-current', 'Freelance – Design Project', 'salary', 'income', 40000, 'Logo design project'],
  [98, 9, 'acc-current', 'Kodra Studio – Paga', 'salary', 'income', 145000, 'Salary'],
  [101, 14, 'acc-current', 'Driton Hoxha', 'transfer', 'expense', 32000, 'Apartment rent'],
  [109, 13, 'acc-current', 'Airline Demo Air', 'entertainment', 'expense', 18900, 'Flight tickets'],
  [118, 10, 'acc-current', 'Viva Fresh Market', 'groceries', 'expense', 6120, 'Groceries'],
  [128, 9, 'acc-current', 'Kodra Studio – Paga', 'salary', 'income', 145000, 'Salary'],
  [140, 18, 'acc-current', 'Viva Fresh Market', 'groceries', 'expense', 7450, 'Weekly groceries'],
  [148, 12, 'acc-current', 'Energia Demo Sh.A.', 'utilities', 'expense', 4980, 'Electricity bill'],
  [155, 20, 'acc-payment', 'Cinema Demo City', 'entertainment', 'expense', 2400, 'Movie tickets'],
  [158, 9, 'acc-current', 'Kodra Studio – Paga', 'salary', 'income', 145000, 'Salary'],
];

/** Builds the initial transaction list (newest first). */
export function createInitialTransactions() {
  return templates.map(([daysAgo, hour, accountId, name, category, type, amountCents, description], index) => ({
    id: `tx-${String(index + 1).padStart(3, '0')}`,
    accountId,
    date: daysAgoISO(daysAgo, hour, (index * 7) % 60),
    name,
    category,
    type,
    amountCents,
    description,
    reference: `LB-REF-${String(10230 + index * 17)}`,
    status: 'completed',
    channel: 'card',
    isInternal: false,
  }));
}
