// Fictional bank accounts. Balances are integer cents (EUR).
// The account identifiers are invented and do not belong to any real bank.

export const initialAccounts = [
  {
    id: 'acc-current',
    type: 'current',
    nameKey: 'accountTypes.current',
    iban: 'XK05 1212 0012 3456 4821',
    balanceCents: 584250,
    currency: 'EUR',
    openedOn: '2019-04-15',
    interestRate: 0,
  },
  {
    id: 'acc-savings',
    type: 'savings',
    nameKey: 'accountTypes.savings',
    iban: 'XK05 1212 0098 7654 1093',
    balanceCents: 1250000,
    currency: 'EUR',
    openedOn: '2020-09-01',
    interestRate: 2.1,
  },
  {
    id: 'acc-payment',
    type: 'payment',
    nameKey: 'accountTypes.payment',
    iban: 'XK05 1212 0055 2210 7716',
    balanceCents: 64575,
    currency: 'EUR',
    openedOn: '2023-02-20',
    interestRate: 0,
  },
];
