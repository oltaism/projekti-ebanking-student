// Page 2 – Dashboard (CSS Grid layout of summary cards, spending, quick transfer and upcoming bills).

import Icon from '../../shared/components/Icon.jsx';
import StatCard from '../components/StatCard.jsx';
import Panel from '../components/Panel.jsx';
import DonutChart from '../components/DonutChart.jsx';
import QuickTransfer from '../components/QuickTransfer.jsx';
import { findBiller } from '../../shared/data/billers.js';
import { formatMoney } from '../../shared/utils/money.js';
import { formatDate, lastMonthKeys } from '../../shared/utils/dates.js';
import { totalBalance, currentMonthTotals, spendingByCategory, transactionsInMonth } from '../../shared/services/analytics.js';

export default function DashboardPage({ state, bank, t, language, navigate, notify }) {
  const { accounts, transactions, upcomingPayments, user } = state;

  const current = accounts.find((account) => account.type === 'current');
  const savings = accounts.find((account) => account.type === 'savings');
  const month = currentMonthTotals(transactions);
  const [currentKey] = lastMonthKeys(1);
  const categories = spendingByCategory(transactionsInMonth(transactions, currentKey).length > 0 ? transactionsInMonth(transactions, currentKey) : transactions);
  const upcoming = upcomingPayments.filter((payment) => !payment.paid);
  const money = (cents) => formatMoney(cents, language);
  const shortMoney = (cents) => formatMoney(cents, language, { maximumFractionDigits: 0, minimumFractionDigits: 0 });

  return (
    <div className="d-page">
      <section className="d-welcome-strip">
        <div>
          <h2>{t('dashboard.welcome', { name: user.firstName })}</h2>
          <p>{t('dashboard.summaryText', { date: formatDate(new Date().toISOString(), language, { weekday: 'long', day: 'numeric', month: 'long' }) })}</p>
        </div>
        <div className="d-welcome-actions">
          <button type="button" className="d-btn d-btn--primary" onClick={() => navigate('transfer-domestic')}>
            <Icon name="transfer" size={18} /> {t('nav.domesticTransfer')}
          </button>
          <button type="button" className="d-btn d-btn--ghost" onClick={() => navigate('bills')}>
            <Icon name="bolt" size={18} /> {t('nav.bills')}
          </button>
        </div>
      </section>

      <div className="d-stats-grid">
        <StatCard label={t('dashboard.totalBalance')} value={money(totalBalance(accounts))} icon="wallet" onClick={() => navigate('accounts')} />
        <StatCard label={t('accountTypes.current')} value={money(current.balanceCents)} icon="card" tone="info" onClick={() => navigate(`accounts/${current.id}`)} />
        <StatCard label={t('accountTypes.savings')} value={money(savings.balanceCents)} icon="star" tone="warning" onClick={() => navigate(`accounts/${savings.id}`)} />
        <StatCard label={t('dashboard.monthlyIncome')} value={money(month.incomeCents)} icon="arrowDownLeft" tone="success" />
        <StatCard label={t('dashboard.monthlyExpenses')} value={money(month.expenseCents)} icon="arrowUpRight" tone="danger" />
      </div>

      <div className="d-dashboard-grid">
        <Panel id="d-spending-title" className="d-area-spending" title={t('dashboard.spendingByCategory')} subtitle={t('dashboard.thisMonth')}>
          <DonutChart items={categories} t={t} language={language} centerLabel={t('common.expenses')} centerValue={shortMoney(categories.reduce((sum, item) => sum + item.amountCents, 0))} limit={5} />
        </Panel>

        <Panel id="d-quick-title" className="d-area-quick" title={t('dashboard.quickTransfer')}>
          <QuickTransfer state={state} bank={bank} t={t} language={language} notify={notify} navigate={navigate} />
        </Panel>

        <Panel
          id="d-upcoming-title"
          className="d-area-upcoming"
          title={t('payments.upcoming')}
          actions={<button type="button" className="d-link-btn" onClick={() => navigate('bills')}>{t('nav.bills')}</button>}
        >
          {upcoming.length === 0 ? (
            <p className="d-muted"><Icon name="checkCircle" size={16} /> {t('payments.noUpcoming')}</p>
          ) : (
            <ul className="d-upcoming">
              {upcoming.map((payment) => {
                const biller = findBiller(payment.billerId);
                return (
                  <li key={payment.id}>
                    <span className="d-upcoming-date">
                      <strong>{formatDate(payment.dueDate, language, { day: '2-digit' })}</strong>
                      <small>{formatDate(payment.dueDate, language, { month: 'short' })}</small>
                    </span>
                    <span className="d-upcoming-text">
                      <strong>{biller.name}</strong>
                      <small>{t(`bills.categories.${biller.category}`)}</small>
                    </span>
                    <strong className="amount">{money(payment.amountCents)}</strong>
                    <button type="button" className="d-btn d-btn--soft d-btn--sm" onClick={() => navigate(`bills?biller=${payment.billerId}&amount=${payment.amountCents}`)}>
                      {t('payments.pay')}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
