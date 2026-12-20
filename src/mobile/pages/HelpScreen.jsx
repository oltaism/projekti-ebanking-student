// Screen 15 – Help and support (FAQ + contact form).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import FormField from '../components/FormField.jsx';

const faqKeys = ['q1', 'q2', 'q3', 'q4', 'q5'];
const topics = ['cards', 'transfers', 'account', 'other'];

export default function HelpScreen({ t, goBack, notify }) {
  const [form, setForm] = useState({ topic: 'cards', message: '' });
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (form.message.trim().length < 10) {
      setError(t('errors.messageShort'));
      return;
    }
    notify(t('help.sent'));
    setForm({ topic: 'cards', message: '' });
    setError('');
  }

  return (
    <div className="m-screen">
      <ScreenHeader title={t('help.title')} onBack={() => goBack('profile')} backLabel={t('common.back')} />

      <ul className="m-contact-grid">
        <li>
          <a href="tel:+38338000000">
            <Icon name="phone" size={22} />
            <strong>{t('help.call')}</strong>
            <small>+383 38 000 000</small>
          </a>
        </li>
        <li>
          <a href="mailto:ndihma@teb-demo.example">
            <Icon name="mail" size={22} />
            <strong>{t('help.emailUs')}</strong>
            <small>ndihma@teb-demo.example</small>
          </a>
        </li>
      </ul>

      <section className="m-section" aria-labelledby="m-faq-title">
        <h2 id="m-faq-title" className="m-section-title">{t('help.faq')}</h2>
        <div className="m-faq m-panel">
          {faqKeys.map((key) => (
            <details key={key}>
              <summary>
                {t(`help.faqs.${key}.q`)}
                <Icon name="chevronDown" size={18} />
              </summary>
              <p>{t(`help.faqs.${key}.a`)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="m-section m-panel" aria-labelledby="m-contact-title">
        <h2 id="m-contact-title" className="m-panel-title">{t('help.contactForm')}</h2>
        <form className="m-form" onSubmit={handleSubmit} noValidate>
          <div className="m-field">
            <label htmlFor="m-h-topic">{t('help.topic')}</label>
            <select id="m-h-topic" value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })}>
              {topics.map((topic) => (
                <option key={topic} value={topic}>{t(`help.topics.${topic}`)}</option>
              ))}
            </select>
          </div>
          <FormField id="m-h-message" label={t('help.message')} error={error}>
            <textarea id="m-h-message" rows={4} maxLength={500} value={form.message} onChange={(event) => { setForm({ ...form, message: event.target.value }); setError(''); }} required />
          </FormField>
          <button type="submit" className="m-btn m-btn--primary m-btn--block">{t('help.send')}</button>
        </form>
      </section>
    </div>
  );
}
