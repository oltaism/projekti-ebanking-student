// Visual representation of a (fictional, masked) bank card.

import Icon from '../../shared/components/Icon.jsx';
import { maskCardNumber } from '../../shared/utils/format.js';

export default function VirtualCard({ card, t, onClick }) {
  const content = (
    <>
      <div className="m-card-top">
        <span className="m-card-bank">TEB</span>
        <span className="m-card-kind">{t(`cards.kinds.${card.kind}`)}</span>
      </div>
      <div className="m-card-chip" aria-hidden="true" />
      <p className="m-card-number mono">{maskCardNumber(card.last4)}</p>
      <div className="m-card-bottom">
        <div>
          <small>{t('cards.holder')}</small>
          <span>{card.holder}</span>
        </div>
        <div>
          <small>{t('cards.expires')}</small>
          <span>{card.expiry}</span>
        </div>
        <span className="m-card-network">{card.network}</span>
      </div>
      {card.frozen && (
        <span className="m-card-frozen">
          <Icon name="snowflake" size={16} /> {t('cards.frozen')}
        </span>
      )}
    </>
  );

  const className = `m-virtual-card m-virtual-card--${card.kind} ${card.frozen ? 'is-frozen' : ''}`;

  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} aria-label={`${t(`cards.kinds.${card.kind}`)} •••• ${card.last4}`}>
        {content}
      </button>
    );
  }
  return <div className={className}>{content}</div>;
}
