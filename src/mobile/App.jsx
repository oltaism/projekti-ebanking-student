// Mobile Banking application root.
// Uses hash navigation: "#/home", "#/transfer", "#/cards/card-debit" ...

import { useEffect, useState } from 'react';
import { useBank } from '../shared/hooks/useBank.js';
import { useAuth } from '../shared/hooks/useAuth.js';
import { useHashRoute } from '../shared/hooks/useHashRoute.js';
import { usePreferences } from '../shared/hooks/usePreferences.js';
import MobileLayout from './layouts/MobileLayout.jsx';
import Toast from './components/Toast.jsx';
import WelcomeScreen from './pages/WelcomeScreen.jsx';
import LoginScreen from './pages/LoginScreen.jsx';
import HomeScreen from './pages/HomeScreen.jsx';
import AccountsScreen from './pages/AccountsScreen.jsx';
import TransactionsScreen from './pages/TransactionsScreen.jsx';
import PaymentsScreen from './pages/PaymentsScreen.jsx';
import TransferScreen from './pages/TransferScreen.jsx';
import ReceiptScreen from './pages/ReceiptScreen.jsx';
import BillPaymentScreen from './pages/BillPaymentScreen.jsx';
import CardsScreen from './pages/CardsScreen.jsx';
import CardManageScreen from './pages/CardManageScreen.jsx';
import NotificationsScreen from './pages/NotificationsScreen.jsx';
import BeneficiariesScreen from './pages/BeneficiariesScreen.jsx';
import ProfileScreen from './pages/ProfileScreen.jsx';
import SettingsScreen from './pages/SettingsScreen.jsx';
import HelpScreen from './pages/HelpScreen.jsx';

// Route name -> screen component (rendering from an object instead of many if/else).
const screens = {
  home: HomeScreen,
  accounts: AccountsScreen,
  transactions: TransactionsScreen,
  payments: PaymentsScreen,
  transfer: TransferScreen,
  receipt: ReceiptScreen,
  bills: BillPaymentScreen,
  cards: CardsScreen,
  card: CardManageScreen,
  notifications: NotificationsScreen,
  beneficiaries: BeneficiariesScreen,
  profile: ProfileScreen,
  settings: SettingsScreen,
  help: HelpScreen,
};

// Which bottom navigation tab is highlighted for each screen.
const activeTabFor = {
  home: 'home',
  notifications: 'home',
  accounts: 'accounts',
  transactions: 'accounts',
  payments: 'payments',
  transfer: 'payments',
  receipt: 'payments',
  bills: 'payments',
  beneficiaries: 'payments',
  cards: 'cards',
  card: 'cards',
  profile: 'profile',
  settings: 'profile',
  help: 'profile',
};

export default function App() {
  const bank = useBank();
  const auth = useAuth();
  const t = usePreferences(bank.state.preferences, 'mobile.pageTitle');
  const { route, navigate, goBack } = useHashRoute('home');
  const [toast, setToast] = useState(null);

  function notify(message, type = 'success') {
    setToast({ id: Date.now(), message, type });
  }

  // Hide the toast automatically after 3 seconds.
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // A logged-in user who opens the welcome or login screen goes to the dashboard.
  useEffect(() => {
    if (auth.isLoggedIn && (route.path === 'welcome' || route.path === 'login')) {
      navigate('home');
    }
  }, [auth.isLoggedIn, route.path]);

  const language = bank.state.preferences.language;
  const toastElement = <Toast toast={toast} onClose={() => setToast(null)} closeLabel={t('common.close')} />;

  // Unauthenticated users can only see the welcome and login screens.
  if (!auth.isLoggedIn) {
    const showLogin = route.path === 'login';
    return (
      <div className="m-app m-app--public">
        {showLogin ? (
          <LoginScreen t={t} auth={auth} navigate={navigate} notify={notify} />
        ) : (
          <WelcomeScreen t={t} navigate={navigate} bank={bank} language={language} />
        )}
        {toastElement}
      </div>
    );
  }

  const Screen = screens[route.path] || HomeScreen;
  const pageProps = {
    bank,
    state: bank.state,
    t,
    language,
    navigate,
    goBack,
    notify,
    auth,
    params: route.params,
    query: route.query,
  };

  return (
    <MobileLayout activeTab={activeTabFor[route.path] || 'home'} navigate={navigate} t={t}>
      {/* The key makes React create a fresh screen (and fresh form state) per route. */}
      <Screen key={`${route.path}/${route.params.join('/')}`} {...pageProps} />
      {toastElement}
    </MobileLayout>
  );
}
