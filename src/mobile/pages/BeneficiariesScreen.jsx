// Screen 12 – Saved beneficiaries (add, remove, favourite, send money).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import BottomSheet from '../components/BottomSheet.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FormField from '../components/FormField.jsx';
import { initials, groupIban } from '../../shared/utils/format.js';
import { validateIban, validateRequired } from '../../shared/utils/validation.js';

const emptyForm = { name: '', iban: '', bank: '' };

export default function BeneficiariesScreen({ state, bank, t, navigate, goBack, notify }) {
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);

  const term = search.trim().toLowerCase();
  const list = state.beneficiaries
    .filter((item) => !term || item.name.toLowerCase().includes(term) || item.bank.toLowerCase().includes(term))
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name));

  function update(name, value) {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '', form: '' });
  }

  function handleAdd(event) {
    event.preventDefault();
    const fieldErrors = { name: validateRequired(form.name), iban: validateIban(form.iban) };
    if (fieldErrors.name || fieldErrors.iban) {
      setErrors(fieldErrors);
      return;
    }
    const result = bank.addBeneficiary(form);
    if (!result.ok) {
      setErrors({ form: result.errorKey });
      return;
    }
    notify(t('beneficiaries.added', { name: result.beneficiary.name }));
    setForm(emptyForm);
    setSheetOpen(false);
  }

  function handleDelete() {
    bank.removeBeneficiary(toDelete.id);
    notify(t('beneficiaries.removed', { name: toDelete.name }));
    setToDelete(null);
  }

  return (
    <div className="m-screen">
      <ScreenHeader title={t('beneficiaries.title')} onBack={() => goBack('payments')} backLabel={t('common.back')}>
        <button type="button" className="m-icon-btn" onClick={() => setSheetOpen(true)} aria-label={t('beneficiaries.add')}>
          <Icon name="plus" size={22} />
        </button>
      </ScreenHeader>

      <label className="m-search" htmlFor="m-ben-search">
        <Icon name="search" size={18} />
        <span className="visually-hidden">{t('beneficiaries.search')}</span>
        <input id="m-ben-search" type="search" placeholder={t('beneficiaries.search')} value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>

      {list.length === 0 ? (
        <EmptyState icon="users" title={t('beneficiaries.emptyTitle')} text={t('beneficiaries.emptyText')}>
          <button type="button" className="m-btn m-btn--primary m-btn--sm" onClick={() => setSheetOpen(true)}>
            {t('beneficiaries.add')}
          </button>
        </EmptyState>
      ) : (
        <ul className="m-beneficiary-list">
          {list.map((item) => (
            <li key={item.id} className="m-beneficiary">
              <span className="m-avatar">{initials(item.name)}</span>
              <span className="m-beneficiary-text">
                <strong>{item.name}</strong>
                <small>{item.bank}</small>
                <small className="mono">{groupIban(item.iban)}</small>
              </span>
              <span className="m-beneficiary-actions">
                <button
                  type="button"
                  className={`m-icon-btn ${item.favorite ? 'is-favorite' : ''}`}
                  onClick={() => bank.toggleFavorite(item.id)}
                  aria-pressed={item.favorite}
                  aria-label={t('beneficiaries.favorite')}
                >
                  <Icon name="star" size={18} />
                </button>
                <button type="button" className="m-icon-btn" onClick={() => setToDelete(item)} aria-label={t('beneficiaries.remove', { name: item.name })}>
                  <Icon name="trash" size={18} />
                </button>
              </span>
              <button type="button" className="m-btn m-btn--soft m-btn--sm m-beneficiary-send" onClick={() => navigate(`transfer?beneficiary=${item.id}`)}>
                <Icon name="transfer" size={16} /> {t('beneficiaries.send')}
              </button>
            </li>
          ))}
        </ul>
      )}

      <BottomSheet open={sheetOpen} title={t('beneficiaries.add')} onClose={() => setSheetOpen(false)} closeLabel={t('common.close')}>
        <form className="m-form" onSubmit={handleAdd} noValidate>
          {errors.form && <p className="m-alert m-alert--error" role="alert"><Icon name="alert" size={18} /> {t(errors.form)}</p>}
          <FormField id="m-b-name" label={t('beneficiaries.name')} error={errors.name && t(errors.name)}>
            <input id="m-b-name" type="text" value={form.name} onChange={(event) => update('name', event.target.value)} required />
          </FormField>
          <FormField id="m-b-iban" label={t('beneficiaries.iban')} error={errors.iban && t(errors.iban)} hint={t('beneficiaries.ibanHint')}>
            <input id="m-b-iban" type="text" className="mono" autoCapitalize="characters" placeholder="XK05 0000 0000 0000 0000" value={form.iban} onChange={(event) => update('iban', event.target.value)} required />
          </FormField>
          <FormField id="m-b-bank" label={t('beneficiaries.bankOptional')}>
            <input id="m-b-bank" type="text" value={form.bank} onChange={(event) => update('bank', event.target.value)} />
          </FormField>
          <button type="submit" className="m-btn m-btn--primary m-btn--block">{t('beneficiaries.save')}</button>
        </form>
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={t('beneficiaries.removeTitle')}
        message={toDelete ? t('beneficiaries.removeText', { name: toDelete.name }) : ''}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        danger
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
