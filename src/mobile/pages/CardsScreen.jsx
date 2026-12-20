// Screen 9 – Bank cards overview.

import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import VirtualCard from '../components/VirtualCard.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { accountName } from '../../shared/utils/display.js';

export default function CardsScreen({ state, t, language, navigate }) {
  return (
    <div className="m-screen">
      <ScreenHeader title={t('cards.title')} />
      <p className="m-screen-intro">{t('cards.intro')}</p>

      <ul className="m-card-list">
        {state.cards.map((card) => {
          const account = state.accounts.find((item) => item.id === card.accountId);
          const isCredit = card.kind === 'credit';
          const usedPercent = isCredit ? Math.round((card.usedCreditCents / card.creditLimitCents) * 100) : 0;
          return (
            <li key={card.id} className="m-card-item">
              <VirtualCard card={card} t={t} onClick={() => navigate(`card/${card.id}`)} />
              <div className="m-card-meta">
                <span>
                  <small>{t('cards.linkedAccount')}</small>
                  <strong>{accountName(account, t)}</strong>
                </span>
                {isCredit ? (
                  <span>
                    <small>{t('cards.creditUsed')}</small>
                    <strong className="amount">
                      {formatMoney(card.usedCreditCents, language)} / {formatMoney(card.creditLimitCents, language)}
                    </strong>
                    <span className="m-progress" role="progressbar" aria-valuenow={usedPercent} aria-valuemin={0} aria-valuemax={100} aria-label={t('cards.creditUsed')}>
                      <span style={{ width: `${usedPercent}%` }} />
                    </span>
                  </span>
                ) : (
                  <span>
                    <small>{t('cards.dailyLimit')}</small>
                    <strong className="amount">{formatMoney(card.spendingLimitCents, language)}</strong>
                  </span>
                )}
              </div>
              <button type="button" className="m-btn m-btn--soft m-btn--block" onClick={() => navigate(`card/${card.id}`)}>
                <Icon name="settings" size={18} /> {t('cards.manage')}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
