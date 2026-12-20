// Internet Banking application root (laptops, desktops, tablets).

import { useEffect, useState } from 'react';
import { useBank } from '../shared/hooks/useBank.js';
import { useAuth } from '../shared/hooks/useAuth.js';
import { useHashRoute } from '../shared/hooks/useHashRoute.js';
import { usePreferences } from '../shared/hooks/usePreferences.js';
import DesktopLayout from './layouts/DesktopLayout.jsx';
import Toast from './components/Toast.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AccountsPage from './pages/AccountsPage.jsx';
import AccountDetailsPage from './pages/AccountDetailsPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import DomesticTransferPage from './pages/DomesticTransferPage.jsx';
import InternalTransferPage from './pages/InternalTransferPage.jsx';
import BillPaymentsPage from './pages/BillPaymentsPage.jsx';
import BeneficiariesPage from './pages/BeneficiariesPage.jsx';
import CardsPage from './pages/CardsPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import StatementsPage from './pages/StatementsPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import HelpPage from './pages/HelpPage.jsx';

// Page registry: component + translation keys used for the title and breadcrumb.
export const pages = {
  dashboard: { component: DashboardPage, titleKey: 'nav.dashboard' },
  accounts: { component: AccountsPage, titleKey: 'nav.accounts', sectionKey: 'nav.groupOverview' },
  transactions: { component: TransactionsPage, titleKey: 'nav.transactions', sectionKey: 'nav.groupOverview' },
  analytics: { component: AnalyticsPage, titleKey: 'nav.analytics', sectionKey: 'nav.groupOverview' },
  statements: { component: StatementsPage, titleKey: 'nav.statements', sectionKey: 'nav.groupOverview' },
  'transfer-domestic': { component: DomesticTransferPage, titleKey: 'nav.domesticTransfer', sectionKey: 'nav.groupPayments' },
  'transfer-internal': { component: InternalTransferPage, titleKey: 'nav.internalTransfer', sectionKey: 'nav.groupPayments' },
  bills: { component: BillPaymentsPage, titleKey: 'nav.bills', sectionKey: 'nav.groupPayments' },
  beneficiaries: { component: BeneficiariesPage, titleKey: 'nav.beneficiaries', sectionKey: 'nav.groupPayments' },
  cards: { component: CardsPage, titleKey: 'nav.cards', sectionKey: 'nav.groupCards' },
  notifications: { component: NotificationsPage, titleKey: 'nav.notifications', sectionKey: 'nav.groupAccount' },
  profile: { component: ProfilePage, titleKey: 'nav.profile', sectionKey: 'nav.groupAccount' },
  settings: { component: SettingsPage, titleKey: 'nav.settings', sectionKey: 'nav.groupAccount' },
  help: { component: HelpPage, titleKey: 'nav.help', sectionKey: 'nav.groupAccount' },
};

export default function App() {
  const bank = useBank();
  const auth = useAuth();
  const t = usePreferences(bank.state.preferences, 'desktop.pageTitle');
  const { route, navigate } = useHashRoute('dashboard');
  const [toast, setToast] = useState(null);
  const language = bank.state.preferences.language;

  function notify(message, type = 'success') {
    setToast({ id: Date.now(), message, type });
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // After logging in, the login route redirects to the dashboard.
  useEffect(() => {
    if (auth.isLoggedIn && route.path === 'login') navigate('dashboard');
  }, [auth.isLoggedIn, route.path]);

  const toastElement = <Toast toast={toast} onClose={() => setToast(null)} closeLabel={t('common.close')} />;

  // Redirect unauthenticated users to the login page.
  if (!auth.isLoggedIn) {
    return (
      <>
        <LoginPage t={t} auth={auth} bank={bank} language={language} navigate={navigate} notify={notify} />
        {toastElement}
      </>
    );
  }

  // "accounts/acc-current" shows the account details page.
  const isAccountDetails = route.path === 'accounts' && route.params.length > 0;
  const page = pages[route.path] || pages.dashboard;
  const PageComponent = isAccountDetails ? AccountDetailsPage : page.component;
  const pageKey = pages[route.path] ? route.path : 'dashboard';

  const breadcrumbs = [{ label: t('nav.home'), to: 'dashboard' }];
  if (page.sectionKey) breadcrumbs.push({ label: t(page.sectionKey) });
  if (pageKey !== 'dashboard') breadcrumbs.push({ label: t(page.titleKey), to: isAccountDetails ? 'accounts' : undefined });
  if (isAccountDetails) breadcrumbs.push({ label: t('accountDetails.title') });

  const pageProps = { bank, state: bank.state, t, language, navigate, notify, auth, params: route.params, query: route.query };

  return (
    <DesktopLayout
      activePage={pageKey}
      title={isAccountDetails ? t('accountDetails.title') : t(page.titleKey)}
      breadcrumbs={breadcrumbs}
      {...pageProps}
    >
      <PageComponent key={`${route.path}/${route.params.join('/')}/${route.query.q || ''}`} {...pageProps} />
      {toastElement}
    </DesktopLayout>
  );
}
