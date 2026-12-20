// Persistent left sidebar navigation of the Internet Banking portal.

import Icon from '../../shared/components/Icon.jsx';

const groups = [
  {
    titleKey: 'nav.groupOverview',
    items: [
      { id: 'dashboard', icon: 'home', labelKey: 'nav.dashboard' },
      { id: 'accounts', icon: 'wallet', labelKey: 'nav.accounts' },
      { id: 'transactions', icon: 'receipt', labelKey: 'nav.transactions' },
      { id: 'analytics', icon: 'chart', labelKey: 'nav.analytics' },
      { id: 'statements', icon: 'file', labelKey: 'nav.statements' },
    ],
  },
  {
    titleKey: 'nav.groupPayments',
    items: [
      { id: 'transfer-domestic', icon: 'transfer', labelKey: 'nav.domesticTransfer' },
      { id: 'transfer-internal', icon: 'repeat', labelKey: 'nav.internalTransfer' },
      { id: 'bills', icon: 'bolt', labelKey: 'nav.bills' },
      { id: 'beneficiaries', icon: 'users', labelKey: 'nav.beneficiaries' },
    ],
  },
  {
    titleKey: 'nav.groupCards',
    items: [{ id: 'cards', icon: 'card', labelKey: 'nav.cards' }],
  },
  {
    titleKey: 'nav.groupAccount',
    items: [
      { id: 'notifications', icon: 'bell', labelKey: 'nav.notifications' },
      { id: 'profile', icon: 'user', labelKey: 'nav.profile' },
      { id: 'settings', icon: 'settings', labelKey: 'nav.settings' },
      { id: 'help', icon: 'help', labelKey: 'nav.help' },
    ],
  },
];

export default function Sidebar({ active, state, t, navigate, onNavigate }) {
  const unread = state.notifications.filter((item) => !item.read).length;

  function go(id) {
    navigate(id);
    onNavigate();
  }

  return (
    <aside className="d-sidebar" aria-label={t('nav.main')}>
      <a className="d-brand" href="#/dashboard" onClick={onNavigate}>
        <img src="/images/logo.svg" alt="" width="36" height="36" />
        <span>
          <strong>TEB Bank</strong>
          <small>{t('desktop.portal')}</small>
        </span>
      </a>

      <nav className="d-nav">
        {groups.map((group) => (
          <div key={group.titleKey} className="d-nav-group">
            <p className="d-nav-title">{t(group.titleKey)}</p>
            <ul>
              {group.items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={active === item.id ? 'is-active' : ''}
                    aria-current={active === item.id ? 'page' : undefined}
                    onClick={() => go(item.id)}
                  >
                    <Icon name={item.icon} size={19} />
                    <span>{t(item.labelKey)}</span>
                    {item.id === 'notifications' && unread > 0 && <span className="d-nav-count">{unread}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="d-sidebar-footer">
        <a href="/mobile/" className="d-sidebar-link">
          <Icon name="phone" size={18} />
          {t('desktop.openMobile')}
        </a>
      </div>
    </aside>
  );
}
