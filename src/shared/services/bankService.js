// Banking business logic (pure functions).
// Every function receives the current state and returns a NEW state object
// instead of modifying the old one – this is how React state should be updated.
// Result format: { ok: true, state, ... } or { ok: false, errorKey }.

import { createId, createReference } from '../utils/ids.js';
import { nowISO } from '../utils/dates.js';
import { validateIban, validateEmail, validatePhone } from '../utils/validation.js';
import { findBiller } from '../data/billers.js';

const MIN_CARD_LIMIT_CENTS = 1000; // €10.00

function fail(errorKey) {
  return { ok: false, errorKey };
}

export function findAccount(state, accountId) {
  return state.accounts.find((account) => account.id === accountId);
}

/** Returns a new accounts array with one balance changed by `deltaCents`. */
function changeBalance(accounts, accountId, deltaCents) {
  return accounts.map((account) =>
    account.id === accountId ? { ...account, balanceCents: account.balanceCents + deltaCents } : account
  );
}

function createNotification(key, params, type = 'transaction') {
  return { id: createId('n'), type, key, params, date: nowISO(), read: false };
}

/** A request id is created when the user opens the review step. If it was
 *  already processed, the same transfer is not executed a second time. */
function isDuplicate(state, requestId) {
  return state.transactions.some((tx) => tx.requestId && tx.requestId === requestId);
}

/**
 * Executes a simulated transfer.
 * kind "internal": between the customer's own accounts.
 * kind "domestic": to a beneficiary at any (fictional) bank.
 */
export function makeTransfer(state, request) {
  const { requestId, kind, fromAccountId, toAccountId, beneficiaryName, beneficiaryIban, amountCents } = request;
  const description = (request.description || '').trim();

  if (!requestId) return fail('errors.generic');
  if (isDuplicate(state, requestId)) return fail('errors.duplicate');

  const from = findAccount(state, fromAccountId);
  if (!from) return fail('errors.accountRequired');
  if (!Number.isInteger(amountCents) || amountCents <= 0) return fail('errors.amountPositive');
  if (amountCents > from.balanceCents) return fail('errors.insufficientFunds');

  const date = nowISO();
  const reference = createReference();
  let accounts = changeBalance(state.accounts, from.id, -amountCents);
  const newTransactions = [];

  if (kind === 'internal') {
    const to = findAccount(state, toAccountId);
    if (!to) return fail('errors.accountRequired');
    if (to.id === from.id) return fail('errors.sameAccount');
    accounts = changeBalance(accounts, to.id, amountCents);

    newTransactions.push(
      {
        id: createId('tx'), accountId: from.id, date, name: '', nameKey: 'tx.internalOut',
        category: 'transfer', type: 'expense', amountCents, description, reference,
        status: 'completed', channel: 'internal', isInternal: true, requestId,
        counterpartyAccountId: to.id,
      },
      {
        id: createId('tx'), accountId: to.id, date, name: '', nameKey: 'tx.internalIn',
        category: 'transfer', type: 'income', amountCents, description, reference,
        status: 'completed', channel: 'internal', isInternal: true, requestId: `${requestId}-in`,
        counterpartyAccountId: from.id,
      }
    );
  } else {
    if (!beneficiaryName || !beneficiaryName.trim()) return fail('errors.beneficiaryRequired');
    if (validateIban(beneficiaryIban)) return fail('errors.ibanInvalid');

    newTransactions.push({
      id: createId('tx'), accountId: from.id, date, name: beneficiaryName.trim(),
      category: 'transfer', type: 'expense', amountCents, description, reference,
      status: 'completed', channel: 'domestic', isInternal: false, requestId,
      counterpartyIban: beneficiaryIban.replace(/\s/g, '').toUpperCase(),
    });
  }

  const notification = createNotification('transferSent', {
    name: kind === 'internal' ? '' : beneficiaryName.trim(),
    amountCents,
    internal: kind === 'internal',
  });

  return {
    ok: true,
    transaction: newTransactions[0],
    state: {
      ...state,
      accounts,
      transactions: [...newTransactions, ...state.transactions],
      notifications: [notification, ...state.notifications],
    },
  };
}

/** Pays a fictional utility bill from one of the customer's accounts. */
export function payBill(state, request) {
  const { requestId, accountId, billerId, invoiceNumber, customerNumber, amountCents } = request;

  if (!requestId) return fail('errors.generic');
  if (isDuplicate(state, requestId)) return fail('errors.duplicate');

  const biller = findBiller(billerId);
  if (!biller) return fail('errors.billerRequired');
  if (!invoiceNumber || !invoiceNumber.trim()) return fail('errors.required');
  if (!customerNumber || !customerNumber.trim()) return fail('errors.required');

  const account = findAccount(state, accountId);
  if (!account) return fail('errors.accountRequired');
  if (!Number.isInteger(amountCents) || amountCents <= 0) return fail('errors.amountPositive');
  if (amountCents > account.balanceCents) return fail('errors.insufficientFunds');

  const transaction = {
    id: createId('tx'), accountId, date: nowISO(), name: biller.name,
    category: 'utilities', type: 'expense', amountCents,
    description: `${invoiceNumber.trim()} / ${customerNumber.trim()}`,
    reference: createReference(), status: 'completed', channel: 'bill',
    isInternal: false, requestId, billerId,
  };

  // Mark the first matching unpaid upcoming payment as paid.
  let markedOne = false;
  const upcomingPayments = state.upcomingPayments.map((payment) => {
    if (!markedOne && !payment.paid && payment.billerId === billerId) {
      markedOne = true;
      return { ...payment, paid: true };
    }
    return payment;
  });

  return {
    ok: true,
    transaction,
    state: {
      ...state,
      accounts: changeBalance(state.accounts, accountId, -amountCents),
      transactions: [transaction, ...state.transactions],
      upcomingPayments,
      notifications: [createNotification('billPaid', { name: biller.name, amountCents }), ...state.notifications],
    },
  };
}

/** Changes card settings: frozen, onlinePayments, internationalPayments, spendingLimitCents. */
export function updateCard(state, cardId, changes) {
  const card = state.cards.find((item) => item.id === cardId);
  if (!card) return fail('errors.generic');

  if (changes.spendingLimitCents !== undefined) {
    const limit = changes.spendingLimitCents;
    if (!Number.isInteger(limit) || limit < MIN_CARD_LIMIT_CENTS || limit > card.maxLimitCents) {
      return fail('errors.limitRange');
    }
  }

  const updatedCard = { ...card, ...changes };
  let notifications = state.notifications;
  if (changes.frozen !== undefined && changes.frozen !== card.frozen) {
    const key = changes.frozen ? 'cardFrozen' : 'cardUnfrozen';
    notifications = [createNotification(key, { last4: card.last4 }, 'security'), ...notifications];
  }
  if (changes.spendingLimitCents !== undefined && changes.spendingLimitCents !== card.spendingLimitCents) {
    notifications = [
      createNotification('limitChanged', { last4: card.last4, amountCents: changes.spendingLimitCents }, 'security'),
      ...notifications,
    ];
  }

  return {
    ok: true,
    state: {
      ...state,
      cards: state.cards.map((item) => (item.id === cardId ? updatedCard : item)),
      notifications,
    },
  };
}

export function addBeneficiary(state, { name, iban, bank }) {
  if (!name || !name.trim()) return fail('errors.beneficiaryRequired');
  const ibanError = validateIban(iban);
  if (ibanError) return fail(ibanError);

  const cleanIban = iban.replace(/\s/g, '').toUpperCase();
  const exists = state.beneficiaries.some((item) => item.iban.replace(/\s/g, '') === cleanIban);
  if (exists) return fail('errors.beneficiaryExists');

  const beneficiary = {
    id: createId('ben'),
    name: name.trim(),
    iban: cleanIban.replace(/(.{4})/g, '$1 ').trim(),
    bank: (bank || '').trim() || 'TEB Bank',
    favorite: false,
  };
  return { ok: true, beneficiary, state: { ...state, beneficiaries: [...state.beneficiaries, beneficiary] } };
}

export function removeBeneficiary(state, beneficiaryId) {
  return {
    ok: true,
    state: { ...state, beneficiaries: state.beneficiaries.filter((item) => item.id !== beneficiaryId) },
  };
}

export function toggleFavoriteBeneficiary(state, beneficiaryId) {
  return {
    ok: true,
    state: {
      ...state,
      beneficiaries: state.beneficiaries.map((item) =>
        item.id === beneficiaryId ? { ...item, favorite: !item.favorite } : item
      ),
    },
  };
}

export function markNotificationRead(state, notificationId) {
  return {
    ok: true,
    state: {
      ...state,
      notifications: state.notifications.map((item) => (item.id === notificationId ? { ...item, read: true } : item)),
    },
  };
}

export function markAllNotificationsRead(state) {
  return {
    ok: true,
    state: { ...state, notifications: state.notifications.map((item) => ({ ...item, read: true })) },
  };
}

export function deleteNotification(state, notificationId) {
  return {
    ok: true,
    state: { ...state, notifications: state.notifications.filter((item) => item.id !== notificationId) },
  };
}

/** Updates the fictional profile. Returns field errors when the data is invalid. */
export function updateProfile(state, profile) {
  const errors = {
    email: validateEmail(profile.email),
    phone: validatePhone(profile.phone),
    address: profile.address.trim() ? '' : 'errors.required',
    city: profile.city.trim() ? '' : 'errors.required',
  };
  const hasErrors = Object.values(errors).some(Boolean);
  if (hasErrors) return { ok: false, errorKey: 'errors.checkFields', errors };

  return {
    ok: true,
    state: {
      ...state,
      user: {
        ...state.user,
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        address: profile.address.trim(),
        city: profile.city.trim(),
      },
      notifications: [createNotification('profileUpdated', {}, 'info'), ...state.notifications],
    },
  };
}

export function updatePreferences(state, changes) {
  return { ok: true, state: { ...state, preferences: { ...state.preferences, ...changes } } };
}
