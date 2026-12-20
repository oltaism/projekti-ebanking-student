// Page 10 – Debit and credit cards with management controls.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import BankCard from '../components/BankCard.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { formatMoney, parseAmountToCents } from '../../shared/utils/money.js';
import { maskCardNumber } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';

export default function CardsPage({ state, bank, t, language, notify }) {
  const [selectedId, setSelectedId] = useState(state.cards[0].id);
  const card = state.cards.find((item) => item.id === selectedId) || state.cards[0];
  const [limitText, setLimitText] = useState(String(card.spendingLimitCents / 100));
  const [limitError, setLimitError] = useState('');
  const [confirmFreeze, setConfirmFreeze] = useState(false);
  const account = state.accounts.find((item) => item.id === card.accountId);

  function selectCard(id) {
    const next = state.cards.find((item) => item.id === id);
    setSelectedId(id);
    setLimitText(String(next.spendingLimitCents / 100));
    setLimitError('');
  }

  function change(changes, messageKey) {
    const result = bank.updateCard(card.id, changes);
    if (result.ok) notify(t(messageKey));
    else notify(t(result.errorKey), 'error');
    return result;
  }

  function saveLimit(event) {
    event.preventDefault();
    const cents = parseAmountToCents(limitText);
    if (Number.isNaN(cents)) {
      setLimitError(t('errors.amountInvalid'));
      return;
    }
    const result = change({ spendingLimitCents: cents }, 'cards.limitSaved');
    setLimitError(result.ok ? '' : t(result.errorKey));
  }

  return (
    <div className="d-page">
      <div className="d-cards-layout">
        <Panel id="d-cards-list" title={t('cards.title')} subtitle={t('cards.intro')}>
          <ul className="d-card-picker" role="listbox" aria-label={t('cards.title')}>
            {state.cards.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={item.id === card.id}
                  className={item.id === card.id ? 'is-selected' : ''}
                  onClick={() => selectCard(item.id)}
                >
                  <BankCard card={item} t={t} compact />
                  <span className="d-card-picker-label">
                    {t(`cards.kinds.${item.kind}`)} •••• {item.last4}
                    <span className={`d-status ${item.frozen ? 'd-status--warning' : 'd-status--success'}`}>{item.frozen ? t('cards.frozen') : t('cards.active')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="d-card-detail">
          <Panel
            id="d-card-settings"
            title={`${t(`cards.kinds.${card.kind}`)} •••• ${card.last4}`}
            actions={
              <button type="button" className={`d-btn ${card.frozen ? 'd-btn--primary' : 'd-btn--danger-soft'}`} onClick={() => setConfirmFreeze(true)}>
                <Icon name={card.frozen ? 'unlock' : 'snowflake'} size={16} />
                {card.frozen ? t('cards.unfreeze') : t('cards.freeze')}
              </button>
            }
          >
            <div className="d-card-detail-grid">
              <BankCard card={card} t={t} />
              <dl className="d-dl">
                <dt>{t('cards.number')}</dt>
                <dd className="mono">{maskCardNumber(card.last4)}</dd>
                <dt>{t('cards.holder')}</dt>
                <dd>{card.holder}</dd>
                <dt>{t('cards.expires')}</dt>
                <dd>{card.expiry}</dd>
                <dt>{t('cards.network')}</dt>
                <dd>{card.network}</dd>
                <dt>{t('cards.linkedAccount')}</dt>
                <dd>{accountName(account, t)}</dd>
                {card.kind === 'credit' && (
                  <>
                    <dt>{t('cards.creditUsed')}</dt>
                    <dd className="amount">{formatMoney(card.usedCreditCents, language)} / {formatMoney(card.creditLimitCents, language)}</dd>
                  </>
                )}
              </dl>
            </div>
          </Panel>

          <div className="d-two-col">
            <Panel id="d-card-security" title={t('cards.security')}>
              <div className="d-toggle-list">
                <label className="d-toggle" htmlFor="d-online">
                  <span>
                    <strong>{t('cards.online')}</strong>
                    <small>{t('cards.onlineText')}</small>
                  </span>
                  <input id="d-online" type="checkbox" role="switch" className="d-switch" checked={card.onlinePayments} disabled={card.frozen}
                    onChange={(event) => change({ onlinePayments: event.target.checked }, event.target.checked ? 'cards.onlineOn' : 'cards.onlineOff')} />
                </label>
                <label className="d-toggle" htmlFor="d-international">
                  <span>
                    <strong>{t('cards.international')}</strong>
                    <small>{t('cards.internationalText')}</small>
                  </span>
                  <input id="d-international" type="checkbox" role="switch" className="d-switch" checked={card.internationalPayments} disabled={card.frozen}
                    onChange={(event) => change({ internationalPayments: event.target.checked }, event.target.checked ? 'cards.internationalOn' : 'cards.internationalOff')} />
                </label>
              </div>
              {card.frozen && <p className="d-muted d-small">{t('cards.frozenHint')}</p>}
            </Panel>

            <Panel id="d-card-limit" title={t('cards.spendingLimit')}>
              <form className="d-form" onSubmit={saveLimit} noValidate>
                <div className={`d-field ${limitError ? 'has-error' : ''}`}>
                  <label htmlFor="d-limit">{t('cards.dailyLimit')} (EUR)</label>
                  <input id="d-limit" type="number" min={10} max={card.maxLimitCents / 100} step={10} value={limitText} disabled={card.frozen} onChange={(event) => { setLimitText(event.target.value); setLimitError(''); }} />
                  <p className={limitError ? 'd-field-error' : 'd-field-hint'} role={limitError ? 'alert' : undefined}>
                    {limitError || t('cards.limitRange', { min: formatMoney(1000, language), max: formatMoney(card.maxLimitCents, language) })}
                  </p>
                </div>
                <input
                  type="range"
                  aria-label={t('cards.dailyLimit')}
                  min={10}
                  max={card.maxLimitCents / 100}
                  step={10}
                  value={Number(limitText) || 10}
                  disabled={card.frozen}
                  onChange={(event) => setLimitText(event.target.value)}
                  className="d-range"
                />
                <p className="d-muted d-small">{t('cards.currentLimit', { amount: formatMoney(card.spendingLimitCents, language) })}</p>
                <button type="submit" className="d-btn d-btn--primary" disabled={card.frozen}>{t('cards.saveLimit')}</button>
              </form>
            </Panel>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmFreeze}
        title={card.frozen ? t('cards.unfreezeTitle') : t('cards.freezeTitle')}
        message={card.frozen ? t('cards.unfreezeText') : t('cards.freezeText')}
        confirmLabel={card.frozen ? t('cards.unfreeze') : t('cards.freeze')}
        cancelLabel={t('common.cancel')}
        danger={!card.frozen}
        onConfirm={() => {
          setConfirmFreeze(false);
          change({ frozen: !card.frozen }, card.frozen ? 'cards.unfrozenMsg' : 'cards.frozenMsg');
        }}
        onCancel={() => setConfirmFreeze(false)}
      />
    </div>
  );
}
