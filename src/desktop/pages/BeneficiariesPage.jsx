// Page 9 – Saved beneficiaries (table + add form).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import FormField from '../components/FormField.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { groupIban, initials } from '../../shared/utils/format.js';
import { validateIban, validateRequired } from '../../shared/utils/validation.js';

const emptyForm = { name: '', iban: '', bank: '' };

export default function BeneficiariesPage({ state, bank, t, navigate, notify }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const term = search.trim().toLowerCase();
  const list = state.beneficiaries.filter(
    (item) => !term || item.name.toLowerCase().includes(term) || item.bank.toLowerCase().includes(term) || item.iban.toLowerCase().replace(/\s/g, '').includes(term.replace(/\s/g, ''))
  );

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
  }

  function handleDelete() {
    bank.removeBeneficiary(toDelete.id);
    notify(t('beneficiaries.removed', { name: toDelete.name }));
    setToDelete(null);
  }

  return (
    <div className="d-page d-form-layout d-form-layout--wide">
      <Panel
        id="d-ben-list"
        title={t('beneficiaries.title')}
        subtitle={t('beneficiaries.count', { count: state.beneficiaries.length })}
        actions={
          <div className="d-input-icon d-input-icon--sm">
            <Icon name="search" size={16} />
            <label htmlFor="d-ben-search" className="visually-hidden">{t('beneficiaries.search')}</label>
            <input id="d-ben-search" type="search" placeholder={t('beneficiaries.search')} value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
        }
      >
        {list.length === 0 ? (
          <EmptyState icon="users" title={t('beneficiaries.emptyTitle')} text={t('beneficiaries.emptyText')} />
        ) : (
          <div className="d-table-wrap">
            <table className="d-table">
              <caption className="visually-hidden">{t('beneficiaries.title')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('beneficiaries.name')}</th>
                  <th scope="col">{t('beneficiaries.iban')}</th>
                  <th scope="col">{t('beneficiaries.bank')}</th>
                  <th scope="col" className="is-right">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {list.map((item) => (
                  <tr key={item.id}>
                    <th scope="row">
                      <span className="d-person">
                        <span className="d-avatar d-avatar--sm">{initials(item.name)}</span>
                        {item.name}
                        {item.favorite && <Icon name="star" size={14} className="d-star" label={t('beneficiaries.favorite')} />}
                      </span>
                    </th>
                    <td className="mono">{groupIban(item.iban)}</td>
                    <td>{item.bank}</td>
                    <td className="is-right">
                      <div className="d-row-actions">
                        <button type="button" className="d-btn d-btn--soft d-btn--sm" onClick={() => navigate(`transfer-domestic?beneficiary=${item.id}`)}>
                          <Icon name="transfer" size={15} /> {t('beneficiaries.send')}
                        </button>
                        <button type="button" className={`d-icon-btn ${item.favorite ? 'is-favorite' : ''}`} onClick={() => bank.toggleFavorite(item.id)} aria-pressed={item.favorite} aria-label={t('beneficiaries.favorite')} title={t('beneficiaries.favorite')}>
                          <Icon name="star" size={16} />
                        </button>
                        <button type="button" className="d-icon-btn d-icon-btn--danger" onClick={() => setToDelete(item)} aria-label={t('beneficiaries.remove', { name: item.name })} title={t('common.delete')}>
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <aside className="d-side-info">
        <Panel id="d-ben-add" title={t('beneficiaries.add')}>
          <form className="d-form" onSubmit={handleAdd} noValidate>
            {errors.form && <p className="d-alert d-alert--error" role="alert"><Icon name="alert" size={18} /> {t(errors.form)}</p>}
            <FormField id="d-b-name" label={t('beneficiaries.name')} error={errors.name && t(errors.name)}>
              <input id="d-b-name" type="text" value={form.name} onChange={(event) => update('name', event.target.value)} required />
            </FormField>
            <FormField id="d-b-iban" label={t('beneficiaries.iban')} error={errors.iban && t(errors.iban)} hint={t('beneficiaries.ibanHint')}>
              <input id="d-b-iban" type="text" className="mono" placeholder="XK05 0000 0000 0000 0000" value={form.iban} onChange={(event) => update('iban', event.target.value)} required />
            </FormField>
            <FormField id="d-b-bank" label={t('beneficiaries.bankOptional')}>
              <input id="d-b-bank" type="text" value={form.bank} onChange={(event) => update('bank', event.target.value)} />
            </FormField>
            <button type="submit" className="d-btn d-btn--primary d-btn--block">
              <Icon name="plus" size={16} /> {t('beneficiaries.save')}
            </button>
          </form>
        </Panel>
      </aside>

      <ConfirmModal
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
