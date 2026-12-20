// Screen 8 – Bill payments: Category & company → Invoice details → Review → Confirm.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import Stepper from '../components/Stepper.jsx';
import FormField from '../components/FormField.jsx';
import { useRequestId } from '../../shared/hooks/useRequestId.js';
import { billCategories, billers, findBiller } from '../../shared/data/billers.js';
import { formatMoney, parseAmountToCents, centsToInput } from '../../shared/utils/money.js';
import { maskIdentifier } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';
import { validateAmount, validateRequired } from '../../shared/utils/validation.js';

const categoryIcons = { electricity: 'bolt', water: 'droplet', internet: 'wifi', mobile: 'phone', other: 'grid' };
const STEP_KEYS = ['bills.stepCompany', 'bills.stepDetails', 'bills.stepReview'];

export default function BillPaymentScreen({ state, bank, t, language, navigate, goBack, notify, query }) {
  const presetBiller = findBiller(query.biller);
  const [step, setStep] = useState(presetBiller ? 1 : 0);
  const [category, setCategory] = useState(presetBiller ? presetBiller.category : 'electricity');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestId] = useRequestId();
  const [form, setForm] = useState({
    billerId: presetBiller ? presetBiller.id : '',
    customerNumber: '',
    invoiceNumber: '',
    amount: query.amount ? centsToInput(Number(query.amount), language) : '',
    accountId: state.accounts[0].id,
  });

  const biller = findBiller(form.billerId);
  const account = state.accounts.find((item) => item.id === form.accountId);
  const amountCents = parseAmountToCents(form.amount);

  function update(name, value) {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  function validateStep() {
    const stepErrors = {};
    if (step === 0) stepErrors.billerId = form.billerId ? '' : 'errors.billerRequired';
    if (step === 1) {
      stepErrors.customerNumber = validateRequired(form.customerNumber);
      stepErrors.invoiceNumber = validateRequired(form.invoiceNumber);
      if (!stepErrors.invoiceNumber && !/^[A-Za-z0-9-]{4,20}$/.test(form.invoiceNumber.trim())) {
        stepErrors.invoiceNumber = 'errors.invoiceInvalid';
      }
      stepErrors.amount = validateAmount(form.amount, account.balanceCents);
    }
    setErrors(stepErrors);
    return Object.values(stepErrors).every((value) => !value);
  }

  function next(event) {
    event.preventDefault();
    if (validateStep()) setStep(step + 1);
  }

  function back() {
    if (step === 0) goBack('payments');
    else setStep(step - 1);
  }

  function confirm() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const result = bank.payBill({ requestId, ...form, amountCents });
    if (!result.ok) {
      setSubmitError(t(result.errorKey));
      setIsSubmitting(false);
      return;
    }
    notify(t('bills.success'));
    navigate(`receipt/${result.transaction.id}`);
  }

  const err = (name) => (errors[name] ? t(errors[name]) : '');

  return (
    <div className="m-screen">
      <ScreenHeader title={t('bills.title')} onBack={back} backLabel={t('common.back')} />
      <Stepper
        steps={STEP_KEYS.map((key) => t(key))}
        current={step}
        label={t('transfer.stepOf', { step: step + 1, total: STEP_KEYS.length, name: t(STEP_KEYS[step]) })}
      />

      <form className="m-form m-flow" onSubmit={next} noValidate>
        {step === 0 && (
          <>
            <div className="m-category-grid" role="radiogroup" aria-label={t('bills.category')}>
              {billCategories.map((name) => (
                <button
                  key={name}
                  type="button"
                  role="radio"
                  aria-checked={category === name}
                  className={category === name ? 'is-active' : ''}
                  onClick={() => {
                    setCategory(name);
                    if (name !== category) update('billerId', '');
                  }}
                >
                  <Icon name={categoryIcons[name]} size={22} />
                  <span>{t(`bills.categories.${name}`)}</span>
                </button>
              ))}
            </div>
            <fieldset className="m-fieldset">
              <legend>{t('bills.company')}</legend>
              {billers.filter((item) => item.category === category).map((item) => (
                <label key={item.id} className={`m-choice ${form.billerId === item.id ? 'is-selected' : ''}`}>
                  <input type="radio" name="biller" value={item.id} checked={form.billerId === item.id} onChange={() => update('billerId', item.id)} />
                  <span className="m-option-icon m-option-icon--sm"><Icon name={categoryIcons[item.category]} size={18} /></span>
                  <span className="m-choice-text">
                    <strong>{item.name}</strong>
                    <small>{t(`bills.categories.${item.category}`)}</small>
                  </span>
                </label>
              ))}
              {err('billerId') && <p className="m-field-error" role="alert">{err('billerId')}</p>}
            </fieldset>
          </>
        )}

        {step === 1 && (
          <>
            <p className="m-selected-biller">
              <Icon name={categoryIcons[biller.category]} size={18} /> {biller.name}
            </p>
            <FormField id="m-customer" label={t('bills.customerNumber')} error={err('customerNumber')} hint={t('bills.customerHint')}>
              <input id="m-customer" type="text" inputMode="numeric" value={form.customerNumber} onChange={(event) => update('customerNumber', event.target.value)} required />
            </FormField>
            <FormField id="m-invoice" label={t('bills.invoiceNumber')} error={err('invoiceNumber')} hint={t('bills.invoiceHint')}>
              <input id="m-invoice" type="text" className="mono" placeholder="INV-2026-001" value={form.invoiceNumber} onChange={(event) => update('invoiceNumber', event.target.value)} required />
            </FormField>
            <FormField id="m-bill-amount" label={t('transfer.amount')} error={err('amount')}>
              <input id="m-bill-amount" type="text" inputMode="decimal" placeholder="0,00" value={form.amount} onChange={(event) => update('amount', event.target.value)} required />
            </FormField>
            <div className="m-field">
              <label htmlFor="m-bill-account">{t('transfer.fromAccount')}</label>
              <select id="m-bill-account" value={form.accountId} onChange={(event) => update('accountId', event.target.value)}>
                {state.accounts.map((item) => (
                  <option key={item.id} value={item.id}>
                    {accountName(item, t)} – {formatMoney(item.balanceCents, language)}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {step === 2 && (
          <section className="m-review">
            <p className="m-review-amount amount">{formatMoney(amountCents, language)}</p>
            <dl className="m-detail-list">
              <div><dt>{t('bills.company')}</dt><dd>{biller.name}</dd></div>
              <div><dt>{t('bills.category')}</dt><dd>{t(`bills.categories.${biller.category}`)}</dd></div>
              <div><dt>{t('bills.customerNumber')}</dt><dd className="mono">{form.customerNumber}</dd></div>
              <div><dt>{t('bills.invoiceNumber')}</dt><dd className="mono">{form.invoiceNumber}</dd></div>
              <div><dt>{t('transfer.from')}</dt><dd>{accountName(account, t)} <span className="mono">{maskIdentifier(account.iban)}</span></dd></div>
              <div><dt>{t('transfer.balanceAfter')}</dt><dd className="amount">{formatMoney(account.balanceCents - amountCents, language)}</dd></div>
            </dl>
            {submitError && (
              <p className="m-alert m-alert--error" role="alert"><Icon name="alert" size={18} /> {submitError}</p>
            )}
          </section>
        )}

        <div className="m-flow-actions">
          {step < 2 ? (
            <button type="submit" className="m-btn m-btn--primary m-btn--block">{t('common.continue')}</button>
          ) : (
            <button type="button" className="m-btn m-btn--primary m-btn--block" onClick={confirm} disabled={isSubmitting} aria-busy={isSubmitting}>
              {isSubmitting ? t('common.processing') : t('bills.confirm')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
