// Fixed bottom navigation bar (Home, Accounts, Payments, Cards, Profile).

import Icon from '../../shared/components/Icon.jsx';

const tabs = [
  { id: 'home', icon: 'home', labelKey: 'nav.home' },
  { id: 'accounts', icon: 'wallet', labelKey: 'nav.accounts' },
  { id: 'payments', icon: 'transfer', labelKey: 'nav.payments' },
  { id: 'cards', icon: 'card', labelKey: 'nav.cards' },
  { id: 'profile', icon: 'user', labelKey: 'nav.profile' },
];

export default function BottomNav({ active, navigate, t }) {
  return (
    <nav className="m-bottom-nav" aria-label={t('nav.main')}>
      <ul>
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <li key={tab.id}>
              <button
                type="button"
                className={isActive ? 'is-active' : ''}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => navigate(tab.id)}
              >
                <Icon name={tab.icon} size={22} strokeWidth={isActive ? 2.1 : 1.8} />
                <span>{t(tab.labelKey)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
