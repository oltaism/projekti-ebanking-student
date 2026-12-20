// Screen 13 – Profile (personal data, menu, logout).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import BottomSheet from '../components/BottomSheet.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import FormField from '../components/FormField.jsx';
import { initials } from '../../shared/utils/format.js';
import { formatDate } from '../../shared/utils/dates.js';

export default function ProfileScreen({ state, bank, auth, t, language, navigate, notify }) {
  const { user } = state;
  const [editOpen, setEditOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [form, setForm] = useState({ email: user.email, phone: user.phone, address: user.address, city: user.city });
  const [errors, setErrors] = useState({});
  const fullName = `${user.firstName} ${user.lastName}`;

  function openEdit() {
    setForm({ email: user.email, phone: user.phone, address: user.address, city: user.city });
    setErrors({});
    setEditOpen(true);
  }

  function handleSave(event) {
    event.preventDefault();
    const result = bank.updateProfile(form);
    if (!result.ok) {
      setErrors(result.errors || {});
      return;
    }
    notify(t('profile.saved'));
    setEditOpen(false);
  }

  function handleLogout() {
    auth.logout();
    window.location.hash = '#/welcome';
  }

  const menu = [
    { icon: 'edit', labelKey: 'profile.editInfo', action: openEdit },
    { icon: 'bell', labelKey: 'notifications.title', action: () => navigate('notifications') },
    { icon: 'users', labelKey: 'beneficiaries.title', action: () => navigate('beneficiaries') },
    { icon: 'settings', labelKey: 'settings.title', action: () => navigate('settings') },
    { icon: 'help', labelKey: 'help.title', action: () => navigate('help') },
  ];

  return (
    <div className="m-screen">
      <ScreenHeader title={t('profile.title')} />

      <section className="m-profile-card">
        <span className="m-avatar m-avatar--lg">{initials(fullName)}</span>
        <h2>{fullName}</h2>
        <p>{user.email}</p>
        <small>
          {t('profile.customerNumber')}: <span className="mono">{user.customerNumber}</span>
        </small>
      </section>

      <dl className="m-detail-list m-panel">
        <div><dt>{t('profile.phone')}</dt><dd>{user.phone}</dd></div>
        <div><dt>{t('profile.address')}</dt><dd>{user.address}, {user.city}</dd></div>
        <div><dt>{t('profile.memberSince')}</dt><dd>{formatDate(user.memberSince, language)}</dd></div>
      </dl>

      <ul className="m-menu m-panel">
        {menu.map((item) => (
          <li key={item.labelKey}>
            <button type="button" onClick={item.action}>
              <Icon name={item.icon} size={20} />
              <span>{t(item.labelKey)}</span>
              <Icon name="chevronRight" size={18} />
            </button>
          </li>
        ))}
        <li>
          <a href="/desktop/">
            <Icon name="grid" size={20} />
            <span>{t('profile.openDesktop')}</span>
            <Icon name="chevronRight" size={18} />
          </a>
        </li>
      </ul>

      <button type="button" className="m-btn m-btn--danger-soft m-btn--block" onClick={() => setLogoutOpen(true)}>
        <Icon name="logout" size={18} /> {t('auth.logout')}
      </button>

      <BottomSheet open={editOpen} title={t('profile.editInfo')} onClose={() => setEditOpen(false)} closeLabel={t('common.close')}>
        <form className="m-form" onSubmit={handleSave} noValidate>
          <FormField id="m-p-email" label={t('profile.email')} error={errors.email && t(errors.email)}>
            <input id="m-p-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </FormField>
          <FormField id="m-p-phone" label={t('profile.phone')} error={errors.phone && t(errors.phone)}>
            <input id="m-p-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
          </FormField>
          <FormField id="m-p-address" label={t('profile.address')} error={errors.address && t(errors.address)}>
            <input id="m-p-address" type="text" autoComplete="street-address" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} required />
          </FormField>
          <FormField id="m-p-city" label={t('profile.city')} error={errors.city && t(errors.city)}>
            <input id="m-p-city" type="text" autoComplete="address-level2" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} required />
          </FormField>
          <button type="submit" className="m-btn m-btn--primary m-btn--block">{t('common.save')}</button>
        </form>
      </BottomSheet>

      <ConfirmDialog
        open={logoutOpen}
        title={t('auth.logoutTitle')}
        message={t('auth.logoutText')}
        confirmLabel={t('auth.logout')}
        cancelLabel={t('common.cancel')}
        danger
        onConfirm={handleLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
}
