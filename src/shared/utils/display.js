// Helpers that turn stored records into visible, translated text.

import { formatMoney } from './money.js';

/** Visible name of a transaction (some names are translation keys). */
export function transactionName(tx, t) {
  return tx.nameKey ? t(tx.nameKey) : tx.name;
}

/** Visible name of an account, e.g. "Current account". */
export function accountName(account, t) {
  return account ? t(account.nameKey) : '—';
}

/** Title and body of a notification in the selected language. */
export function notificationText(notification, t, language) {
  const params = { ...notification.params };
  if (params.amountCents !== undefined) params.amount = formatMoney(params.amountCents, language);
  let key = notification.key;
  if (key === 'transferSent' && params.internal) key = 'transferInternal';
  return {
    title: t(`notifications.items.${key}.title`, params),
    body: t(`notifications.items.${key}.body`, params),
  };
}
