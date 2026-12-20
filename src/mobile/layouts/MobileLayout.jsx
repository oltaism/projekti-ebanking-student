// Layout for authenticated mobile screens: scrollable content + fixed bottom navigation.

import BottomNav from '../components/BottomNav.jsx';

export default function MobileLayout({ activeTab, navigate, t, children }) {
  return (
    <div className="m-app">
      <main className="m-content" id="main-content">
        {children}
      </main>
      <BottomNav active={activeTab} navigate={navigate} t={t} />
    </div>
  );
}
