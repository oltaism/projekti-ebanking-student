// Page 16 – Help and support (FAQ search, contact options, support form).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import FormField from '../components/FormField.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { validateEmail } from '../../shared/utils/validation.js';

const faqKeys = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
const topics = ['cards', 'transfers', 'account', 'other'];

export default function HelpPage({ state, t, notify }) {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ email: state.user.email, topic: 'cards', subject: '', message: '', urgent: false });
  const [errors, setErrors] = useState({});

  const term = search.trim().toLowerCase();
  const faqs = faqKeys.filter((key) => !term || `${t(`help.faqs.${key}.q`)} ${t(`help.faqs.${key}.a`)}`.toLowerCase().includes(term));

  function update(name, value) {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const fieldErrors = {
      email: validateEmail(form.email),
      subject: form.subject.trim() ? '' : 'errors.required',
      message: form.message.trim().length >= 10 ? '' : 'errors.messageShort',
    };
    setErrors(fieldErrors);
    if (Object.values(fieldErrors).some(Boolean)) return;
    notify(t('help.sent'));
    setForm({ ...form, subject: '', message: '', urgent: false });
  }

  return (
    <div className="d-page">
      <div className="d-contact-cards">
        <a href="tel:+38338000000" className="d-contact-card">
          <Icon name="phone" size={22} />
          <strong>{t('help.call')}</strong>
          <span>+383 38 000 000</span>
          <small>{t('help.hours')}</small>
        </a>
        <a href="mailto:ndihma@teb-demo.example" className="d-contact-card">
          <Icon name="mail" size={22} />
          <strong>{t('help.emailUs')}</strong>
          <span>ndihma@teb-demo.example</span>
          <small>{t('help.replyTime')}</small>
        </a>
        <div className="d-contact-card">
          <Icon name="mapPin" size={22} />
          <strong>{t('help.visit')}</strong>
          <span>Rr. Demo 1, Prishtinë</span>
          <small>{t('help.branchHours')}</small>
        </div>
      </div>

      <div className="d-two-col d-two-col--wide-left">
        <Panel
          id="d-faq"
          title={t('help.faq')}
          actions={
            <div className="d-input-icon d-input-icon--sm">
              <Icon name="search" size={16} />
              <label htmlFor="d-faq-search" className="visually-hidden">{t('help.searchFaq')}</label>
              <input id="d-faq-search" type="search" placeholder={t('help.searchFaq')} value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
          }
        >
          {faqs.length === 0 ? (
            <EmptyState icon="search" title={t('help.noResults')} />
          ) : (
            <div className="d-faq">
              {faqs.map((key) => (
                <details key={key}>
                  <summary>
                    {t(`help.faqs.${key}.q`)}
                    <Icon name="chevronDown" size={16} />
                  </summary>
                  <p>{t(`help.faqs.${key}.a`)}</p>
                </details>
              ))}
            </div>
          )}
        </Panel>

        <Panel id="d-support" title={t('help.contactForm')} subtitle={t('help.contactText')}>
          <form className="d-form" onSubmit={handleSubmit} noValidate>
            <FormField id="d-h-email" label={t('profile.email')} error={errors.email && t(errors.email)}>
              <input id="d-h-email" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required />
            </FormField>
            <FormField id="d-h-topic" label={t('help.topic')}>
              <select id="d-h-topic" value={form.topic} onChange={(event) => update('topic', event.target.value)}>
                {topics.map((topic) => (
                  <option key={topic} value={topic}>{t(`help.topics.${topic}`)}</option>
                ))}
              </select>
            </FormField>
            <FormField id="d-h-subject" label={t('help.subject')} error={errors.subject && t(errors.subject)}>
              <input id="d-h-subject" type="text" maxLength={80} value={form.subject} onChange={(event) => update('subject', event.target.value)} required />
            </FormField>
            <FormField id="d-h-message" label={t('help.message')} error={errors.message && t(errors.message)}>
              <textarea id="d-h-message" rows={5} maxLength={600} value={form.message} onChange={(event) => update('message', event.target.value)} required />
            </FormField>
            <label className="d-checkbox">
              <input type="checkbox" checked={form.urgent} onChange={(event) => update('urgent', event.target.checked)} />
              {t('help.urgent')}
            </label>
            <button type="submit" className="d-btn d-btn--primary">
              <Icon name="mail" size={16} /> {t('help.send')}
            </button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
