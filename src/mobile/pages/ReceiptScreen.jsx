// Screen 7 – Payment confirmation / success receipt.

import Icon from '../../shared/components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { formatDateTime } from '../../shared/utils/dates.js';
import { maskIdentifier, groupIban } from '../../shared/utils/format.js';
import { accountName, transactionName } from '../../shared/utils/display.js';

export default function ReceiptScreen({ state, t, language, navigate, params }) {
  const tx = state.transactions.find((item) => item.id === params[0]);

  if (!tx) {
    return (
      <div className="m-screen">
        <EmptyState icon="receipt" title={t('receipt.notFound')}>
          <button type="button" className="m-btn m-btn--primary m-btn--sm" onClick={() => navigate('home')}>
            {t('receipt.done')}
          </button>
        </EmptyState>
      </div>
    );
  }

  const account = state.accounts.find((item) => item.id === tx.accountId);
  const counterpart = state.accounts.find((item) => item.id === tx.counterpartyAccountId);
  const isBill = tx.channel === 'bill';
  const recipient = tx.isInternal ? accountName(counterpart, t) : transactionName(tx, t);

  return (
    <div className="m-screen m-receipt">
      <div className="m-receipt-check" aria-hidden="true">
        <Icon name="check" size={36} strokeWidth={2.6} />
      </div>
      <h1>{isBill ? t('receipt.billTitle') : t('receipt.title')}</h1>
      <p className="m-receipt-amount amount">{formatMoney(tx.amountCents, language)}</p>
      <p className="m-receipt-to">{t('receipt.sentTo', { name: recipient })}</p>

      <article className="m-receipt-paper" aria-label={t('receipt.details')}>
        <dl className="m-detail-list">
          <div>
            <dt>{t('receipt.status')}</dt>
            <dd><span className="m-chip m-chip--success">{t('tx.statuses.completed')}</span></dd>
          </div>
          <div>
            <dt>{t('transfer.from')}</dt>
            <dd>{accountName(account, t)} <span className="mono">{maskIdentifier(account?.iban || '')}</span></dd>
          </div>
          <div>
            <dt>{t('transfer.to')}</dt>
            <dd>{recipient}</dd>
          </div>
          {tx.counterpartyIban && (
            <div>
              <dt>{t('beneficiaries.iban')}</dt>
              <dd className="mono">{groupIban(tx.counterpartyIban)}</dd>
            </div>
          )}
          <div>
            <dt>{t('tx.description')}</dt>
            <dd>{tx.description || '—'}</dd>
          </div>
          <div>
            <dt>{t('tx.date')}</dt>
            <dd>{formatDateTime(tx.date, language)}</dd>
          </div>
          <div>
            <dt>{t('tx.reference')}</dt>
            <dd className="mono">{tx.reference}</dd>
          </div>
          <div>
            <dt>{t('transfer.balanceAfter')}</dt>
            <dd className="amount">{formatMoney(account?.balanceCents || 0, language)}</dd>
          </div>
        </dl>
      </article>

      <div className="m-flow-actions">
        <button type="button" className="m-btn m-btn--primary m-btn--block" onClick={() => navigate('home')}>
          {t('receipt.done')}
        </button>
        <button type="button" className="m-btn m-btn--ghost m-btn--block" onClick={() => navigate(isBill ? 'bills' : 'transfer')}>
          {isBill ? t('receipt.newBill') : t('receipt.newTransfer')}
        </button>
      </div>
    </div>
  );
}
