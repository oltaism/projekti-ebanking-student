// Screen 3 – Home dashboard.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import VirtualCard from '../components/VirtualCard.jsx';
import TransactionItem from '../components/TransactionItem.jsx';
import TransactionDetails from '../components/TransactionDetails.jsx';
import BottomSheet from '../components/BottomSheet.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { maskIdentifier, initials } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';
import { totalBalance, currentMonthTotals } from '../../shared/services/analytics.js';

function greetingKey() {
  const hour = new Date().getHours();
  if (hour < 12) return 'home.goodMorning';
  if (hour < 18) return 'home.goodAfternoon';
  return 'home.goodEvening';
}

const quickActions = [
  { icon: 'transfer', labelKey: 'home.qaTransfer', to: 'transfer' },
  { icon: 'repeat', labelKey: 'home.qaOwn', to: 'transfer?type=internal' },
  { icon: 'receipt', labelKey: 'home.qaBills', to: 'bills' },
  { icon: 'users', labelKey: 'home.qaBeneficiaries', to: 'beneficiaries' },
];

export default function HomeScreen({ state, bank, t, language, navigate }) {
  const [selectedTx, setSelectedTx] = useState(null);
  const { user, accounts, cards, transactions, notifications, preferences } = state;

  const hidden = preferences.hideBalance;
  const unreadCount = notifications.filter((item) => !item.read).length;
  const month = currentMonthTotals(transactions);
  const debitCard = cards.find((card) => card.kind === 'debit') || cards[0];
  const recent = transactions.slice(0, 5);

  // Width of the income/expense bars relative to the larger value.
  const maxValue = Math.max(month.incomeCents, month.expenseCents, 1);
  const show = (cents) => (hidden ? '••••' : formatMoney(cents, language));

  return (
    <div className="m-screen m-home">
      <header className="m-home-header">
        <button type="button" className="m-avatar" onClick={() => navigate('profile')} aria-label={t('nav.profile')}>
          {initials(`${user.firstName} ${user.lastName}`)}
        </button>
        <div className="m-home-greeting">
          <small>{t(greetingKey())},</small>
          <h1>{user.firstName}</h1>
        </div>
        <button
          type="button"
          className="m-icon-btn m-bell"
          onClick={() => navigate('notifications')}
          aria-label={t('home.notificationsLabel', { count: unreadCount })}
        >
          <Icon name="bell" size={22} />
          {unreadCount > 0 && <span className="m-badge">{unreadCount}</span>}
        </button>
      </header>

      <section className="m-balance-card" aria-labelledby="m-balance-title">
        <div className="m-balance-row">
          <h2 id="m-balance-title">{t('home.totalBalance')}</h2>
          <button
            type="button"
            className="m-balance-eye"
            onClick={() => bank.setPreferences({ hideBalance: !hidden })}
            aria-label={hidden ? t('home.showBalance') : t('home.hideBalance')}
            aria-pressed={hidden}
          >
            <Icon name={hidden ? 'eyeOff' : 'eye'} size={20} />
          </button>
        </div>
        <p className="m-balance-amount amount">{show(totalBalance(accounts))}</p>
        <p className="m-balance-sub">{t('home.acrossAccounts', { count: accounts.length })}</p>
      </section>

      <nav className="m-quick-actions" aria-label={t('home.quickActions')}>
        {quickActions.map((action) => (
          <button key={action.to} type="button" onClick={() => navigate(action.to)}>
            <span>
              <Icon name={action.icon} size={22} />
            </span>
            {t(action.labelKey)}
          </button>
        ))}
      </nav>

      <section className="m-section" aria-labelledby="m-accounts-title">
        <div className="m-section-head">
          <h2 id="m-accounts-title">{t('home.myAccounts')}</h2>
          <button type="button" className="m-link" onClick={() => navigate('accounts')}>
            {t('common.seeAll')}
          </button>
        </div>
        <ul className="m-account-scroller">
          {accounts.map((account) => (
            <li key={account.id}>
              <button type="button" className={`m-account-chip m-account-chip--${account.type}`} onClick={() => navigate(`accounts/${account.id}`)}>
                <small>{accountName(account, t)}</small>
                <strong className="amount">{show(account.balanceCents)}</strong>
                <span className="mono">{maskIdentifier(account.iban)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {debitCard && (
        <section className="m-section" aria-labelledby="m-card-title">
          <div className="m-section-head">
            <h2 id="m-card-title">{t('home.myCard')}</h2>
            <button type="button" className="m-link" onClick={() => navigate('cards')}>
              {t('common.seeAll')}
            </button>
          </div>
          <VirtualCard card={debitCard} t={t} onClick={() => navigate(`card/${debitCard.id}`)} />
        </section>
      )}

      <section className="m-section m-panel" aria-labelledby="m-month-title">
        <div className="m-section-head">
          <h2 id="m-month-title">{t('home.thisMonth')}</h2>
          <span className={`m-chip ${month.savingsCents >= 0 ? 'm-chip--success' : 'm-chip--danger'}`}>
            {t('home.saved')} {show(month.savingsCents)}
          </span>
        </div>
        <div className="m-io">
          <div>
            <p>
              <Icon name="arrowDownLeft" size={16} /> {t('common.income')}
            </p>
            <strong className="amount">{show(month.incomeCents)}</strong>
            <span className="m-io-bar m-io-bar--income" style={{ width: `${(month.incomeCents / maxValue) * 100}%` }} />
          </div>
          <div>
            <p>
              <Icon name="arrowUpRight" size={16} /> {t('common.expenses')}
            </p>
            <strong className="amount">{show(month.expenseCents)}</strong>
            <span className="m-io-bar m-io-bar--expense" style={{ width: `${(month.expenseCents / maxValue) * 100}%` }} />
          </div>
        </div>
      </section>

      <section className="m-section" aria-labelledby="m-recent-title">
        <div className="m-section-head">
          <h2 id="m-recent-title">{t('home.recentTransactions')}</h2>
          <button type="button" className="m-link" onClick={() => navigate('transactions')}>
            {t('common.seeAll')}
          </button>
        </div>
        <ul className="m-tx-list m-panel">
          {recent.map((tx) => (
            <TransactionItem key={tx.id} tx={tx} t={t} language={language} onSelect={setSelectedTx} showDate />
          ))}
        </ul>
      </section>

      <BottomSheet open={Boolean(selectedTx)} title={t('tx.details')} onClose={() => setSelectedTx(null)} closeLabel={t('common.close')}>
        {selectedTx && <TransactionDetails tx={selectedTx} accounts={accounts} t={t} language={language} />}
      </BottomSheet>
    </div>
  );
}
