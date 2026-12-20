// Page 14 – User profile (view and edit fictional personal data).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import FormField from '../components/FormField.jsx';
import { initials } from '../../shared/utils/format.js';
import { formatDate } from '../../shared/utils/dates.js';

export default function ProfilePage({ state, bank, t, language, notify, auth }) {
  const { user } = state;
  const fullName = `${user.firstName} ${user.lastName}`;
  const [form, setForm] = useState({ email: user.email, phone: user.phone, address: user.address, city: user.city });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const isChanged = ['email', 'phone', 'address', 'city'].some((name) => form[name] !== user[name]);

  function update(name, value) {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
    setFormError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = bank.updateProfile(form);
    if (!result.ok) {
      setErrors(result.errors || {});
      setFormError(t(result.errorKey));
      return;
    }
    notify(t('profile.saved'));
  }

  const loginTime = auth.session ? new Date(auth.session.loggedInAt).toISOString() : null;

  return (
    <div className="d-page d-form-layout">
      <Panel id="d-profile-form" title={t('profile.editInfo')} subtitle={t('profile.editText')}>
        <form className="d-form" onSubmit={handleSubmit} noValidate>
          {formError && <p className="d-alert d-alert--error" role="alert"><Icon name="alert" size={18} /> {formError}</p>}
          <fieldset className="d-fieldset">
            <legend>{t('profile.personal')}</legend>
            <div className="d-form-grid">
              <FormField id="d-p-first" label={t('profile.firstName')} hint={t('profile.readOnly')}>
                <input id="d-p-first" type="text" value={user.firstName} readOnly />
              </FormField>
              <FormField id="d-p-last" label={t('profile.lastName')} hint={t('profile.readOnly')}>
                <input id="d-p-last" type="text" value={user.lastName} readOnly />
              </FormField>
            </div>
          </fieldset>
          <fieldset className="d-fieldset">
            <legend>{t('profile.contact')}</legend>
            <div className="d-form-grid">
              <FormField id="d-p-email" label={t('profile.email')} error={errors.email && t(errors.email)}>
                <input id="d-p-email" type="email" autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} required />
              </FormField>
              <FormField id="d-p-phone" label={t('profile.phone')} error={errors.phone && t(errors.phone)}>
                <input id="d-p-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} required />
              </FormField>
              <FormField id="d-p-address" label={t('profile.address')} error={errors.address && t(errors.address)}>
                <input id="d-p-address" type="text" autoComplete="street-address" value={form.address} onChange={(event) => update('address', event.target.value)} required />
              </FormField>
              <FormField id="d-p-city" label={t('profile.city')} error={errors.city && t(errors.city)}>
                <input id="d-p-city" type="text" autoComplete="address-level2" value={form.city} onChange={(event) => update('city', event.target.value)} required />
              </FormField>
            </div>
          </fieldset>
          <div className="d-form-actions">
            <button type="button" className="d-btn d-btn--ghost" disabled={!isChanged} onClick={() => { setForm({ email: user.email, phone: user.phone, address: user.address, city: user.city }); setErrors({}); }}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="d-btn d-btn--primary" disabled={!isChanged}>{t('common.saveChanges')}</button>
          </div>
        </form>
      </Panel>

      <aside className="d-side-info">
        <Panel>
          <div className="d-profile-summary">
            <span className="d-avatar d-avatar--lg">{initials(fullName)}</span>
            <h2>{fullName}</h2>
            <p>{user.email}</p>
          </div>
          <dl className="d-dl">
            <dt>{t('profile.customerNumber')}</dt>
            <dd className="mono">{user.customerNumber}</dd>
            <dt>{t('profile.memberSince')}</dt>
            <dd>{formatDate(user.memberSince, language)}</dd>
            <dt>{t('profile.phone')}</dt>
            <dd>{user.phone}</dd>
            <dt>{t('profile.address')}</dt>
            <dd>{user.address}, {user.city}</dd>
            {loginTime && (
              <>
                <dt>{t('profile.lastLogin')}</dt>
                <dd>{formatDate(loginTime, language, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</dd>
              </>
            )}
          </dl>
        </Panel>
      </aside>
    </div>
  );
}
