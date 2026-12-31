import React, { useState } from 'react';
import {
  Menu,
  Search,
  Mail,
  Bell,
  ChevronDown,
  Shield,
  User,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/format';

export default function Topbar({ onOpenMobileMenu }) {
  const {
    role,
    setRole,
    profile,
    setCommandOpen,
    resetDemo,
    addToast,
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);

  const fullName =
    role === 'Admin'
      ? `${profile.firstName} ${profile.lastName}`
      : 'Amirul Hakim';

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#E7E9EE] bg-white px-4 sm:px-6 dark:border-slate-800 dark:bg-[#111827]">
      {/* Left: Mobile toggle + Search input (Culters style) */}
      <div className="flex flex-1 items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F3F5F8] lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          onClick={() => setCommandOpen(true)}
          className="flex w-full max-w-[360px] items-center justify-between rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-left text-[13px] text-[#94A3B8] transition hover:border-[#CBD5E1] dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
        >
          <span className="truncate">Search product, customer...</span>
          <Search className="h-4 w-4 shrink-0 text-[#64748B]" />
        </button>
      </div>

      {/* Right: Mail, Bell with red dot, Divider, User Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          onClick={() => addToast('No unread messages', 'info')}
          className="rounded-lg p-2 text-[#475569] transition hover:bg-[#F3F5F8] dark:text-slate-400 dark:hover:bg-slate-800"
          title="Messages"
        >
          <Mail className="h-[18px] w-[18px]" />
        </button>

        <button
          onClick={() => addToast('2 pending orders require review', 'info')}
          className="relative rounded-lg p-2 text-[#475569] transition hover:bg-[#F3F5F8] dark:text-slate-400 dark:hover:bg-slate-800"
          title="Notifications"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#DC2626] ring-2 ring-white dark:ring-[#111827]" />
        </button>

        <div className="mx-1.5 hidden h-6 w-px bg-[#E7E9EE] sm:block dark:bg-slate-800" />

        <div className="relative">
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition hover:bg-[#F3F5F8] dark:hover:bg-slate-800"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1A66FF] text-xs font-semibold text-white">
              {getInitials(fullName)}
            </div>
            <div className="hidden text-left sm:block leading-tight">
              <p className="text-[13px] font-semibold text-[#111827] dark:text-white">
                {fullName}
              </p>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">{role}</p>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-[#94A3B8] sm:block" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="animate-scale-in absolute right-0 top-12 z-50 w-52 rounded-xl border border-[#E7E9EE] bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Switch View Role
                </p>
                <button
                  onClick={() => {
                    setRole('Admin');
                    setMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                    role === 'Admin'
                      ? 'bg-[#EDF4FF] text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                      : 'text-[#475569] hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin (Full access)
                </button>
                <button
                  onClick={() => {
                    setRole('Staff');
                    setMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                    role === 'Staff'
                      ? 'bg-[#EDF4FF] text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                      : 'text-[#475569] hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  Staff (Restricted)
                </button>
                <div className="my-1 border-t border-[#E7E9EE] dark:border-slate-800" />
                <button
                  onClick={() => {
                    resetDemo();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEECEB] dark:text-rose-400 dark:hover:bg-rose-500/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
