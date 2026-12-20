// Builds the complete initial demonstration state.
// This object is the single data structure shared by Mobile Banking and Internet Banking.

import { demoUser } from './demoUser.js';
import { initialAccounts } from './accounts.js';
import { createInitialTransactions } from './transactions.js';
import { initialCards } from './cards.js';
import { initialBeneficiaries } from './beneficiaries.js';
import { createInitialNotifications } from './notifications.js';
import { createInitialUpcomingPayments } from './payments.js';
import { defaultPreferences } from './preferences.js';

export const STATE_VERSION = 1;

export function createInitialState() {
  // JSON.parse(JSON.stringify(...)) creates deep copies, so the original
  // data modules are never modified by the application.
  return JSON.parse(
    JSON.stringify({
      version: STATE_VERSION,
      user: demoUser,
      accounts: initialAccounts,
      transactions: createInitialTransactions(),
      cards: initialCards,
      beneficiaries: initialBeneficiaries,
      notifications: createInitialNotifications(),
      upcomingPayments: createInitialUpcomingPayments(),
      preferences: defaultPreferences,
    })
  );
}
