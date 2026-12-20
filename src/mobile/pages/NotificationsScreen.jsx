// Screen 11 – Notifications.

import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { notificationText } from '../../shared/utils/display.js';
import { formatDateTime } from '../../shared/utils/dates.js';

const typeIcons = { transaction: 'transfer', security: 'shield', info: 'info' };

export default function NotificationsScreen({ state, bank, t, language, goBack, notify }) {
  const { notifications } = state;
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div className="m-screen">
      <ScreenHeader title={t('notifications.title')} onBack={() => goBack('home')} backLabel={t('common.back')}>
        <button
          type="button"
          className="m-icon-btn"
          onClick={() => {
            bank.markAllRead();
            notify(t('notifications.allReadMsg'));
          }}
          disabled={unreadCount === 0}
          aria-label={t('notifications.markAll')}
          title={t('notifications.markAll')}
        >
          <Icon name="checkCircle" size={22} />
        </button>
      </ScreenHeader>

      <p className="m-result-count">{t('notifications.unread', { count: unreadCount })}</p>

      {notifications.length === 0 ? (
        <EmptyState icon="bell" title={t('notifications.emptyTitle')} text={t('notifications.emptyText')} />
      ) : (
        <ul className="m-notification-list">
          {notifications.map((item) => {
            const text = notificationText(item, t, language);
            return (
              <li key={item.id} className={item.read ? '' : 'is-unread'}>
                <button type="button" className="m-notification" onClick={() => bank.markRead(item.id)} aria-label={`${text.title}. ${item.read ? '' : t('notifications.markRead')}`}>
                  <span className={`m-notification-icon m-notification-icon--${item.type}`}>
                    <Icon name={typeIcons[item.type] || 'bell'} size={18} />
                  </span>
                  <span className="m-notification-text">
                    <strong>{text.title}</strong>
                    <span>{text.body}</span>
                    <small>{formatDateTime(item.date, language)}</small>
                  </span>
                  {!item.read && <span className="m-unread-dot" aria-hidden="true" />}
                </button>
                <button type="button" className="m-icon-btn m-notification-delete" onClick={() => bank.deleteNotification(item.id)} aria-label={t('notifications.delete')}>
                  <Icon name="trash" size={18} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
