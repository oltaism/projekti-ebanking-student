// Page 4 – Account details (identifiers, figures and the account's transactions).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import StatCard from '../components/StatCard.jsx';
import TransactionsTable from '../components/TransactionsTable.jsx';
import TransactionModal from '../components/TransactionModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { formatDate } from '../../shared/utils/dates.js';
import { groupIban } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';
import { calculateTotals } from '../../shared/services/analytics.js';

export default function AccountDetailsPage({ state, t, language, navigate, notify, params }) {
  const [selectedTx, setSelectedTx] = useState(null);
  const account = state.accounts.find((item) => item.id === params[0]);

  if (!account) {
    return (
      <div className="d-page">
        <Panel>
          <EmptyState icon="alert" title={t('accounts.notFound')}>
            <button type="button" className="d-btn d-btn--primary" onClick={() => navigate('accounts')}>{t('nav.accounts')}</button>
          </EmptyState>
        </Panel>
      </div>
    );
  }

  const accountTx = state.transactions.filter((tx) => tx.accountId === account.id);
  const totals = calculateTotals(accountTx);
  const cards = state.cards.filter((card) => card.accountId === account.id);

  async function copyIban() {
    try {
      await navigator.clipboard.writeText(account.iban.replace(/\s/g, ''));
      notify(t('accounts.ibanCopied'));
    } catch {
      notify(t('accounts.copyFailed'), 'error');
    }
  }

  return (
    <div className="d-page">
      <section className={`d-account-hero d-account-hero--${account.type}`}>
        <div>
          <p>{accountName(account, t)}</p>
          <h2 className="amount">{formatMoney(account.balanceCents, language)}</h2>
          <p className="mono d-account-hero-iban">
            {groupIban(account.iban)}
            <button type="button" onClick={copyIban} aria-label={t('accounts.copyIban')}>
              <Icon name="file" size={16} />
            </button>
          </p>
        </div>
        <div className="d-account-hero-actions">
          <button type="button" className="d-btn d-btn--light" onClick={() => navigate(`transfer-domestic?from=${account.id}`)}>
            <Icon name="transfer" size={18} /> {t('accounts.sendMoney')}
          </button>
          <button type="button" className="d-btn d-btn--light-ghost" onClick={() => navigate(`statements?account=${account.id}`)}>
            <Icon name="file" size={18} /> {t('nav.statements')}
          </button>
        </div>
      </section>

      <div className="d-stats-grid d-stats-grid--3">
        <StatCard label={t('accountDetails.totalIn')} value={formatMoney(totals.incomeCents, language)} icon="arrowDownLeft" tone="success" />
        <StatCard label={t('accountDetails.totalOut')} value={formatMoney(totals.expenseCents, language)} icon="arrowUpRight" tone="danger" />
        <StatCard label={t('accountDetails.txCount')} value={String(accountTx.length)} icon="receipt" tone="info" />
      </div>

      <div className="d-two-col">
        <Panel id="d-acc-info" title={t('accountDetails.information')}>
          <dl className="d-dl">
            <dt>{t('accounts.type')}</dt>
            <dd>{accountName(account, t)}</dd>
            <dt>{t('beneficiaries.iban')}</dt>
            <dd className="mono">{groupIban(account.iban)}</dd>
            <dt>{t('accountDetails.bic')}</dt>
            <dd className="mono">LUMOXKPR</dd>
            <dt>{t('accounts.currency')}</dt>
            <dd>{account.currency}</dd>
            <dt>{t('accounts.interest')}</dt>
            <dd>{account.interestRate}%</dd>
            <dt>{t('accounts.opened')}</dt>
            <dd>{formatDate(account.openedOn, language)}</dd>
            <dt>{t('accountDetails.holder')}</dt>
            <dd>{state.user.firstName} {state.user.lastName}</dd>
          </dl>
        </Panel>
        <Panel id="d-acc-cards" title={t('accountDetails.linkedCards')}>
          {cards.length === 0 ? (
            <p className="d-muted">{t('accountDetails.noCards')}</p>
          ) : (
            <ul className="d-mini-list">
              {cards.map((card) => (
                <li key={card.id}>
                  <span>
                    <Icon name="card" size={16} /> {t(`cards.kinds.${card.kind}`)} •••• {card.last4}
                  </span>
                  <span className={`d-status ${card.frozen ? 'd-status--warning' : 'd-status--success'}`}>
                    {card.frozen ? t('cards.frozen') : t('cards.active')}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="d-btn d-btn--ghost d-btn--block" onClick={() => navigate('cards')}>
            {t('cards.manage')}
          </button>
        </Panel>
      </div>

      <Panel
        id="d-acc-tx"
        title={t('tx.title')}
        actions={<button type="button" className="d-link-btn" onClick={() => navigate(`transactions?account=${account.id}`)}>{t('accountDetails.openFiltered')}</button>}
      >
        {accountTx.length === 0 ? (
          <EmptyState icon="receipt" title={t('tx.emptyTitle')} />
        ) : (
          <TransactionsTable transactions={accountTx.slice(0, 10)} accounts={state.accounts} t={t} language={language} onSelect={setSelectedTx} showAccount={false} caption={t('tx.title')} />
        )}
      </Panel>

      <TransactionModal tx={selectedTx} accounts={state.accounts} t={t} language={language} onClose={() => setSelectedTx(null)} />
    </div>
  );
}
