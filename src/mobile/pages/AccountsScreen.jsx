// Screen 4 – Bank accounts (list) and a single account's details.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import TransactionItem from '../components/TransactionItem.jsx';
import TransactionDetails from '../components/TransactionDetails.jsx';
import BottomSheet from '../components/BottomSheet.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { formatDate } from '../../shared/utils/dates.js';
import { maskIdentifier, groupIban } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';
import { totalBalance } from '../../shared/services/analytics.js';

const accountIcons = { current: 'wallet', savings: 'star', payment: 'card' };

export default function AccountsScreen({ state, t, language, navigate, goBack, notify, params }) {
  const [selectedTx, setSelectedTx] = useState(null);
  const [showIban, setShowIban] = useState(false);
  const { accounts, transactions } = state;
  const accountId = params[0];
  const account = accounts.find((item) => item.id === accountId);

  // ---------- Account details view ----------
  if (accountId) {
    if (!account) {
      return (
        <div className="m-screen">
          <ScreenHeader title={t('accounts.title')} onBack={() => navigate('accounts')} backLabel={t('common.back')} />
          <EmptyState icon="alert" title={t('accounts.notFound')} />
        </div>
      );
    }

    const accountTx = transactions.filter((tx) => tx.accountId === account.id).slice(0, 8);

    async function copyIban() {
      try {
        await navigator.clipboard.writeText(account.iban.replace(/\s/g, ''));
        notify(t('accounts.ibanCopied'));
      } catch {
        notify(t('accounts.copyFailed'), 'error');
      }
    }

    return (
      <div className="m-screen">
        <ScreenHeader title={accountName(account, t)} onBack={() => goBack('accounts')} backLabel={t('common.back')} />

        <section className={`m-account-hero m-account-hero--${account.type}`}>
          <small>{t('accounts.available')}</small>
          <p className="amount">{formatMoney(account.balanceCents, language)}</p>
          <div className="m-account-iban">
            <span className="mono">{showIban ? groupIban(account.iban) : maskIdentifier(account.iban)}</span>
            <button type="button" onClick={() => setShowIban(!showIban)} aria-label={showIban ? t('accounts.hideIban') : t('accounts.showIban')}>
              <Icon name={showIban ? 'eyeOff' : 'eye'} size={18} />
            </button>
            <button type="button" onClick={copyIban} aria-label={t('accounts.copyIban')}>
              <Icon name="file" size={18} />
            </button>
          </div>
        </section>

        <div className="m-action-row">
          <button type="button" className="m-btn m-btn--primary" onClick={() => navigate(`transfer?from=${account.id}`)}>
            <Icon name="transfer" size={18} /> {t('accounts.sendMoney')}
          </button>
          <button type="button" className="m-btn m-btn--soft" onClick={() => navigate(`transactions?account=${account.id}`)}>
            <Icon name="receipt" size={18} /> {t('accounts.history')}
          </button>
        </div>

        <dl className="m-detail-list m-panel">
          <div>
            <dt>{t('accounts.type')}</dt>
            <dd>{accountName(account, t)}</dd>
          </div>
          <div>
            <dt>{t('accounts.currency')}</dt>
            <dd>{account.currency}</dd>
          </div>
          <div>
            <dt>{t('accounts.interest')}</dt>
            <dd>{account.interestRate}%</dd>
          </div>
          <div>
            <dt>{t('accounts.opened')}</dt>
            <dd>{formatDate(account.openedOn, language)}</dd>
          </div>
        </dl>

        <section className="m-section">
          <div className="m-section-head">
            <h2>{t('home.recentTransactions')}</h2>
          </div>
          {accountTx.length === 0 ? (
            <EmptyState icon="receipt" title={t('tx.emptyTitle')} />
          ) : (
            <ul className="m-tx-list m-panel">
              {accountTx.map((tx) => (
                <TransactionItem key={tx.id} tx={tx} t={t} language={language} onSelect={setSelectedTx} showDate />
              ))}
            </ul>
          )}
        </section>

        <BottomSheet open={Boolean(selectedTx)} title={t('tx.details')} onClose={() => setSelectedTx(null)} closeLabel={t('common.close')}>
          {selectedTx && <TransactionDetails tx={selectedTx} accounts={accounts} t={t} language={language} />}
        </BottomSheet>
      </div>
    );
  }

  // ---------- Accounts list view ----------
  return (
    <div className="m-screen">
      <ScreenHeader title={t('accounts.title')} />

      <section className="m-total-strip">
        <small>{t('home.totalBalance')}</small>
        <strong className="amount">{formatMoney(totalBalance(accounts), language)}</strong>
      </section>

      <ul className="m-account-list">
        {accounts.map((item) => (
          <li key={item.id}>
            <button type="button" className="m-account-row" onClick={() => navigate(`accounts/${item.id}`)}>
              <span className={`m-account-icon m-account-icon--${item.type}`}>
                <Icon name={accountIcons[item.type]} size={22} />
              </span>
              <span className="m-account-text">
                <strong>{accountName(item, t)}</strong>
                <small className="mono">{maskIdentifier(item.iban)}</small>
              </span>
              <span className="m-account-amount">
                <strong className="amount">{formatMoney(item.balanceCents, language)}</strong>
                <small>{item.currency}</small>
              </span>
              <Icon name="chevronRight" size={18} />
            </button>
          </li>
        ))}
      </ul>

      <button type="button" className="m-list-link" onClick={() => navigate('transactions')}>
        <Icon name="receipt" size={20} />
        <span>{t('tx.title')}</span>
        <Icon name="chevronRight" size={18} />
      </button>
    </div>
  );
}
