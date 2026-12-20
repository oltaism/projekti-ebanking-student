// Screen 2 – Login (demonstration authentication only).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import FormField from '../components/FormField.jsx';
import { DEMO_CREDENTIALS } from '../../shared/services/auth.js';

export default function LoginScreen({ t, auth, navigate, notify }) {
  // Controlled form: React state is the single source of truth for the inputs.
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '', form: '' });
  }

  function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    const result = auth.login(form.username, form.password);
    if (result.ok) {
      notify(t('auth.welcomeBack'));
      navigate('home');
    } else {
      setErrors(result.errors);
    }
  }

  function fillDemo() {
    setForm({ username: DEMO_CREDENTIALS.username, password: DEMO_CREDENTIALS.password });
    setErrors({});
  }

  return (
    <div className="m-login">
      <button type="button" className="m-icon-btn m-login-back" onClick={() => navigate('welcome')} aria-label={t('common.back')}>
        <Icon name="chevronLeft" size={22} />
      </button>

      <header className="m-login-header">
        <img src="/images/logo.svg" alt="" width="56" height="56" />
        <h1>{t('auth.title')}</h1>
        <p>{t('auth.subtitle')}</p>
      </header>

      <form className="m-login-form" onSubmit={handleSubmit} noValidate>
        {errors.form && (
          <p className="m-alert m-alert--error" role="alert">
            <Icon name="alert" size={18} /> {t(errors.form)}
          </p>
        )}

        <FormField id="m-username" label={t('auth.username')} error={errors.username && t(errors.username)}>
          <input
            id="m-username"
            name="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            value={form.username}
            onChange={handleChange}
            aria-invalid={Boolean(errors.username)}
            required
          />
        </FormField>

        <FormField id="m-password" label={t('auth.password')} error={errors.password && t(errors.password)}>
          <div className="m-input-group">
            <input
              id="m-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
              minLength={6}
              required
            />
            <button
              type="button"
              className="m-input-addon"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              aria-pressed={showPassword}
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
            </button>
          </div>
        </FormField>

        <button type="submit" className="m-btn m-btn--primary m-btn--block">
          {t('auth.login')}
        </button>
      </form>

      <aside className="m-demo-box" aria-labelledby="m-demo-title">
        <h2 id="m-demo-title">
          <Icon name="info" size={18} /> {t('auth.demoTitle')}
        </h2>
        <dl>
          <div>
            <dt>{t('auth.username')}</dt>
            <dd className="mono">{DEMO_CREDENTIALS.username}</dd>
          </div>
          <div>
            <dt>{t('auth.password')}</dt>
            <dd className="mono">{DEMO_CREDENTIALS.password}</dd>
          </div>
        </dl>
        <button type="button" className="m-btn m-btn--soft m-btn--sm" onClick={fillDemo}>
          {t('auth.fillDemo')}
        </button>
        <p>{t('auth.demoWarning')}</p>
      </aside>
    </div>
  );
}
