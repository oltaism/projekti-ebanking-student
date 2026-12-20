// Page 7 – Internal transfer between the customer's own accounts.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import FormField from '../components/FormField.jsx';
import Modal from '../components/Modal.jsx';
import ReceiptPanel from '../components/ReceiptPanel.jsx';
import { useRequestId } from '../../shared/hooks/useRequestId.js';
import { formatMoney, parseAmountToCents } from '../../shared/utils/money.js';
import { maskIdentifier } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';
import { validateAmount } from '../../shared/utils/validation.js';

function initialForm(accounts) {
  return { fromAccountId: accounts[0].id, toAccountId: accounts[1] ? accounts[1].id : '', amount: '', description: '' };
}

export default function InternalTransferPage({ state, bank, t, language, navigate, notify }) {
  const { accounts } = state;
  const [form, setForm] = useState(() => initialForm(accounts));
  const [errors, setErrors] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedTx, setCompletedTx] = useState(null);
  const [requestId, renewRequestId] = useRequestId();

  const fromAccount = accounts.find((account) => account.id === form.fromAccountId);
  const toAccount = accounts.find((account) => account.id === form.toAccountId);
  const amountCents = parseAmountToCents(form.amount);

  function update(name, value) {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  function swapAccounts() {
    setForm({ ...form, fromAccountId: form.toAccountId, toAccountId: form.fromAccountId });
  }

  function handleReview(event) {
    event.preventDefault();
    const fieldErrors = {
      toAccountId: !form.toAccountId ? 'errors.accountRequired' : form.toAccountId === form.fromAccountId ? 'errors.sameAccount' : '',
      amount: validateAmount(form.amount, fromAccount.balanceCents),
    };
    setErrors(fieldErrors);
    if (Object.values(fieldErrors).some(Boolean)) return;
    setSubmitError('');
    setReviewOpen(true);
  }

  function handleConfirm() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const result = bank.transfer({
      requestId,
      kind: 'internal',
      fromAccountId: form.fromAccountId,
      toAccountId: form.toAccountId,
      amountCents,
      description: form.description,
    });
    setIsSubmitting(false);
    if (!result.ok) {
      setSubmitError(t(result.errorKey));
      return;
    }
    setReviewOpen(false);
    setCompletedTx(result.transaction);
    notify(t('transfer.success'));
  }

  if (completedTx) {
    return (
      <div className="d-page d-page--narrow">
        <ReceiptPanel
          tx={completedTx}
          state={state}
          t={t}
          language={language}
          onNew={() => { setForm(initialForm(accounts)); setCompletedTx(null); renewRequestId(); }}
          newLabel={t('receipt.newTransfer')}
          onDone={() => navigate('dashboard')}
        />
      </div>
    );
  }

  const err = (name) => (errors[name] ? t(errors[name]) : '');

  return (
    <div className="d-page d-form-layout">
      <Panel id="d-internal-title" title={t('transferDesktop.internalTitle')} subtitle={t('transferDesktop.internalText')}>
        <form className="d-form" onSubmit={handleReview} noValidate>
          <div className="d-swap-grid">
            <FormField id="d-int-from" label={t('transfer.fromAccount')}>
              <select id="d-int-from" value={form.fromAccountId} onChange={(event) => update('fromAccountId', event.target.value)}>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>{accountName(account, t)} – {formatMoney(account.balanceCents, language)}</option>
                ))}
              </select>
            </FormField>
            <button type="button" className="d-icon-btn d-swap-btn" onClick={swapAccounts} aria-label={t('transferDesktop.swap')} title={t('transferDesktop.swap')}>
              <Icon name="repeat" size={18} />
            </button>
            <FormField id="d-int-to" label={t('transfer.toAccount')} error={err('toAccountId')}>
              <select id="d-int-to" value={form.toAccountId} onChange={(event) => update('toAccountId', event.target.value)}>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>{accountName(account, t)} – {formatMoney(account.balanceCents, language)}</option>
                ))}
              </select>
            </FormField>
          </div>
          <div className="d-form-grid">
            <FormField id="d-int-amount" label={`${t('transfer.amount')} (EUR)`} error={err('amount')} hint={t('transfer.available', { amount: formatMoney(fromAccount.balanceCents, language) })}>
              <input id="d-int-amount" type="text" inputMode="decimal" placeholder="0,00" value={form.amount} onChange={(event) => update('amount', event.target.value)} required />
            </FormField>
            <FormField id="d-int-desc" label={t('transfer.description')} hint={t('transfer.descriptionHint')}>
              <input id="d-int-desc" type="text" maxLength={140} value={form.description} onChange={(event) => update('description', event.target.value)} />
            </FormField>
          </div>
          <div className="d-form-actions">
            <button type="submit" className="d-btn d-btn--primary">
              {t('transferDesktop.review')} <Icon name="chevronRight" size={16} />
            </button>
          </div>
        </form>
      </Panel>

      <aside className="d-side-info">
        <Panel id="d-int-balances" title={t('transferDesktop.balances')}>
          <ul className="d-mini-list">
            {accounts.map((account) => (
              <li key={account.id}>
                <span>{accountName(account, t)}<small className="mono d-block">{maskIdentifier(account.iban)}</small></span>
                <strong className="amount">{formatMoney(account.balanceCents, language)}</strong>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel id="d-int-info" title={t('transferDesktop.infoTitle')}>
          <ul className="d-info-list">
            <li><Icon name="bolt" size={16} /> {t('transferDesktop.internalInfo1')}</li>
            <li><Icon name="checkCircle" size={16} /> {t('transferDesktop.internalInfo2')}</li>
          </ul>
        </Panel>
      </aside>

      <Modal
        open={reviewOpen}
        title={t('transfer.reviewTitle')}
        onClose={() => setReviewOpen(false)}
        closeLabel={t('common.close')}
        footer={
          <>
            <button type="button" className="d-btn d-btn--ghost" onClick={() => setReviewOpen(false)}>{t('common.edit')}</button>
            <button type="button" className="d-btn d-btn--primary" onClick={handleConfirm} disabled={isSubmitting}>
              {isSubmitting ? t('common.processing') : t('transfer.confirm')}
            </button>
          </>
        }
      >
        <p className="d-review-amount amount">{formatMoney(amountCents || 0, language)}</p>
        <dl className="d-dl">
          <dt>{t('transfer.from')}</dt>
          <dd>{accountName(fromAccount, t)}</dd>
          <dt>{t('transfer.to')}</dt>
          <dd>{accountName(toAccount, t)}</dd>
          <dt>{t('transfer.description')}</dt>
          <dd>{form.description || '—'}</dd>
          <dt>{t('transfer.balanceAfter')}</dt>
          <dd className="amount">{formatMoney(fromAccount.balanceCents - (amountCents || 0), language)}</dd>
        </dl>
        {submitError && <p className="d-alert d-alert--error" role="alert"><Icon name="alert" size={18} /> {submitError}</p>}
      </Modal>
    </div>
  );
}
