// Main entry page ("/"). Lets the user choose Mobile Banking or Internet Banking
// and recommends one version based on the current screen width.

import { useEffect, useState } from 'react';
import Icon from '../shared/components/Icon.jsx';
import { useBank } from '../shared/hooks/useBank.js';
import { usePreferences } from '../shared/hooks/usePreferences.js';
import { languages } from '../shared/translations/index.js';

const MOBILE_BREAKPOINT = 768;

function detectRecommendation() {
  const isSmallScreen = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`).matches;
  return isSmallScreen ? 'mobile' : 'desktop';
}

export default function LandingPage() {
  const { state, setPreferences } = useBank();
  const t = usePreferences(state.preferences, 'landing.pageTitle');
  const [recommended, setRecommended] = useState(detectRecommendation);
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);

  // Update the recommendation when the window is resized (event handling).
  useEffect(() => {
    function handleResize() {
      setRecommended(detectRecommendation());
      setScreenWidth(window.innerWidth);
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const options = [
    {
      id: 'mobile',
      href: '/mobile/',
      icon: 'phone',
      title: t('landing.mobileTitle'),
      text: t('landing.mobileText'),
      cta: t('landing.openMobile'),
      features: [t('landing.mobileF1'), t('landing.mobileF2'), t('landing.mobileF3')],
    },
    {
      id: 'desktop',
      href: '/desktop/',
      icon: 'grid',
      title: t('landing.desktopTitle'),
      text: t('landing.desktopText'),
      cta: t('landing.openDesktop'),
      features: [t('landing.desktopF1'), t('landing.desktopF2'), t('landing.desktopF3')],
    },
  ];

  const toggleTheme = () => setPreferences({ theme: state.preferences.theme === 'dark' ? 'light' : 'dark' });

  return (
    <div className="landing">
      <header className="landing-header">
        <a className="landing-brand" href="/" aria-label="TEB Bank">
          <img src="/images/logo.svg" alt="" width="40" height="40" />
          <span>TEB Bank</span>
        </a>
        <nav className="landing-tools" aria-label={t('landing.preferences')}>
          <label className="visually-hidden" htmlFor="landing-language">{t('settings.language')}</label>
          <select
            id="landing-language"
            value={state.preferences.language}
            onChange={(event) => setPreferences({ language: event.target.value })}
          >
            {languages.map((language) => (
              <option key={language.code} value={language.code}>{language.label}</option>
            ))}
          </select>
          <button type="button" className="icon-button" onClick={toggleTheme} aria-label={t('settings.theme')}>
            <Icon name={state.preferences.theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </nav>
      </header>

      <main className="landing-main">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero-text">
            <p className="landing-eyebrow">{t('landing.eyebrow')}</p>
            <h1 id="landing-title">{t('landing.title')}</h1>
            <p className="landing-lead">{t('landing.lead')}</p>
            <p className="landing-detect" role="status">
              <Icon name="info" size={18} />
              <span>
                {t('landing.detected', { width: screenWidth })}{' '}
                <strong>{recommended === 'mobile' ? t('landing.mobileTitle') : t('landing.desktopTitle')}</strong>
              </span>
            </p>
          </div>
          <figure className="landing-figure">
            <img src="/images/devices.svg" alt={t('landing.figureAlt')} width="520" height="340" />
            <figcaption>{t('landing.figureCaption')}</figcaption>
          </figure>
        </section>

        <section className="landing-options" aria-label={t('landing.chooseVersion')}>
          {options.map((option) => (
            <article
              key={option.id}
              className={`landing-option ${recommended === option.id ? 'is-recommended' : ''}`}
            >
              {recommended === option.id && <span className="landing-badge">{t('landing.recommended')}</span>}
              <div className="landing-option-icon">
                <Icon name={option.icon} size={26} />
              </div>
              <h2>{option.title}</h2>
              <p>{option.text}</p>
              <ul>
                {option.features.map((feature) => (
                  <li key={feature}>
                    <Icon name="check" size={16} />
                    {feature}
                  </li>
                ))}
              </ul>
              <a className="landing-button" href={option.href}>
                {option.cta}
                <Icon name="chevronRight" size={18} />
              </a>
            </article>
          ))}
        </section>

        <aside className="landing-note">
          <Icon name="shield" size={20} />
          <p>{t('landing.disclaimer')}</p>
        </aside>
      </main>

      <footer className="landing-footer">
        <p>© {new Date().getFullYear()} TEB Bank — {t('common.educationalProject')}</p>
      </footer>
    </div>
  );
}
