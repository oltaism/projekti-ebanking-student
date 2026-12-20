// Screen 6 – Money transfer as a step-by-step mobile workflow:
// Select account → Enter recipient → Enter amount → Review → Confirm → (Receipt screen)

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import Stepper from '../components/Stepper.jsx';
import FormField from '../components/FormField.jsx';
import { useRequestId } from '../../shared/hooks/useRequestId.js';
import { formatMoney, parseAmountToCents, centsToInput } from '../../shared/utils/money.js';
import { maskIdentifier, groupIban, initials } from '../../shared/utils/format.js';
import { accountName } from '../../shared/utils/display.js';
import { validateAmount, validateIban, validateRequired } from '../../shared/utils/validation.js';

const STEP_KEYS = ['transfer.stepAccount', 'transfer.stepRecipient', 'transfer.stepAmount', 'transfer.stepReview'];

export default function TransferScreen({ state, bank, t, language, navigate, goBack, notify, query }) {
  const { accounts, beneficiaries } = state;
  const [mode, setMode] = useState(query.type === 'internal' ? 'internal' : 'domestic');
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestId] = useRequestId();

  const [form, setForm] = useState({
    fromAccountId: accounts.some((account) => account.id === query.from) ? query.from : accounts[0].id,
    toAccountId: '',
    beneficiaryId: query.beneficiary || '',
    newName: '',
    newIban: '',
    saveBeneficiary: false,
    amount: '',
    description: '',
  });

  const fromAccount = accounts.find((account) => account.id === form.fromAccountId);
  const toAccount = accounts.find((account) => account.id === form.toAccountId);
  const beneficiary = beneficiaries.find((item) => item.id === form.beneficiaryId);
  const isNewRecipient = form.beneficiaryId === 'new';
  const recipientName = mode === 'internal' ? accountName(toAccount, t) : isNewRecipient ? form.newName : beneficiary?.name;
  const recipientIban = mode === 'internal' ? toAccount?.iban : isNewRecipient ? form.newIban : beneficiary?.iban;
  const amountCents = parseAmountToCents(form.amount);

  function update(name, value) {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setStep(0);
    setErrors({});
    setSubmitError('');
  }

  /** Validates only the fields of the current step. */
  function validateStep() {
    const stepErrors = {};
    if (step === 0) {
      stepErrors.fromAccountId = validateRequired(form.fromAccountId);
    }
    if (step === 1) {
      if (mode === 'internal') {
        stepErrors.toAccountId = validateRequired(form.toAccountId);
        if (form.toAccountId && form.toAccountId === form.fromAccountId) stepErrors.toAccountId = 'errors.sameAccount';
      } else if (isNewRecipient) {
        stepErrors.newName = validateRequired(form.newName);
        stepErrors.newIban = validateIban(form.newIban);
      } else {
        stepErrors.beneficiaryId = form.beneficiaryId ? '' : 'errors.beneficiaryRequired';
      }
    }
    if (step === 2) {
      stepErrors.amount = validateAmount(form.amount, fromAccount.balanceCents);
      stepErrors.description = form.description.length > 140 ? 'errors.tooLong' : '';
    }
    setErrors(stepErrors);
    return Object.values(stepErrors).every((value) => !value);
  }

  function next(event) {
    event.preventDefault();
    if (validateStep()) {
      setSubmitError('');
      setStep(step + 1);
    }
  }

  function back() {
    if (step === 0) goBack('payments');
    else setStep(step - 1);
  }

  function confirm() {
    if (isSubmitting) return; // ignore repeated clicks
    setIsSubmitting(true);
    const result = bank.transfer({
      requestId,
      kind: mode,
      fromAccountId: form.fromAccountId,
      toAccountId: form.toAccountId,
      beneficiaryName: recipientName,
      beneficiaryIban: recipientIban,
      amountCents,
      description: form.description,
    });

    if (!result.ok) {
      setSubmitError(t(result.errorKey));
      setIsSubmitting(false);
      return;
    }
    if (mode === 'domestic' && isNewRecipient && form.saveBeneficiary) {
      bank.addBeneficiary({ name: form.newName, iban: form.newIban, bank: '' });
    }
    notify(t('transfer.success'));
    navigate(`receipt/${result.transaction.id}`);
  }

  const err = (name) => (errors[name] ? t(errors[name]) : '');

  return (
    <div className="m-screen">
      <ScreenHeader title={t('transfer.title')} onBack={back} backLabel={t('common.back')} />

      <div className="m-segmented" role="tablist" aria-label={t('transfer.type')}>
        <button type="button" role="tab" aria-selected={mode === 'domestic'} className={mode === 'domestic' ? 'is-active' : ''} onClick={() => changeMode('domestic')}>
          {t('payments.toSomeone')}
        </button>
        <button type="button" role="tab" aria-selected={mode === 'internal'} className={mode === 'internal' ? 'is-active' : ''} onClick={() => changeMode('internal')}>
          {t('payments.ownAccounts')}
        </button>
      </div>

      <Stepper
        steps={STEP_KEYS.map((key) => t(key))}
        current={step}
        label={t('transfer.stepOf', { step: step + 1, total: STEP_KEYS.length, name: t(STEP_KEYS[step]) })}
      />

      <form className="m-form m-flow" onSubmit={next} noValidate>
        {/* STEP 1 – source account */}
        {step === 0 && (
          <fieldset className="m-fieldset">
            <legend>{t('transfer.fromAccount')}</legend>
            {accounts.map((account) => (
              <label key={account.id} className={`m-choice ${form.fromAccountId === account.id ? 'is-selected' : ''}`}>
                <input type="radio" name="from" value={account.id} checked={form.fromAccountId === account.id} onChange={() => update('fromAccountId', account.id)} />
                <span className="m-choice-text">
                  <strong>{accountName(account, t)}</strong>
                  <small className="mono">{maskIdentifier(account.iban)}</small>
                </span>
                <span className="amount">{formatMoney(account.balanceCents, language)}</span>
              </label>
            ))}
            {err('fromAccountId') && <p className="m-field-error" role="alert">{err('fromAccountId')}</p>}
          </fieldset>
        )}

        {/* STEP 2 – recipient */}
        {step === 1 && mode === 'internal' && (
          <fieldset className="m-fieldset">
            <legend>{t('transfer.toAccount')}</legend>
            {accounts.filter((account) => account.id !== form.fromAccountId).map((account) => (
              <label key={account.id} className={`m-choice ${form.toAccountId === account.id ? 'is-selected' : ''}`}>
                <input type="radio" name="to" value={account.id} checked={form.toAccountId === account.id} onChange={() => update('toAccountId', account.id)} />
                <span className="m-choice-text">
                  <strong>{accountName(account, t)}</strong>
                  <small className="mono">{maskIdentifier(account.iban)}</small>
                </span>
                <span className="amount">{formatMoney(account.balanceCents, language)}</span>
              </label>
            ))}
            {err('toAccountId') && <p className="m-field-error" role="alert">{err('toAccountId')}</p>}
          </fieldset>
        )}

        {step === 1 && mode === 'domestic' && (
          <fieldset className="m-fieldset">
            <legend>{t('transfer.recipient')}</legend>
            {beneficiaries.map((item) => (
              <label key={item.id} className={`m-choice ${form.beneficiaryId === item.id ? 'is-selected' : ''}`}>
                <input type="radio" name="beneficiary" value={item.id} checked={form.beneficiaryId === item.id} onChange={() => update('beneficiaryId', item.id)} />
                <span className="m-avatar m-avatar--sm">{initials(item.name)}</span>
                <span className="m-choice-text">
                  <strong>{item.name}</strong>
                  <small>{item.bank} · <span className="mono">{maskIdentifier(item.iban)}</span></small>
                </span>
              </label>
            ))}
            <label className={`m-choice ${isNewRecipient ? 'is-selected' : ''}`}>
              <input type="radio" name="beneficiary" value="new" checked={isNewRecipient} onChange={() => update('beneficiaryId', 'new')} />
              <span className="m-avatar m-avatar--sm m-avatar--plus"><Icon name="plus" size={18} /></span>
              <span className="m-choice-text">
                <strong>{t('transfer.newRecipient')}</strong>
                <small>{t('transfer.newRecipientText')}</small>
              </span>
            </label>
            {err('beneficiaryId') && <p className="m-field-error" role="alert">{err('beneficiaryId')}</p>}

            {isNewRecipient && (
              <div className="m-new-recipient">
                <FormField id="m-new-name" label={t('beneficiaries.name')} error={err('newName')}>
                  <input id="m-new-name" type="text" autoComplete="off" value={form.newName} onChange={(event) => update('newName', event.target.value)} required />
                </FormField>
                <FormField id="m-new-iban" label={t('beneficiaries.iban')} error={err('newIban')} hint={t('beneficiaries.ibanHint')}>
                  <input id="m-new-iban" type="text" inputMode="text" autoCapitalize="characters" className="mono" placeholder="XK05 0000 0000 0000 0000" value={form.newIban} onChange={(event) => update('newIban', event.target.value)} required />
                </FormField>
                <label className="m-checkbox">
                  <input type="checkbox" checked={form.saveBeneficiary} onChange={(event) => update('saveBeneficiary', event.target.checked)} />
                  <span>{t('transfer.saveBeneficiary')}</span>
                </label>
              </div>
            )}
          </fieldset>
        )}

        {/* STEP 3 – amount */}
        {step === 2 && (
          <>
            <div className="m-amount-input">
              <label htmlFor="m-amount">{t('transfer.amount')}</label>
              <div>
                <span aria-hidden="true">€</span>
                <input
                  id="m-amount"
                  type="text"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={form.amount}
                  onChange={(event) => update('amount', event.target.value)}
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby="m-amount-help"
                  autoFocus
                />
              </div>
              <p id="m-amount-help" className={errors.amount ? 'm-field-error' : 'm-field-hint'} role={errors.amount ? 'alert' : undefined}>
                {errors.amount ? err('amount') : t('transfer.available', { amount: formatMoney(fromAccount.balanceCents, language) })}
              </p>
            </div>
            <div className="m-amount-presets">
              {[1000, 2000, 5000, 10000].map((cents) => (
                <button key={cents} type="button" className="m-chip-btn" onClick={() => update('amount', centsToInput(cents, language))}>
                  {formatMoney(cents, language, { minimumFractionDigits: 0 })}
                </button>
              ))}
            </div>
            <FormField id="m-description" label={t('transfer.description')} error={err('description')} hint={t('transfer.descriptionHint')}>
              <input id="m-description" type="text" maxLength={140} value={form.description} onChange={(event) => update('description', event.target.value)} />
            </FormField>
          </>
        )}

        {/* STEP 4 – review */}
        {step === 3 && (
          <section className="m-review" aria-labelledby="m-review-title">
            <h2 id="m-review-title" className="visually-hidden">{t('transfer.stepReview')}</h2>
            <p className="m-review-amount amount">{formatMoney(amountCents, language)}</p>
            <dl className="m-detail-list">
              <div>
                <dt>{t('transfer.from')}</dt>
                <dd>{accountName(fromAccount, t)} <span className="mono">{maskIdentifier(fromAccount.iban)}</span></dd>
              </div>
              <div>
                <dt>{t('transfer.to')}</dt>
                <dd>{recipientName}</dd>
              </div>
              <div>
                <dt>{t('beneficiaries.iban')}</dt>
                <dd className="mono">{groupIban(recipientIban || '')}</dd>
              </div>
              <div>
                <dt>{t('transfer.description')}</dt>
                <dd>{form.description || '—'}</dd>
              </div>
              <div>
                <dt>{t('transfer.fee')}</dt>
                <dd>{formatMoney(0, language)}</dd>
              </div>
              <div>
                <dt>{t('transfer.balanceAfter')}</dt>
                <dd className="amount">{formatMoney(fromAccount.balanceCents - amountCents, language)}</dd>
              </div>
            </dl>
            {submitError && (
              <p className="m-alert m-alert--error" role="alert">
                <Icon name="alert" size={18} /> {submitError}
              </p>
            )}
            <p className="m-review-note">
              <Icon name="info" size={16} /> {t('transfer.simulationNote')}
            </p>
          </section>
        )}

        <div className="m-flow-actions">
          {step < 3 ? (
            <button type="submit" className="m-btn m-btn--primary m-btn--block">
              {t('common.continue')}
            </button>
          ) : (
            <button type="button" className="m-btn m-btn--primary m-btn--block" onClick={confirm} disabled={isSubmitting} aria-busy={isSubmitting}>
              {isSubmitting ? t('common.processing') : t('transfer.confirm')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
