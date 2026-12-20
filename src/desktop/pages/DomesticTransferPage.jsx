// Page 6 – Domestic transfer to a saved or new beneficiary.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import FormField from '../components/FormField.jsx';
import Modal from '../components/Modal.jsx';
import ReceiptPanel from '../components/ReceiptPanel.jsx';
import { useRequestId } from '../../shared/hooks/useRequestId.js';
import { formatMoney, parseAmountToCents } from '../../shared/utils/money.js';
import { groupIban, maskIdentifier } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';
import { validateAmount, validateIban, validateRequired } from '../../shared/utils/validation.js';

function initialForm(accounts, query) {
  return {
    fromAccountId: accounts.some((account) => account.id === query.from) ? query.from : accounts[0].id,
    beneficiaryId: query.beneficiary || '',
    name: '',
    iban: '',
    amount: '',
    description: '',
    saveBeneficiary: false,
  };
}

export default function DomesticTransferPage({ state, bank, t, language, navigate, notify, query }) {
  const { accounts, beneficiaries } = state;
  const [form, setForm] = useState(() => initialForm(accounts, query));
  const [errors, setErrors] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedTx, setCompletedTx] = useState(null);
  const [requestId, renewRequestId] = useRequestId();

  const fromAccount = accounts.find((account) => account.id === form.fromAccountId);
  const beneficiary = beneficiaries.find((item) => item.id === form.beneficiaryId);
  const recipientName = beneficiary ? beneficiary.name : form.name.trim();
  const recipientIban = beneficiary ? beneficiary.iban : form.iban;
  const amountCents = parseAmountToCents(form.amount);

  function update(name, value) {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  function selectBeneficiary(id) {
    // Choosing a saved beneficiary fills the name/identifier; "" means manual entry.
    setForm({ ...form, beneficiaryId: id, name: '', iban: '' });
    setErrors({});
  }

  function handleReview(event) {
    event.preventDefault();
    const fieldErrors = {
      fromAccountId: validateRequired(form.fromAccountId),
      name: beneficiary ? '' : validateRequired(form.name),
      iban: beneficiary ? '' : validateIban(form.iban),
      amount: validateAmount(form.amount, fromAccount.balanceCents),
      description: form.description.length > 140 ? 'errors.tooLong' : '',
    };
    setErrors(fieldErrors);
    if (Object.values(fieldErrors).some(Boolean)) return;
    setSubmitError('');
    setReviewOpen(true);
  }

  function handleConfirm() {
    if (isSubmitting) return; // prevents duplicate transfers from repeated clicks
    setIsSubmitting(true);
    const result = bank.transfer({
      requestId,
      kind: 'domestic',
      fromAccountId: form.fromAccountId,
      beneficiaryName: recipientName,
      beneficiaryIban: recipientIban,
      amountCents,
      description: form.description,
    });
    setIsSubmitting(false);
    if (!result.ok) {
      setSubmitError(t(result.errorKey));
      return;
    }
    if (!beneficiary && form.saveBeneficiary) {
      bank.addBeneficiary({ name: form.name, iban: form.iban, bank: '' });
    }
    setReviewOpen(false);
    setCompletedTx(result.transaction);
    notify(t('transfer.successTo', { name: recipientName }));
  }

  function startNew() {
    setForm(initialForm(accounts, {}));
    setCompletedTx(null);
    renewRequestId();
  }

  if (completedTx) {
    return (
      <div className="d-page d-page--narrow">
        <ReceiptPanel tx={completedTx} state={state} t={t} language={language} onNew={startNew} newLabel={t('receipt.newTransfer')} onDone={() => navigate('dashboard')} />
      </div>
    );
  }

  const err = (name) => (errors[name] ? t(errors[name]) : '');

  return (
    <div className="d-page d-form-layout">
      <Panel id="d-domestic-title" title={t('transferDesktop.domesticTitle')} subtitle={t('transferDesktop.domesticText')}>
        <form className="d-form" onSubmit={handleReview} noValidate>
          <fieldset className="d-fieldset">
            <legend>{t('transfer.stepAccount')}</legend>
            <FormField id="d-from" label={t('transfer.fromAccount')} error={err('fromAccountId')}>
              <select id="d-from" value={form.fromAccountId} onChange={(event) => update('fromAccountId', event.target.value)}>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {accountName(account, t)} ({maskIdentifier(account.iban)}) – {formatMoney(account.balanceCents, language)}
                  </option>
                ))}
              </select>
            </FormField>
          </fieldset>

          <fieldset className="d-fieldset">
            <legend>{t('transfer.recipient')}</legend>
            <FormField id="d-beneficiary" label={t('transferDesktop.savedBeneficiary')}>
              <select id="d-beneficiary" value={form.beneficiaryId} onChange={(event) => selectBeneficiary(event.target.value)}>
                <option value="">{t('transferDesktop.enterManually')}</option>
                {beneficiaries.map((item) => (
                  <option key={item.id} value={item.id}>{item.name} – {item.bank}</option>
                ))}
              </select>
            </FormField>
            {beneficiary ? (
              <div className="d-selected-recipient">
                <Icon name="user" size={18} />
                <div>
                  <strong>{beneficiary.name}</strong>
                  <small className="mono">{groupIban(beneficiary.iban)} · {beneficiary.bank}</small>
                </div>
              </div>
            ) : (
              <div className="d-form-grid">
                <FormField id="d-name" label={t('beneficiaries.name')} error={err('name')}>
                  <input id="d-name" type="text" autoComplete="off" value={form.name} onChange={(event) => update('name', event.target.value)} required />
                </FormField>
                <FormField id="d-iban" label={t('beneficiaries.iban')} error={err('iban')} hint={t('beneficiaries.ibanHint')}>
                  <input id="d-iban" type="text" className="mono" placeholder="XK05 0000 0000 0000 0000" value={form.iban} onChange={(event) => update('iban', event.target.value)} required />
                </FormField>
                <label className="d-checkbox d-form-grid-full">
                  <input type="checkbox" checked={form.saveBeneficiary} onChange={(event) => update('saveBeneficiary', event.target.checked)} />
                  {t('transfer.saveBeneficiary')}
                </label>
              </div>
            )}
          </fieldset>

          <fieldset className="d-fieldset">
            <legend>{t('transfer.stepAmount')}</legend>
            <div className="d-form-grid">
              <FormField id="d-amount" label={`${t('transfer.amount')} (EUR)`} error={err('amount')} hint={t('transfer.available', { amount: formatMoney(fromAccount.balanceCents, language) })}>
                <input id="d-amount" type="text" inputMode="decimal" placeholder="0,00" value={form.amount} onChange={(event) => update('amount', event.target.value)} required />
              </FormField>
              <FormField id="d-description" label={t('transfer.description')} error={err('description')} hint={t('transfer.descriptionHint')}>
                <input id="d-description" type="text" maxLength={140} value={form.description} onChange={(event) => update('description', event.target.value)} />
              </FormField>
            </div>
          </fieldset>

          <div className="d-form-actions">
            <button type="button" className="d-btn d-btn--ghost" onClick={() => { setForm(initialForm(accounts, {})); setErrors({}); }}>
              {t('common.reset')}
            </button>
            <button type="submit" className="d-btn d-btn--primary">
              {t('transferDesktop.review')} <Icon name="chevronRight" size={16} />
            </button>
          </div>
        </form>
      </Panel>

      <aside className="d-side-info">
        <Panel id="d-domestic-help" title={t('transferDesktop.infoTitle')}>
          <ul className="d-info-list">
            <li><Icon name="checkCircle" size={16} /> {t('transferDesktop.info1')}</li>
            <li><Icon name="checkCircle" size={16} /> {t('transferDesktop.info2')}</li>
            <li><Icon name="checkCircle" size={16} /> {t('transferDesktop.info3')}</li>
          </ul>
        </Panel>
        <Panel id="d-domestic-balance" title={t('transferDesktop.balances')}>
          <ul className="d-mini-list">
            {accounts.map((account) => (
              <li key={account.id}>
                <span>{accountName(account, t)}</span>
                <strong className="amount">{formatMoney(account.balanceCents, language)}</strong>
              </li>
            ))}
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
            <button type="button" className="d-btn d-btn--primary" onClick={handleConfirm} disabled={isSubmitting} aria-busy={isSubmitting}>
              {isSubmitting ? t('common.processing') : t('transfer.confirm')}
            </button>
          </>
        }
      >
        <p className="d-review-amount amount">{formatMoney(amountCents || 0, language)}</p>
        <dl className="d-dl">
          <dt>{t('transfer.from')}</dt>
          <dd>{accountName(fromAccount, t)} <span className="mono">{maskIdentifier(fromAccount.iban)}</span></dd>
          <dt>{t('transfer.to')}</dt>
          <dd>{recipientName}</dd>
          <dt>{t('beneficiaries.iban')}</dt>
          <dd className="mono">{groupIban(recipientIban || '')}</dd>
          <dt>{t('transfer.description')}</dt>
          <dd>{form.description || '—'}</dd>
          <dt>{t('transfer.fee')}</dt>
          <dd>{formatMoney(0, language)}</dd>
          <dt>{t('transfer.balanceAfter')}</dt>
          <dd className="amount">{formatMoney(fromAccount.balanceCents - (amountCents || 0), language)}</dd>
        </dl>
        {submitError && <p className="d-alert d-alert--error" role="alert"><Icon name="alert" size={18} /> {submitError}</p>}
        <p className="d-muted d-small">{t('transfer.simulationNote')}</p>
      </Modal>
    </div>
  );
}
