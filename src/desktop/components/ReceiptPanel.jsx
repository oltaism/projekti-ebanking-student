// Success receipt shown after a confirmed transfer or bill payment.

import Icon from '../../shared/components/Icon.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { formatDateTime } from '../../shared/utils/dates.js';
import { maskIdentifier, groupIban } from '../../shared/utils/format.js';
import { accountName, transactionName } from '../../shared/utils/display.js';

export default function ReceiptPanel({ tx, state, t, language, onNew, newLabel, onDone }) {
  const account = state.accounts.find((item) => item.id === tx.accountId);
  const counterpart = state.accounts.find((item) => item.id === tx.counterpartyAccountId);
  const recipient = tx.isInternal ? accountName(counterpart, t) : transactionName(tx, t);

  return (
    <section className="d-receipt d-panel" aria-labelledby="d-receipt-title">
      <div className="d-receipt-head">
        <span className="d-receipt-check" aria-hidden="true">
          <Icon name="check" size={30} strokeWidth={2.6} />
        </span>
        <div>
          <h2 id="d-receipt-title">{tx.channel === 'bill' ? t('receipt.billTitle') : t('receipt.title')}</h2>
          <p>{t('receipt.sentTo', { name: recipient })}</p>
        </div>
        <strong className="d-receipt-amount amount">{formatMoney(tx.amountCents, language)}</strong>
      </div>

      <dl className="d-dl d-dl--two">
        <dt>{t('transfer.from')}</dt>
        <dd>{accountName(account, t)} <span className="mono">{maskIdentifier(account?.iban || '')}</span></dd>
        <dt>{t('transfer.to')}</dt>
        <dd>{recipient}</dd>
        {tx.counterpartyIban && (
          <>
            <dt>{t('beneficiaries.iban')}</dt>
            <dd className="mono">{groupIban(tx.counterpartyIban)}</dd>
          </>
        )}
        <dt>{t('tx.description')}</dt>
        <dd>{tx.description || '—'}</dd>
        <dt>{t('tx.date')}</dt>
        <dd>{formatDateTime(tx.date, language)}</dd>
        <dt>{t('tx.reference')}</dt>
        <dd className="mono">{tx.reference}</dd>
        <dt>{t('transfer.balanceAfter')}</dt>
        <dd className="amount">{formatMoney(account?.balanceCents || 0, language)}</dd>
      </dl>

      <div className="d-receipt-actions">
        <button type="button" className="d-btn d-btn--ghost" onClick={() => window.print()}>
          <Icon name="printer" size={18} /> {t('receipt.print')}
        </button>
        <button type="button" className="d-btn d-btn--ghost" onClick={onNew}>
          {newLabel}
        </button>
        <button type="button" className="d-btn d-btn--primary" onClick={onDone}>
          {t('receipt.done')}
        </button>
      </div>
    </section>
  );
}
