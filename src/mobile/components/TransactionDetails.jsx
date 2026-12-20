// Content of the "transaction details" bottom sheet.

import Icon from '../../shared/components/Icon.jsx';
import { categoryInfo } from '../../shared/data/categories.js';
import { formatSignedMoney } from '../../shared/utils/money.js';
import { formatDateTime } from '../../shared/utils/dates.js';
import { transactionName, accountName } from '../../shared/utils/display.js';
import { maskIdentifier } from '../../shared/utils/format.js';

export default function TransactionDetails({ tx, accounts, t, language }) {
  const account = accounts.find((item) => item.id === tx.accountId);
  const info = categoryInfo(tx.category);

  const rows = [
    [t('tx.date'), formatDateTime(tx.date, language)],
    [t('tx.account'), `${accountName(account, t)} ${account ? maskIdentifier(account.iban) : ''}`],
    [t('tx.category'), t(`categories.${tx.category}`)],
    [t('tx.description'), tx.description || '—'],
    [t('tx.reference'), tx.reference],
    [t('tx.status'), t(`tx.statuses.${tx.status}`)],
  ];
  if (tx.counterpartyIban) rows.splice(3, 0, [t('tx.counterparty'), maskIdentifier(tx.counterpartyIban)]);

  return (
    <div className="m-tx-details">
      <div className="m-tx-details-head">
        <span className="m-tx-icon m-tx-icon--lg" style={{ '--cat-color': info.color }}>
          <Icon name={info.icon} size={26} />
        </span>
        <p>{transactionName(tx, t)}</p>
        <strong className={`amount ${tx.type}`}>{formatSignedMoney(tx.amountCents, tx.type, language)}</strong>
      </div>
      <dl className="m-detail-list">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
