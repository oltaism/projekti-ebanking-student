// Dashboard "quick transfer" form: pick a saved beneficiary, an account and an amount.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { useRequestId } from '../../shared/hooks/useRequestId.js';
import { formatMoney, parseAmountToCents } from '../../shared/utils/money.js';
import { validateAmount } from '../../shared/utils/validation.js';
import { accountName } from '../../shared/utils/display.js';
import { initials } from '../../shared/utils/format.js';

export default function QuickTransfer({ state, bank, t, language, notify, navigate }) {
  const { accounts, beneficiaries } = state;
  const [form, setForm] = useState({ beneficiaryId: beneficiaries[0]?.id || '', accountId: accounts[0].id, amount: '' });
  const [error, setError] = useState('');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestId, renewRequestId] = useRequestId();

  const beneficiary = beneficiaries.find((item) => item.id === form.beneficiaryId);
  const account = accounts.find((item) => item.id === form.accountId);

  if (beneficiaries.length === 0) {
    return (
      <p className="d-muted">
        {t('beneficiaries.emptyTitle')}{' '}
        <button type="button" className="d-link-btn" onClick={() => navigate('beneficiaries')}>{t('beneficiaries.add')}</button>
      </p>
    );
  }

  function handleReview(event) {
    event.preventDefault();
    if (!beneficiary) {
      setError(t('errors.beneficiaryRequired'));
      return;
    }
    const amountError = validateAmount(form.amount, account.balanceCents);
    if (amountError) {
      setError(t(amountError));
      return;
    }
    setError('');
    setReviewOpen(true);
  }

  function handleConfirm() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const result = bank.transfer({
      requestId,
      kind: 'domestic',
      fromAccountId: account.id,
      beneficiaryName: beneficiary.name,
      beneficiaryIban: beneficiary.iban,
      amountCents: parseAmountToCents(form.amount),
      description: t('dashboard.quickTransfer'),
    });
    setIsSubmitting(false);
    setReviewOpen(false);
    if (!result.ok) {
      setError(t(result.errorKey));
      return;
    }
    notify(t('transfer.successTo', { name: beneficiary.name }));
    setForm({ ...form, amount: '' });
    renewRequestId(); // a new transfer needs a new request id
  }

  return (
    <form className="d-quick" onSubmit={handleReview} noValidate>
      <fieldset className="d-quick-people">
        <legend className="visually-hidden">{t('transfer.recipient')}</legend>
        {beneficiaries.slice(0, 4).map((item) => (
          <label key={item.id} className={form.beneficiaryId === item.id ? 'is-selected' : ''}>
            <input type="radio" name="quick-beneficiary" value={item.id} checked={form.beneficiaryId === item.id} onChange={() => setForm({ ...form, beneficiaryId: item.id })} className="visually-hidden" />
            <span className="d-avatar">{initials(item.name)}</span>
            <small>{item.name.split(' ')[0]}</small>
          </label>
        ))}
      </fieldset>
      <div className="d-quick-row">
        <div className="d-field">
          <label htmlFor="d-quick-account">{t('transfer.fromAccount')}</label>
          <select id="d-quick-account" value={form.accountId} onChange={(event) => setForm({ ...form, accountId: event.target.value })}>
            {accounts.map((item) => (
              <option key={item.id} value={item.id}>{accountName(item, t)}</option>
            ))}
          </select>
        </div>
        <div className={`d-field ${error ? 'has-error' : ''}`}>
          <label htmlFor="d-quick-amount">{t('transfer.amount')} (€)</label>
          <input id="d-quick-amount" type="text" inputMode="decimal" placeholder="0,00" value={form.amount} onChange={(event) => { setForm({ ...form, amount: event.target.value }); setError(''); }} />
        </div>
      </div>
      {error && <p className="d-field-error" role="alert">{error}</p>}
      <button type="submit" className="d-btn d-btn--primary d-btn--block">
        <Icon name="transfer" size={18} /> {t('dashboard.sendNow')}
      </button>

      <ConfirmModal
        open={reviewOpen}
        title={t('transfer.reviewTitle')}
        message={t('dashboard.quickConfirm', {
          amount: formatMoney(parseAmountToCents(form.amount) || 0, language),
          name: beneficiary?.name || '',
          account: accountName(account, t),
        })}
        confirmLabel={isSubmitting ? t('common.processing') : t('transfer.confirm')}
        cancelLabel={t('common.cancel')}
        onConfirm={handleConfirm}
        onCancel={() => setReviewOpen(false)}
      />
    </form>
  );
}
