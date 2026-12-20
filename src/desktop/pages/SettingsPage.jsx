// Page 15 – Settings (language, theme, privacy, alerts, demo data reset).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { languages } from '../../shared/translations/index.js';

export default function SettingsPage({ state, bank, t, notify }) {
  const { preferences } = state;
  const [resetOpen, setResetOpen] = useState(false);

  const toggles = [
    { name: 'hideBalance', label: t('settings.hideBalance'), text: t('settings.hideBalanceText') },
    { name: 'pushAlerts', label: t('settings.push'), text: t('settings.pushText') },
    { name: 'emailAlerts', label: t('settings.email'), text: t('settings.emailText') },
    { name: 'smsAlerts', label: t('settings.sms'), text: t('settings.smsText') },
  ];

  function save(changes) {
    bank.setPreferences(changes);
    notify(t('settings.saved'));
  }

  return (
    <div className="d-page d-page--medium">
      <Panel id="d-set-appearance" title={t('settings.appearance')}>
        <div className="d-settings-grid">
          <fieldset className="d-fieldset">
            <legend>{t('settings.language')}</legend>
            {languages.map((item) => (
              <label key={item.code} className="d-radio-card">
                <input type="radio" name="d-language" value={item.code} checked={preferences.language === item.code} onChange={() => save({ language: item.code })} />
                <Icon name="language" size={18} />
                {item.label}
              </label>
            ))}
          </fieldset>
          <fieldset className="d-fieldset">
            <legend>{t('settings.theme')}</legend>
            {['light', 'dark'].map((theme) => (
              <label key={theme} className="d-radio-card">
                <input type="radio" name="d-theme" value={theme} checked={preferences.theme === theme} onChange={() => save({ theme })} />
                <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={18} />
                {t(`settings.themes.${theme}`)}
              </label>
            ))}
          </fieldset>
        </div>
      </Panel>

      <Panel id="d-set-alerts" title={t('settings.alerts')}>
        <div className="d-toggle-list">
          {toggles.map((item) => (
            <label key={item.name} className="d-toggle" htmlFor={`d-set-${item.name}`}>
              <span>
                <strong>{item.label}</strong>
                <small>{item.text}</small>
              </span>
              <input id={`d-set-${item.name}`} type="checkbox" role="switch" className="d-switch" checked={preferences[item.name]} onChange={(event) => save({ [item.name]: event.target.checked })} />
            </label>
          ))}
        </div>
      </Panel>

      <Panel id="d-set-data" title={t('settings.demoData')} subtitle={t('settings.demoDataText')}>
        <div className="d-danger-zone">
          <p>{t('settings.storageInfo')}</p>
          <button type="button" className="d-btn d-btn--danger-soft" onClick={() => setResetOpen(true)}>
            <Icon name="refresh" size={16} /> {t('settings.reset')}
          </button>
        </div>
      </Panel>

      <ConfirmModal
        open={resetOpen}
        title={t('settings.resetTitle')}
        message={t('settings.resetText')}
        confirmLabel={t('settings.reset')}
        cancelLabel={t('common.cancel')}
        danger
        onConfirm={() => {
          bank.resetDemo();
          setResetOpen(false);
          notify(t('settings.resetDone'));
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
