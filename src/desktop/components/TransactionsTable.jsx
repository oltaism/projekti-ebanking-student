// Accessible HTML table of transactions.

import Icon from '../../shared/components/Icon.jsx';
import { categoryInfo } from '../../shared/data/categories.js';
import { formatSignedMoney } from '../../shared/utils/money.js';
import { formatDate, formatTime } from '../../shared/utils/dates.js';
import { transactionName, accountName } from '../../shared/utils/display.js';

export default function TransactionsTable({ transactions, accounts, t, language, onSelect, caption, showAccount = true, sortBy, onSort }) {
  // Clickable column headers for sorting (only when onSort is given).
  function sortHeader(column, label) {
    if (!onSort) return label;
    const isActive = sortBy.startsWith(column);
    const isDesc = sortBy.endsWith('desc');
    const next = isActive && isDesc ? `${column}-asc` : `${column}-desc`;
    return (
      <button type="button" className={`d-sort-btn ${isActive ? 'is-active' : ''}`} onClick={() => onSort(next)}>
        {label}
        <Icon name={isActive && !isDesc ? 'arrowUp' : 'arrowDown'} size={14} />
      </button>
    );
  }

  const ariaSort = (column) => (sortBy && sortBy.startsWith(column) ? (sortBy.endsWith('desc') ? 'descending' : 'ascending') : undefined);

  return (
    <div className="d-table-wrap">
      <table className="d-table">
        {caption && <caption className="visually-hidden">{caption}</caption>}
        <thead>
          <tr>
            <th scope="col" aria-sort={ariaSort('date')}>{sortHeader('date', t('tx.date'))}</th>
            <th scope="col">{t('tx.transaction')}</th>
            <th scope="col">{t('tx.category')}</th>
            {showAccount && <th scope="col">{t('tx.account')}</th>}
            <th scope="col">{t('tx.status')}</th>
            <th scope="col" className="is-num" aria-sort={ariaSort('amount')}>{sortHeader('amount', t('tx.amount'))}</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const info = categoryInfo(tx.category);
            const account = accounts.find((item) => item.id === tx.accountId);
            return (
              <tr key={tx.id}>
                <td className="d-nowrap">
                  {formatDate(tx.date, language)}
                  <small className="d-cell-sub">{formatTime(tx.date, language)}</small>
                </td>
                <td>
                  <button type="button" className="d-tx-name" onClick={() => onSelect(tx)}>
                    <span className="d-tx-icon" style={{ '--cat-color': info.color }}>
                      <Icon name={info.icon} size={16} />
                    </span>
                    <span>
                      {transactionName(tx, t)}
                      {tx.description && <small className="d-cell-sub">{tx.description}</small>}
                    </span>
                  </button>
                </td>
                <td>{t(`categories.${tx.category}`)}</td>
                {showAccount && <td>{accountName(account, t)}</td>}
                <td>
                  <span className="d-status d-status--success">{t(`tx.statuses.${tx.status}`)}</span>
                </td>
                <td className={`is-num amount ${tx.type}`}>{formatSignedMoney(tx.amountCents, tx.type, language)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
