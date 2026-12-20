// Payments hub (bottom navigation "Payments" tab).

import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { findBiller } from '../../shared/data/billers.js';
import { formatMoney } from '../../shared/utils/money.js';
import { formatDate } from '../../shared/utils/dates.js';

const options = [
  { icon: 'transfer', titleKey: 'payments.toSomeone', textKey: 'payments.toSomeoneText', to: 'transfer' },
  { icon: 'repeat', titleKey: 'payments.ownAccounts', textKey: 'payments.ownAccountsText', to: 'transfer?type=internal' },
  { icon: 'receipt', titleKey: 'payments.payBills', textKey: 'payments.payBillsText', to: 'bills' },
  { icon: 'users', titleKey: 'payments.beneficiaries', textKey: 'payments.beneficiariesText', to: 'beneficiaries' },
];

export default function PaymentsScreen({ state, t, language, navigate }) {
  const upcoming = state.upcomingPayments.filter((payment) => !payment.paid);

  return (
    <div className="m-screen">
      <ScreenHeader title={t('payments.title')} />

      <ul className="m-option-list">
        {options.map((option) => (
          <li key={option.to}>
            <button type="button" className="m-option" onClick={() => navigate(option.to)}>
              <span className="m-option-icon">
                <Icon name={option.icon} size={22} />
              </span>
              <span className="m-option-text">
                <strong>{t(option.titleKey)}</strong>
                <small>{t(option.textKey)}</small>
              </span>
              <Icon name="chevronRight" size={18} />
            </button>
          </li>
        ))}
      </ul>

      <section className="m-section">
        <div className="m-section-head">
          <h2>{t('payments.upcoming')}</h2>
        </div>
        {upcoming.length === 0 ? (
          <p className="m-muted-box">
            <Icon name="checkCircle" size={18} /> {t('payments.noUpcoming')}
          </p>
        ) : (
          <ul className="m-upcoming m-panel">
            {upcoming.map((payment) => {
              const biller = findBiller(payment.billerId);
              return (
                <li key={payment.id}>
                  <span className="m-upcoming-date">
                    <strong>{formatDate(payment.dueDate, language, { day: '2-digit' })}</strong>
                    <small>{formatDate(payment.dueDate, language, { month: 'short' })}</small>
                  </span>
                  <span className="m-upcoming-text">
                    <strong>{biller.name}</strong>
                    <small>{t(`bills.categories.${biller.category}`)}</small>
                  </span>
                  <span className="m-upcoming-pay">
                    <strong className="amount">{formatMoney(payment.amountCents, language)}</strong>
                    <button
                      type="button"
                      className="m-btn m-btn--soft m-btn--xs"
                      onClick={() => navigate(`bills?biller=${payment.billerId}&amount=${payment.amountCents}`)}
                    >
                      {t('payments.pay')}
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
