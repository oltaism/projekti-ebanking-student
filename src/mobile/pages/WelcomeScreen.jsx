// Screen 1 – Welcome (shown before login).

import Icon from '../../shared/components/Icon.jsx';
import { languages } from '../../shared/translations/index.js';

const features = [
  { icon: 'shield', titleKey: 'welcome.f1Title', textKey: 'welcome.f1Text' },
  { icon: 'bolt', titleKey: 'welcome.f2Title', textKey: 'welcome.f2Text' },
  { icon: 'card', titleKey: 'welcome.f3Title', textKey: 'welcome.f3Text' },
  { icon: 'chart', titleKey: 'welcome.f4Title', textKey: 'welcome.f4Text' },
];

export default function WelcomeScreen({ t, navigate, bank, language }) {
  return (
    <div className="m-welcome">
      <div className="m-welcome-top">
        <div className="m-lang-switch" role="group" aria-label={t('settings.language')}>
          {languages.map((item) => (
            <button
              key={item.code}
              type="button"
              className={language === item.code ? 'is-active' : ''}
              aria-pressed={language === item.code}
              onClick={() => bank.setPreferences({ language: item.code })}
            >
              {item.code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <header className="m-welcome-hero">
        <img src="/images/logo.svg" alt="TEB Bank" width="76" height="76" />
        <p className="m-welcome-bank">TEB BANK</p>
        <h1>{t('welcome.title')}</h1>
        <p>{t('welcome.subtitle')}</p>
      </header>

      <ul className="m-welcome-features">
        {features.map((feature) => (
          <li key={feature.icon}>
            <span>
              <Icon name={feature.icon} size={20} />
            </span>
            <strong>{t(feature.titleKey)}</strong>
            <small>{t(feature.textKey)}</small>
          </li>
        ))}
      </ul>

      <div className="m-welcome-actions">
        <button type="button" className="m-btn m-btn--primary m-btn--block" onClick={() => navigate('login')}>
          {t('auth.login')}
        </button>
        <a className="m-btn m-btn--ghost m-btn--block" href="/desktop/">
          {t('welcome.openDesktop')}
        </a>
        <a className="m-welcome-link" href="/">
          {t('welcome.backToStart')}
        </a>
      </div>
    </div>
  );
}
