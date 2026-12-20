// Screen 10 – Card management (freeze, online/international payments, spending limit).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import VirtualCard from '../components/VirtualCard.jsx';
import Switch from '../components/Switch.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { maskCardNumber } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';

export default function CardManageScreen({ state, bank, t, language, goBack, notify, params }) {
  const card = state.cards.find((item) => item.id === params[0]);
  const [limit, setLimit] = useState(card ? card.spendingLimitCents : 0);
  const [confirmFreeze, setConfirmFreeze] = useState(false);

  if (!card) {
    return (
      <div className="m-screen">
        <ScreenHeader title={t('cards.title')} onBack={() => goBack('cards')} backLabel={t('common.back')} />
        <EmptyState icon="card" title={t('cards.notFound')} />
      </div>
    );
  }

  const account = state.accounts.find((item) => item.id === card.accountId);

  function change(changes, messageKey) {
    const result = bank.updateCard(card.id, changes);
    if (result.ok) notify(t(messageKey));
    else notify(t(result.errorKey), 'error');
  }

  function toggleFreeze() {
    setConfirmFreeze(false);
    change({ frozen: !card.frozen }, card.frozen ? 'cards.unfrozenMsg' : 'cards.frozenMsg');
  }

  return (
    <div className="m-screen">
      <ScreenHeader title={t(`cards.kinds.${card.kind}`)} onBack={() => goBack('cards')} backLabel={t('common.back')} />

      <VirtualCard card={card} t={t} />

      <button
        type="button"
        className={`m-btn m-btn--block ${card.frozen ? 'm-btn--primary' : 'm-btn--soft'} m-freeze-btn`}
        onClick={() => setConfirmFreeze(true)}
      >
        <Icon name={card.frozen ? 'unlock' : 'snowflake'} size={18} />
        {card.frozen ? t('cards.unfreeze') : t('cards.freeze')}
      </button>

      <section className="m-section m-panel" aria-labelledby="m-card-security">
        <h2 id="m-card-security" className="m-panel-title">{t('cards.security')}</h2>
        <Switch
          id="m-online"
          icon={<span className="m-switch-icon"><Icon name="globe" size={18} /></span>}
          label={t('cards.online')}
          description={t('cards.onlineText')}
          checked={card.onlinePayments}
          disabled={card.frozen}
          onChange={(value) => change({ onlinePayments: value }, value ? 'cards.onlineOn' : 'cards.onlineOff')}
        />
        <Switch
          id="m-international"
          icon={<span className="m-switch-icon"><Icon name="transfer" size={18} /></span>}
          label={t('cards.international')}
          description={t('cards.internationalText')}
          checked={card.internationalPayments}
          disabled={card.frozen}
          onChange={(value) => change({ internationalPayments: value }, value ? 'cards.internationalOn' : 'cards.internationalOff')}
        />
        {card.frozen && <p className="m-field-hint">{t('cards.frozenHint')}</p>}
      </section>

      <section className="m-section m-panel" aria-labelledby="m-card-limit">
        <h2 id="m-card-limit" className="m-panel-title">{t('cards.spendingLimit')}</h2>
        <form
          className="m-limit"
          onSubmit={(event) => {
            event.preventDefault();
            change({ spendingLimitCents: limit }, 'cards.limitSaved');
          }}
        >
          <label htmlFor="m-limit-range">
            {t('cards.dailyLimit')}: <output htmlFor="m-limit-range" className="amount">{formatMoney(limit, language)}</output>
          </label>
          <input
            id="m-limit-range"
            type="range"
            min={1000}
            max={card.maxLimitCents}
            step={1000}
            value={limit}
            disabled={card.frozen}
            onChange={(event) => setLimit(Number(event.target.value))}
          />
          <div className="m-limit-scale">
            <span>{formatMoney(1000, language, { minimumFractionDigits: 0 })}</span>
            <span>{formatMoney(card.maxLimitCents, language, { minimumFractionDigits: 0 })}</span>
          </div>
          <button type="submit" className="m-btn m-btn--primary m-btn--block" disabled={card.frozen || limit === card.spendingLimitCents}>
            {t('cards.saveLimit')}
          </button>
        </form>
      </section>

      <dl className="m-detail-list m-panel">
        <div><dt>{t('cards.number')}</dt><dd className="mono">{maskCardNumber(card.last4)}</dd></div>
        <div><dt>{t('cards.holder')}</dt><dd>{card.holder}</dd></div>
        <div><dt>{t('cards.expires')}</dt><dd>{card.expiry}</dd></div>
        <div><dt>{t('cards.network')}</dt><dd>{card.network}</dd></div>
        <div><dt>{t('cards.linkedAccount')}</dt><dd>{accountName(account, t)}</dd></div>
        <div><dt>{t('cards.status')}</dt><dd>{card.frozen ? t('cards.frozen') : t('cards.active')}</dd></div>
      </dl>

      <ConfirmDialog
        open={confirmFreeze}
        title={card.frozen ? t('cards.unfreezeTitle') : t('cards.freezeTitle')}
        message={card.frozen ? t('cards.unfreezeText') : t('cards.freezeText')}
        confirmLabel={card.frozen ? t('cards.unfreeze') : t('cards.freeze')}
        cancelLabel={t('common.cancel')}
        danger={!card.frozen}
        onConfirm={toggleFreeze}
        onCancel={() => setConfirmFreeze(false)}
      />
    </div>
  );
}
