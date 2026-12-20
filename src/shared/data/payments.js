// Upcoming (scheduled) bill payments shown on the dashboards.

import { daysFromNowISO } from '../utils/dates.js';

export function createInitialUpcomingPayments() {
  return [
    { id: 'up-1', billerId: 'biller-energy', amountCents: 5840, dueDate: daysFromNowISO(3), paid: false },
    { id: 'up-2', billerId: 'biller-net', amountCents: 2500, dueDate: daysFromNowISO(6), paid: false },
    { id: 'up-3', billerId: 'biller-water', amountCents: 1720, dueDate: daysFromNowISO(11), paid: false },
    { id: 'up-4', billerId: 'biller-mobi', amountCents: 1500, dueDate: daysFromNowISO(18), paid: false },
  ];
}
