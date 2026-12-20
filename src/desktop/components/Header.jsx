// Top navigation header: menu toggle, breadcrumbs, search, notifications and profile dropdowns.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Dropdown from './Dropdown.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { notificationText } from '../../shared/utils/display.js';
import { formatDateTime } from '../../shared/utils/dates.js';
import { initials } from '../../shared/utils/format.js';

export default function Header({ title, breadcrumbs, onToggleSidebar, sidebarOpen, state, bank, auth, t, language, navigate }) {
  const [search, setSearch] = useState('');
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { user, notifications } = state;
  const unread = notifications.filter((item) => !item.read).length;
  const fullName = `${user.firstName} ${user.lastName}`;

  function handleSearch(event) {
    event.preventDefault();
    const term = search.trim();
    navigate(term ? `transactions?q=${encodeURIComponent(term)}` : 'transactions');
    setSearch('');
  }

  function openNotification(item, close) {
    bank.markRead(item.id);
    close();
    navigate('notifications');
  }

  return (
    <header className="d-header">
      <div className="d-header-left">
        <button type="button" className="d-icon-btn d-menu-btn" onClick={onToggleSidebar} aria-label={t('desktop.toggleMenu')} aria-expanded={sidebarOpen}>
          <Icon name="menu" size={20} />
        </button>
        <div>
          <nav aria-label={t('desktop.breadcrumb')}>
            <ol className="d-breadcrumbs">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <li key={`${crumb.label}-${index}`}>
                    {crumb.to && !isLast ? (
                      <a href={`#/${crumb.to}`}>{crumb.label}</a>
                    ) : (
                      <span aria-current={isLast ? 'page' : undefined}>{crumb.label}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
          <h1 className="d-page-title">{title}</h1>
        </div>
      </div>

      <div className="d-header-right">
        <form className="d-search" role="search" onSubmit={handleSearch}>
          <label htmlFor="d-global-search" className="visually-hidden">{t('desktop.searchLabel')}</label>
          <Icon name="search" size={18} />
          <input
            id="d-global-search"
            type="search"
            placeholder={t('desktop.searchPlaceholder')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </form>

        <Dropdown
          id="d-notifications-menu"
          buttonLabel={t('home.notificationsLabel', { count: unread })}
          buttonClassName="d-icon-btn d-header-btn"
          panelClassName="d-notif-panel"
          buttonContent={
            <>
              <Icon name="bell" size={20} />
              {unread > 0 && <span className="d-dot-badge">{unread}</span>}
            </>
          }
        >
          {(close) => (
            <>
              <div className="d-dropdown-head">
                <strong>{t('notifications.title')}</strong>
                <button type="button" className="d-link-btn" onClick={() => bank.markAllRead()} disabled={unread === 0}>
                  {t('notifications.markAll')}
                </button>
              </div>
              {notifications.length === 0 ? (
                <p className="d-dropdown-empty">{t('notifications.emptyTitle')}</p>
              ) : (
                <ul className="d-notif-mini">
                  {notifications.slice(0, 5).map((item) => {
                    const text = notificationText(item, t, language);
                    return (
                      <li key={item.id}>
                        <button type="button" className={item.read ? '' : 'is-unread'} onClick={() => openNotification(item, close)}>
                          <strong>{text.title}</strong>
                          <span>{text.body}</span>
                          <small>{formatDateTime(item.date, language)}</small>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <button type="button" className="d-dropdown-footer" onClick={() => { close(); navigate('notifications'); }}>
                {t('notifications.viewAll')}
              </button>
            </>
          )}
        </Dropdown>

        <Dropdown
          id="d-profile-menu"
          buttonLabel={t('desktop.profileMenu')}
          buttonClassName="d-profile-btn"
          panelClassName="d-profile-panel"
          buttonContent={
            <>
              <span className="d-avatar">{initials(fullName)}</span>
              <span className="d-profile-name">
                <strong>{fullName}</strong>
                <small>{user.customerNumber}</small>
              </span>
              <Icon name="chevronDown" size={16} />
            </>
          }
        >
          {(close) => (
            <ul className="d-menu-list">
              <li className="d-menu-user">
                <strong>{fullName}</strong>
                <small>{user.email}</small>
              </li>
              <li><button type="button" onClick={() => { close(); navigate('profile'); }}><Icon name="user" size={18} />{t('nav.profile')}</button></li>
              <li><button type="button" onClick={() => { close(); navigate('settings'); }}><Icon name="settings" size={18} />{t('nav.settings')}</button></li>
              <li><button type="button" onClick={() => { close(); navigate('help'); }}><Icon name="help" size={18} />{t('nav.help')}</button></li>
              <li><button type="button" className="is-danger" onClick={() => { close(); setLogoutOpen(true); }}><Icon name="logout" size={18} />{t('auth.logout')}</button></li>
            </ul>
          )}
        </Dropdown>
      </div>

      <ConfirmModal
        open={logoutOpen}
        title={t('auth.logoutTitle')}
        message={t('auth.logoutText')}
        confirmLabel={t('auth.logout')}
        cancelLabel={t('common.cancel')}
        danger
        onConfirm={() => {
          setLogoutOpen(false);
          auth.logout();
          navigate('login');
        }}
        onCancel={() => setLogoutOpen(false)}
      />
    </header>
  );
}
