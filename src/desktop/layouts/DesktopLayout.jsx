// Desktop portal layout: persistent left sidebar + top header + page content.

import { useState } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import Header from '../components/Header.jsx';

export default function DesktopLayout({ activePage, title, breadcrumbs, children, ...props }) {
  // On tablets the sidebar can be opened/closed with the menu button.
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={`d-shell ${sidebarOpen ? 'sidebar-open' : ''}`}>
      <a className="d-skip-link" href="#d-main">{props.t('common.skipToContent')}</a>
      <Sidebar active={activePage} onNavigate={() => setSidebarOpen(false)} {...props} />
      {sidebarOpen && <div className="d-sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}
      <div className="d-main-column">
        <Header title={title} breadcrumbs={breadcrumbs} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} {...props} />
        <main id="d-main" className="d-main" tabIndex={-1}>
          {children}
        </main>
        <footer className="d-footer">
          <p>© {new Date().getFullYear()} TEB Bank · {props.t('common.educationalProject')}</p>
          <p>{props.t('desktop.footerNote')}</p>
        </footer>
      </div>
    </div>
  );
}
