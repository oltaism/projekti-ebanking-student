// Page 8 – Bill payments for fictional utility companies.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import FormField from '../components/FormField.jsx';
import Modal from '../components/Modal.jsx';
import ReceiptPanel from '../components/ReceiptPanel.jsx';
import { useRequestId } from '../../shared/hooks/useRequestId.js';
import { billCategories, billers, findBiller } from '../../shared/data/billers.js';
import { formatMoney, parseAmountToCents, centsToInput } from '../../shared/utils/money.js';
import { formatDate } from '../../shared/utils/dates.js';
import { accountName } from '../../shared/utils/display.js';
import { validateAmount, validateRequired } from '../../shared/utils/validation.js';

const categoryIcons = { electricity: 'bolt', water: 'droplet', internet: 'wifi', mobile: 'phone', other: 'grid' };

function initialForm(accounts, query, language) {
  const preset = findBiller(query.biller);
  return {
    category: preset ? preset.category : 'electricity',
    billerId: preset ? preset.id : '',
    customerNumber: '',
    invoiceNumber: '',
    amount: query.amount ? centsToInput(Number(query.amount), language) : '',
    accountId: accounts[0].id,
  };
}

export default function BillPaymentsPage({ state, bank, t, language, navigate, notify, query }) {
  const [form, setForm] = useState(() => initialForm(state.accounts, query, language));
  const [errors, setErrors] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedTx, setCompletedTx] = useState(null);
  const [requestId, renewRequestId] = useRequestId();

  const biller = findBiller(form.billerId);
  const account = state.accounts.find((item) => item.id === form.accountId);
  const amountCents = parseAmountToCents(form.amount);
  const upcoming = state.upcomingPayments.filter((payment) => !payment.paid);
  const recentBills = state.transactions.filter((tx) => tx.channel === 'bill' || tx.category === 'utilities').slice(0, 5);

  function update(name, value) {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  function chooseCategory(category) {
    setForm({ ...form, category, billerId: '' });
  }

  function fillFromUpcoming(payment) {
    const item = findBiller(payment.billerId);
    setForm({ ...form, category: item.category, billerId: item.id, amount: centsToInput(payment.amountCents, language) });
    setErrors({});
  }

  function handleReview(event) {
    event.preventDefault();
    const fieldErrors = {
      billerId: form.billerId ? '' : 'errors.billerRequired',
      customerNumber: validateRequired(form.customerNumber),
      invoiceNumber: validateRequired(form.invoiceNumber) || (/^[A-Za-z0-9-]{4,20}$/.test(form.invoiceNumber.trim()) ? '' : 'errors.invoiceInvalid'),
      amount: validateAmount(form.amount, account.balanceCents),
    };
    setErrors(fieldErrors);
    if (Object.values(fieldErrors).some(Boolean)) return;
    setSubmitError('');
    setReviewOpen(true);
  }

  function handleConfirm() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const result = bank.payBill({ requestId, ...form, amountCents });
    setIsSubmitting(false);
    if (!result.ok) {
      setSubmitError(t(result.errorKey));
      return;
    }
    setReviewOpen(false);
    setCompletedTx(result.transaction);
    notify(t('bills.success'));
  }

  if (completedTx) {
    return (
      <div className="d-page d-page--narrow">
        <ReceiptPanel
          tx={completedTx}
          state={state}
          t={t}
          language={language}
          onNew={() => { setForm(initialForm(state.accounts, {})); setCompletedTx(null); renewRequestId(); }}
          newLabel={t('receipt.newBill')}
          onDone={() => navigate('dashboard')}
        />
      </div>
    );
  }

  const err = (name) => (errors[name] ? t(errors[name]) : '');

  return (
    <div className="d-page d-form-layout">
      <Panel id="d-bills-title" title={t('bills.title')} subtitle={t('bills.intro')}>
        <form className="d-form" onSubmit={handleReview} noValidate>
          <fieldset className="d-fieldset">
            <legend>{t('bills.category')}</legend>
            <div className="d-category-tabs" role="radiogroup" aria-label={t('bills.category')}>
              {billCategories.map((category) => (
                <label key={category} className={form.category === category ? 'is-active' : ''}>
                  <input type="radio" name="d-bill-category" value={category} checked={form.category === category} onChange={() => chooseCategory(category)} className="visually-hidden" />
                  <Icon name={categoryIcons[category]} size={20} />
                  {t(`bills.categories.${category}`)}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="d-fieldset">
            <legend>{t('bills.stepDetails')}</legend>
            <div className="d-form-grid">
              <FormField id="d-biller" label={t('bills.company')} error={err('billerId')}>
                <select id="d-biller" value={form.billerId} onChange={(event) => update('billerId', event.target.value)}>
                  <option value="">{t('bills.chooseCompany')}</option>
                  {billers.filter((item) => item.category === form.category).map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField id="d-bill-account" label={t('transfer.fromAccount')}>
                <select id="d-bill-account" value={form.accountId} onChange={(event) => update('accountId', event.target.value)}>
                  {state.accounts.map((item) => (
                    <option key={item.id} value={item.id}>{accountName(item, t)} – {formatMoney(item.balanceCents, language)}</option>
                  ))}
                </select>
              </FormField>
              <FormField id="d-customer" label={t('bills.customerNumber')} error={err('customerNumber')} hint={t('bills.customerHint')}>
                <input id="d-customer" type="text" inputMode="numeric" value={form.customerNumber} onChange={(event) => update('customerNumber', event.target.value)} required />
              </FormField>
              <FormField id="d-invoice" label={t('bills.invoiceNumber')} error={err('invoiceNumber')} hint={t('bills.invoiceHint')}>
                <input id="d-invoice" type="text" className="mono" placeholder="INV-2026-001" value={form.invoiceNumber} onChange={(event) => update('invoiceNumber', event.target.value)} required />
              </FormField>
              <FormField id="d-bill-amount" label={`${t('transfer.amount')} (EUR)`} error={err('amount')}>
                <input id="d-bill-amount" type="text" inputMode="decimal" placeholder="0,00" value={form.amount} onChange={(event) => update('amount', event.target.value)} required />
              </FormField>
            </div>
          </fieldset>

          <div className="d-form-actions">
            <button type="submit" className="d-btn d-btn--primary">
              {t('transferDesktop.review')} <Icon name="chevronRight" size={16} />
            </button>
          </div>
        </form>
      </Panel>

      <aside className="d-side-info">
        <Panel id="d-bills-upcoming" title={t('payments.upcoming')}>
          {upcoming.length === 0 ? (
            <p className="d-muted">{t('payments.noUpcoming')}</p>
          ) : (
            <ul className="d-upcoming d-upcoming--compact">
              {upcoming.map((payment) => {
                const item = findBiller(payment.billerId);
                return (
                  <li key={payment.id}>
                    <span className="d-upcoming-text">
                      <strong>{item.name}</strong>
                      <small>{t('bills.dueOn', { date: formatDate(payment.dueDate, language) })}</small>
                    </span>
                    <strong className="amount">{formatMoney(payment.amountCents, language)}</strong>
                    <button type="button" className="d-btn d-btn--soft d-btn--sm" onClick={() => fillFromUpcoming(payment)}>
                      {t('bills.useThis')}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <Panel id="d-bills-recent" title={t('bills.recent')}>
          <ul className="d-mini-list">
            {recentBills.map((tx) => (
              <li key={tx.id}>
                <span>{tx.name}<small className="d-block">{formatDate(tx.date, language)}</small></span>
                <strong className="amount">{formatMoney(tx.amountCents, language)}</strong>
              </li>
            ))}
          </ul>
        </Panel>
      </aside>

      <Modal
        open={reviewOpen}
        title={t('bills.stepReview')}
        onClose={() => setReviewOpen(false)}
        closeLabel={t('common.close')}
        footer={
          <>
            <button type="button" className="d-btn d-btn--ghost" onClick={() => setReviewOpen(false)}>{t('common.edit')}</button>
            <button type="button" className="d-btn d-btn--primary" onClick={handleConfirm} disabled={isSubmitting}>
              {isSubmitting ? t('common.processing') : t('bills.confirm')}
            </button>
          </>
        }
      >
        <p className="d-review-amount amount">{formatMoney(amountCents || 0, language)}</p>
        {biller && (
          <dl className="d-dl">
            <dt>{t('bills.company')}</dt>
            <dd>{biller.name}</dd>
            <dt>{t('bills.category')}</dt>
            <dd>{t(`bills.categories.${biller.category}`)}</dd>
            <dt>{t('bills.customerNumber')}</dt>
            <dd className="mono">{form.customerNumber}</dd>
            <dt>{t('bills.invoiceNumber')}</dt>
            <dd className="mono">{form.invoiceNumber}</dd>
            <dt>{t('transfer.from')}</dt>
            <dd>{accountName(account, t)}</dd>
            <dt>{t('transfer.balanceAfter')}</dt>
            <dd className="amount">{formatMoney(account.balanceCents - (amountCents || 0), language)}</dd>
          </dl>
        )}
        {submitError && <p className="d-alert d-alert--error" role="alert"><Icon name="alert" size={18} /> {submitError}</p>}
      </Modal>
    </div>
  );
}
