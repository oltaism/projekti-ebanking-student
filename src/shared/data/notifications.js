// Initial notifications. Texts are translation keys + parameters so that
// they appear in the selected language (Albanian or English).

import { daysAgoISO } from '../utils/dates.js';

export function createInitialNotifications() {
  return [
    { id: 'n-1', type: 'transaction', key: 'incomingTransfer', params: { name: 'Elira Gashi', amountCents: 3500 }, date: daysAgoISO(2, 18, 5), read: false },
    { id: 'n-2', type: 'security', key: 'newLogin', params: { device: 'Chrome, Windows' }, date: daysAgoISO(3, 9, 12), read: false },
    { id: 'n-3', type: 'info', key: 'billDue', params: { name: 'Energia Demo Sh.A.', days: 3 }, date: daysAgoISO(4, 8, 0), read: false },
    { id: 'n-4', type: 'transaction', key: 'salaryReceived', params: { amountCents: 145000 }, date: daysAgoISO(8, 9, 1), read: true },
    { id: 'n-5', type: 'info', key: 'statementReady', params: {}, date: daysAgoISO(10, 7, 30), read: true },
  ];
}
