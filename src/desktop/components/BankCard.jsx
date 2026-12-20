// Desktop visual of a fictional, masked bank card.

import Icon from '../../shared/components/Icon.jsx';
import { maskCardNumber } from '../../shared/utils/format.js';

export default function BankCard({ card, t, compact = false }) {
  return (
    <div className={`d-bank-card d-bank-card--${card.kind} ${card.frozen ? 'is-frozen' : ''} ${compact ? 'is-compact' : ''}`}>
      <div className="d-bank-card-top">
        <strong>TEB</strong>
        <span>{t(`cards.kinds.${card.kind}`)}</span>
      </div>
      <p className="d-bank-card-number mono">{maskCardNumber(card.last4)}</p>
      <div className="d-bank-card-bottom">
        <span>
          <small>{t('cards.holder')}</small>
          {card.holder}
        </span>
        <span>
          <small>{t('cards.expires')}</small>
          {card.expiry}
        </span>
        <em>{card.network}</em>
      </div>
      {card.frozen && (
        <span className="d-bank-card-frozen">
          <Icon name="snowflake" size={14} /> {t('cards.frozen')}
        </span>
      )}
    </div>
  );
}
