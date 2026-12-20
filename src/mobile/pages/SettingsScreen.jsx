// Screen 14 – Settings (language, theme, privacy, alerts, reset demo data).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import Switch from '../components/Switch.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { languages } from '../../shared/translations/index.js';

export default function SettingsScreen({ state, bank, t, goBack, notify }) {
  const { preferences } = state;
  const [resetOpen, setResetOpen] = useState(false);

  function setPreference(name, value) {
    bank.setPreferences({ [name]: value });
  }

  function handleReset() {
    bank.resetDemo();
    setResetOpen(false);
    notify(t('settings.resetDone'));
  }

  return (
    <div className="m-screen">
      <ScreenHeader title={t('settings.title')} onBack={() => goBack('profile')} backLabel={t('common.back')} />

      <section className="m-section m-panel" aria-labelledby="m-s-appearance">
        <h2 id="m-s-appearance" className="m-panel-title">{t('settings.appearance')}</h2>
        <fieldset className="m-fieldset m-fieldset--inline">
          <legend>{t('settings.language')}</legend>
          <div className="m-segmented m-segmented--compact">
            {languages.map((item) => (
              <label key={item.code} className={preferences.language === item.code ? 'is-active' : ''}>
                <input type="radio" name="m-language" value={item.code} checked={preferences.language === item.code} onChange={() => setPreference('language', item.code)} className="visually-hidden" />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>
        <Switch
          id="m-dark"
          icon={<span className="m-switch-icon"><Icon name="moon" size={18} /></span>}
          label={t('settings.darkMode')}
          description={t('settings.darkModeText')}
          checked={preferences.theme === 'dark'}
          onChange={(value) => setPreference('theme', value ? 'dark' : 'light')}
        />
        <Switch
          id="m-hide-balance"
          icon={<span className="m-switch-icon"><Icon name="eyeOff" size={18} /></span>}
          label={t('settings.hideBalance')}
          description={t('settings.hideBalanceText')}
          checked={preferences.hideBalance}
          onChange={(value) => setPreference('hideBalance', value)}
        />
      </section>

      <section className="m-section m-panel" aria-labelledby="m-s-alerts">
        <h2 id="m-s-alerts" className="m-panel-title">{t('settings.alerts')}</h2>
        <Switch id="m-push" label={t('settings.push')} description={t('settings.pushText')} checked={preferences.pushAlerts} onChange={(value) => setPreference('pushAlerts', value)} />
        <Switch id="m-email" label={t('settings.email')} description={t('settings.emailText')} checked={preferences.emailAlerts} onChange={(value) => setPreference('emailAlerts', value)} />
        <Switch id="m-sms" label={t('settings.sms')} description={t('settings.smsText')} checked={preferences.smsAlerts} onChange={(value) => setPreference('smsAlerts', value)} />
      </section>

      <section className="m-section m-panel" aria-labelledby="m-s-data">
        <h2 id="m-s-data" className="m-panel-title">{t('settings.demoData')}</h2>
        <p className="m-panel-text">{t('settings.demoDataText')}</p>
        <button type="button" className="m-btn m-btn--danger-soft m-btn--block" onClick={() => setResetOpen(true)}>
          <Icon name="refresh" size={18} /> {t('settings.reset')}
        </button>
      </section>

      <p className="m-version">TEB Mobile Banking · v1.0 · {t('common.educationalProject')}</p>

      <ConfirmDialog
        open={resetOpen}
        title={t('settings.resetTitle')}
        message={t('settings.resetText')}
        confirmLabel={t('settings.reset')}
        cancelLabel={t('common.cancel')}
        danger
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
