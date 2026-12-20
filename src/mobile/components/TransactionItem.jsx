// One row in a mobile transaction list.

import Icon from '../../shared/components/Icon.jsx';
import { categoryInfo } from '../../shared/data/categories.js';
import { formatSignedMoney } from '../../shared/utils/money.js';
import { formatTime, formatDate } from '../../shared/utils/dates.js';
import { transactionName } from '../../shared/utils/display.js';

export default function TransactionItem({ tx, t, language, onSelect, showDate = false }) {
  const info = categoryInfo(tx.category);
  const when = showDate ? formatDate(tx.date, language, { day: '2-digit', month: 'short' }) : formatTime(tx.date, language);

  return (
    <li>
      <button type="button" className="m-tx" onClick={() => onSelect(tx)}>
        <span className="m-tx-icon" style={{ '--cat-color': info.color }}>
          <Icon name={info.icon} size={20} />
        </span>
        <span className="m-tx-text">
          <strong>{transactionName(tx, t)}</strong>
          <small>
            {t(`categories.${tx.category}`)} · {when}
          </small>
        </span>
        <span className={`amount ${tx.type}`}>{formatSignedMoney(tx.amountCents, tx.type, language)}</span>
      </button>
    </li>
  );
}
