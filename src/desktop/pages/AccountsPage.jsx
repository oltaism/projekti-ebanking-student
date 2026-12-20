// Page 3 – Account overview.

import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { formatDate } from '../../shared/utils/dates.js';
import { maskIdentifier } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';
import { totalBalance, calculateTotals } from '../../shared/services/analytics.js';

const accountIcons = { current: 'wallet', savings: 'star', payment: 'card' };

export default function AccountsPage({ state, t, language, navigate }) {
  const { accounts, transactions } = state;
  const total = totalBalance(accounts);

  return (
    <div className="d-page">
      <div className="d-account-cards">
        {accounts.map((account) => {
          const share = total === 0 ? 0 : Math.round((account.balanceCents / total) * 100);
          return (
            <article key={account.id} className={`d-account-card d-account-card--${account.type}`}>
              <header>
                <span className="d-account-icon"><Icon name={accountIcons[account.type]} size={20} /></span>
                <div>
                  <h2>{accountName(account, t)}</h2>
                  <p className="mono">{maskIdentifier(account.iban)}</p>
                </div>
              </header>
              <p className="d-account-balance amount">{formatMoney(account.balanceCents, language)}</p>
              <div className="d-share">
                <span className="d-share-bar"><span style={{ width: `${share}%` }} /></span>
                <small>{t('accounts.shareOfTotal', { percent: share })}</small>
              </div>
              <button type="button" className="d-btn d-btn--ghost d-btn--block" onClick={() => navigate(`accounts/${account.id}`)}>
                {t('accounts.viewDetails')} <Icon name="chevronRight" size={16} />
              </button>
            </article>
          );
        })}
      </div>

      <Panel id="d-accounts-table" title={t('accounts.summaryTable')} subtitle={t('accounts.summaryText')}>
        <div className="d-table-wrap">
          <table className="d-table">
            <caption className="visually-hidden">{t('accounts.summaryTable')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('accounts.type')}</th>
                <th scope="col">{t('beneficiaries.iban')}</th>
                <th scope="col">{t('accounts.currency')}</th>
                <th scope="col">{t('accounts.opened')}</th>
                <th scope="col" className="is-num">{t('accounts.interest')}</th>
                <th scope="col" className="is-num">{t('common.income')}</th>
                <th scope="col" className="is-num">{t('common.expenses')}</th>
                <th scope="col" className="is-num">{t('accounts.available')}</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => {
                const totals = calculateTotals(transactions.filter((tx) => tx.accountId === account.id));
                return (
                  <tr key={account.id}>
                    <th scope="row">
                      <a href={`#/accounts/${account.id}`}>{accountName(account, t)}</a>
                    </th>
                    <td className="mono">{maskIdentifier(account.iban)}</td>
                    <td>{account.currency}</td>
                    <td>{formatDate(account.openedOn, language)}</td>
                    <td className="is-num">{account.interestRate}%</td>
                    <td className="is-num amount income">{formatMoney(totals.incomeCents, language)}</td>
                    <td className="is-num amount">{formatMoney(totals.expenseCents, language)}</td>
                    <td className="is-num amount"><strong>{formatMoney(account.balanceCents, language)}</strong></td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={7}>{t('dashboard.totalBalance')}</th>
                <td className="is-num amount"><strong>{formatMoney(total, language)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </div>
  );
}
