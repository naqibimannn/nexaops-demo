import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import CommandPalette from './components/CommandPalette';
import ToastContainer from './components/ToastContainer';
import Overview from './pages/Overview';
import Customers from './pages/Customers';
import Invoices from './pages/Invoices';
import Orders from './pages/Orders';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function DashboardShell() {
  const { activePage, company } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'customers':
        return <Customers />;
      case 'invoices':
        return <Invoices />;
      case 'orders':
        return <Orders />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      case 'overview':
      default:
        return <Overview />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
      />

      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div className="mx-auto max-w-[1440px]">
            {renderPage()}

            <footer className="no-print mt-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-200/70 pt-5 text-[11px] text-slate-400 dark:border-slate-800/80">
              <p>
                {company.name} — Interactive Sales &amp; Operations Dashboard Demo (100% Mock Data)
              </p>
              <p>Built for portfolio showcase · All edits stored locally in your browser</p>
            </footer>
          </div>
        </main>
      </div>

      <CommandPalette />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <DashboardShell />
    </AppProvider>
  );
}
