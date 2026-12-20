// Page 13 – Notifications with filter, mark as read and delete.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { notificationText } from '../../shared/utils/display.js';
import { formatDateTime } from '../../shared/utils/dates.js';

const typeIcons = { transaction: 'transfer', security: 'shield', info: 'info' };
const filterOptions = ['all', 'unread', 'transaction', 'security', 'info'];

export default function NotificationsPage({ state, bank, t, language, notify }) {
  const [filter, setFilter] = useState('all');
  const { notifications } = state;
  const unread = notifications.filter((item) => !item.read).length;

  const visible = notifications.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !item.read;
    return item.type === filter;
  });

  return (
    <div className="d-page d-page--medium">
      <Panel
        id="d-notif-title"
        title={t('notifications.title')}
        subtitle={t('notifications.unread', { count: unread })}
        actions={
          <button type="button" className="d-btn d-btn--soft d-btn--sm" disabled={unread === 0} onClick={() => { bank.markAllRead(); notify(t('notifications.allReadMsg')); }}>
            <Icon name="checkCircle" size={16} /> {t('notifications.markAll')}
          </button>
        }
      >
        <div className="d-chip-row" role="radiogroup" aria-label={t('notifications.filter')}>
          {filterOptions.map((option) => (
            <button key={option} type="button" role="radio" aria-checked={filter === option} className={`d-chip ${filter === option ? 'is-active' : ''}`} onClick={() => setFilter(option)}>
              {t(`notifications.filters.${option}`)}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <EmptyState icon="bell" title={t('notifications.emptyTitle')} text={t('notifications.emptyText')} />
        ) : (
          <ul className="d-notif-list">
            {visible.map((item) => {
              const text = notificationText(item, t, language);
              return (
                <li key={item.id} className={item.read ? '' : 'is-unread'}>
                  <span className={`d-notif-icon d-notif-icon--${item.type}`}>
                    <Icon name={typeIcons[item.type] || 'bell'} size={18} />
                  </span>
                  <div className="d-notif-body">
                    <strong>{text.title}</strong>
                    <p>{text.body}</p>
                    <small>{formatDateTime(item.date, language)}</small>
                  </div>
                  <div className="d-row-actions">
                    {!item.read && (
                      <button type="button" className="d-btn d-btn--ghost d-btn--sm" onClick={() => bank.markRead(item.id)}>
                        {t('notifications.markRead')}
                      </button>
                    )}
                    <button type="button" className="d-icon-btn d-icon-btn--danger" onClick={() => bank.deleteNotification(item.id)} aria-label={t('notifications.delete')} title={t('notifications.delete')}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
