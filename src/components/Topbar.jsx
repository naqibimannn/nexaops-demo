import React from 'react';
import {
  Menu,
  Search,
  Sun,
  Moon,
  RotateCcw,
  Shield,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const PAGE_META = {
  overview: { title: 'Executive Overview', subtitle: 'Real-time sales, revenue & operations insights' },
  customers: { title: 'Customers / CRM', subtitle: 'Manage leads, active accounts & client profiles' },
  invoices: { title: 'Invoices & Billing', subtitle: 'Track payments, issue invoices & export PDFs' },
  orders: { title: 'Orders & Projects', subtitle: 'Switch between Table and Kanban workflow views' },
  reports: { title: 'Reports & Analytics', subtitle: 'Monthly performance, top accounts & CSV exports' },
  settings: { title: 'Team & Settings', subtitle: 'Manage staff roles & live company branding' },
};

export default function Topbar({ onOpenMobileMenu }) {
  const {
    activePage,
    role,
    setRole,
    darkMode,
    toggleDarkMode,
    resetDemo,
    setCommandOpen,
  } = useApp();

  const meta = PAGE_META[activePage] || PAGE_META.overview;

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/85">
      {/* Left: Mobile Menu + Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {meta.title}
          </h1>
          <p className="hidden md:block truncate text-xs text-slate-500 dark:text-slate-400">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Global Search Trigger */}
        <button
          onClick={() => setCommandOpen(true)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 transition hover:border-indigo-300 hover:bg-white hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:border-indigo-500/50 dark:hover:text-slate-200"
          title="Quick Search (Ctrl+K)"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Quick search...</span>
          <kbd className="hidden xl:inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:border-slate-600 dark:bg-slate-900">
            Ctrl K
          </kbd>
        </button>

        {/* Live Role Switcher */}
        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800/80">
          <button
            onClick={() => setRole('Admin')}
            className={`flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-xs font-semibold transition ${
              role === 'Admin'
                ? 'bg-white text-indigo-700 shadow-sm dark:bg-indigo-600 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
            title="Preview as Admin (Full access)"
          >
            <Shield className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </button>
          <button
            onClick={() => setRole('Staff')}
            className={`flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-xs font-semibold transition ${
              role === 'Staff'
                ? 'bg-white text-amber-700 shadow-sm dark:bg-amber-500 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
            title="Preview as Staff (Restricted RBAC)"
          >
            <User className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Staff</span>
          </button>
        </div>

        {/* Reset Demo */}
        <button
          onClick={resetDemo}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
          title="Reset all demo data to default"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        {/* Dark / Light Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-amber-400 dark:hover:bg-slate-800"
          aria-label="Toggle dark mode"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* User Avatar */}
        <div className="hidden sm:flex items-center gap-2.5 pl-1 border-l border-slate-200 dark:border-slate-700">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm">
            {role === 'Admin' ? 'NA' : 'AH'}
          </div>
          <div className="hidden xl:block leading-tight">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {role === 'Admin' ? 'Naqib Azhar' : 'Amirul Hakim'}
            </p>
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {role === 'Admin' ? 'Administrator' : 'Operations Staff'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
