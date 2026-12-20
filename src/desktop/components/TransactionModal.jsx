// Modal with the full details of one transaction.

import Modal from './Modal.jsx';
import { formatSignedMoney } from '../../shared/utils/money.js';
import { formatDateTime } from '../../shared/utils/dates.js';
import { transactionName, accountName } from '../../shared/utils/display.js';
import { maskIdentifier, groupIban } from '../../shared/utils/format.js';

export default function TransactionModal({ tx, accounts, t, language, onClose }) {
  if (!tx) return null;
  const account = accounts.find((item) => item.id === tx.accountId);
  const counterpart = accounts.find((item) => item.id === tx.counterpartyAccountId);

  return (
    <Modal open title={t('tx.details')} onClose={onClose} closeLabel={t('common.close')}>
      <div className="d-tx-modal-head">
        <p>{transactionName(tx, t)}</p>
        <strong className={`amount ${tx.type}`}>{formatSignedMoney(tx.amountCents, tx.type, language)}</strong>
      </div>
      <dl className="d-dl">
        <dt>{t('tx.date')}</dt>
        <dd>{formatDateTime(tx.date, language)}</dd>
        <dt>{t('tx.account')}</dt>
        <dd>{accountName(account, t)} <span className="mono">{account ? maskIdentifier(account.iban) : ''}</span></dd>
        {counterpart && (
          <>
            <dt>{t('tx.counterparty')}</dt>
            <dd>{accountName(counterpart, t)}</dd>
          </>
        )}
        {tx.counterpartyIban && (
          <>
            <dt>{t('beneficiaries.iban')}</dt>
            <dd className="mono">{groupIban(tx.counterpartyIban)}</dd>
          </>
        )}
        <dt>{t('tx.category')}</dt>
        <dd>{t(`categories.${tx.category}`)}</dd>
        <dt>{t('tx.description')}</dt>
        <dd>{tx.description || '—'}</dd>
        <dt>{t('tx.reference')}</dt>
        <dd className="mono">{tx.reference}</dd>
        <dt>{t('tx.status')}</dt>
        <dd><span className="d-status d-status--success">{t(`tx.statuses.${tx.status}`)}</span></dd>
      </dl>
    </Modal>
  );
}
