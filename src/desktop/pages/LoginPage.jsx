// Page 1 – Internet Banking login (demonstration authentication only).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import FormField from '../components/FormField.jsx';
import { DEMO_CREDENTIALS } from '../../shared/services/auth.js';
import { languages } from '../../shared/translations/index.js';

export default function LoginPage({ t, auth, bank, language, navigate, notify }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setErrors({});
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = auth.login(form.username, form.password);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    notify(t('auth.welcomeBack'));
    navigate('dashboard');
  }

  return (
    <div className="d-login">
      <section className="d-login-brand" aria-labelledby="d-login-brand-title">
        <a className="d-brand d-brand--light" href="/">
          <img src="/images/logo.svg" alt="" width="40" height="40" />
          <span>
            <strong>TEB Bank</strong>
            <small>{t('desktop.portal')}</small>
          </span>
        </a>
        <div className="d-login-brand-text">
          <h2 id="d-login-brand-title">{t('desktop.loginHeadline')}</h2>
          <p>{t('desktop.loginText')}</p>
          <ul>
            <li><Icon name="chart" size={18} /> {t('desktop.loginF1')}</li>
            <li><Icon name="file" size={18} /> {t('desktop.loginF2')}</li>
            <li><Icon name="shield" size={18} /> {t('desktop.loginF3')}</li>
          </ul>
        </div>
        <p className="d-login-brand-foot">{t('common.educationalProject')}</p>
      </section>

      <main className="d-login-main">
        <div className="d-login-tools">
          <label htmlFor="d-login-lang" className="visually-hidden">{t('settings.language')}</label>
          <select id="d-login-lang" value={language} onChange={(event) => bank.setPreferences({ language: event.target.value })}>
            {languages.map((item) => (
              <option key={item.code} value={item.code}>{item.label}</option>
            ))}
          </select>
        </div>

        <div className="d-login-card">
          <h1>{t('auth.title')}</h1>
          <p className="d-login-sub">{t('desktop.loginSub')}</p>

          <form onSubmit={handleSubmit} noValidate className="d-form">
            {errors.form && (
              <p className="d-alert d-alert--error" role="alert">
                <Icon name="alert" size={18} /> {t(errors.form)}
              </p>
            )}
            <FormField id="d-username" label={t('auth.username')} error={errors.username && t(errors.username)}>
              <input id="d-username" name="username" type="text" autoComplete="username" value={form.username} onChange={handleChange} required aria-invalid={Boolean(errors.username)} />
            </FormField>
            <FormField id="d-password" label={t('auth.password')} error={errors.password && t(errors.password)}>
              <div className="d-input-group">
                <input
                  id="d-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  aria-invalid={Boolean(errors.password)}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')} aria-pressed={showPassword}>
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                </button>
              </div>
            </FormField>
            <button type="submit" className="d-btn d-btn--primary d-btn--block d-btn--lg">{t('auth.login')}</button>
          </form>

          <aside className="d-demo" aria-labelledby="d-demo-title">
            <div>
              <h2 id="d-demo-title"><Icon name="info" size={16} /> {t('auth.demoTitle')}</h2>
              <p>
                {t('auth.username')}: <code>{DEMO_CREDENTIALS.username}</code> · {t('auth.password')}: <code>{DEMO_CREDENTIALS.password}</code>
              </p>
            </div>
            <button type="button" className="d-btn d-btn--soft d-btn--sm" onClick={() => { setForm({ ...DEMO_CREDENTIALS }); setErrors({}); }}>
              {t('auth.fillDemo')}
            </button>
          </aside>
          <p className="d-login-warning">{t('auth.demoWarning')}</p>
          <p className="d-login-switch">
            <a href="/mobile/">{t('desktop.openMobile')}</a> · <a href="/">{t('welcome.backToStart')}</a>
          </p>
        </div>
      </main>
    </div>
  );
}
