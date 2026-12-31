import React, { useState } from 'react';
import {
  LayoutGrid,
  ShoppingBag,
  ReceiptText,
  Users,
  BarChart3,
  Settings,
  HelpCircle,
  Moon,
  ChevronDown,
  ChevronUp,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Store,
  Shield,
  User,
  RotateCcw,
} from 'lucide-react';
import { useApp, ADMIN_ONLY_PAGES } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/seedData';
import { getInitials } from '../utils/format';

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const {
    activePage,
    activeProductCategory,
    navigate,
    role,
    setRole,
    company,
    profile,
    products,
    orders,
    darkMode,
    toggleDarkMode,
    setHelpOpen,
    resetDemo,
  } = useApp();

  const [productsOpen, setProductsOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleSelect = (page, options) => {
    navigate(page, options);
    setMobileOpen(false);
  };

  const fullName =
    role === 'Admin'
      ? `${profile.firstName} ${profile.lastName}`
      : 'Amirul Hakim';

  const renderContent = (isMobile = false) => {
    const isNarrow = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col bg-white dark:bg-[#111827]">
        {/* Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center ${
            isNarrow ? 'justify-center px-2' : 'justify-between px-5'
          }`}
        >
          <button
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            {/* Geometric Triangle Brand Mark (Culters-inspired) */}
            <svg viewBox="0 0 28 24" className="h-6 w-7 shrink-0" fill="none">
              <path d="M12.5 1.5L1 22H10.5L17 10.5L12.5 1.5Z" fill="#1A66FF" />
              <path d="M18 11.5L12 22H27L18 11.5Z" fill="#16A34A" />
            </svg>
            {!isNarrow && (
              <span className="text-[17px] font-bold tracking-tight text-[#111827] dark:text-white truncate">
                NexaOps
              </span>
            )}
          </button>

          {!isMobile && !isNarrow && (
            <button
              onClick={() => setCollapsed(true)}
              className="hidden lg:flex rounded-md p-1 text-[#94A3B8] transition hover:bg-slate-100 hover:text-[#475569] dark:hover:bg-slate-800"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Company Switcher Card */}
        {!isNarrow ? (
          <div className="px-4 pb-4">
            <button
              onClick={() => handleSelect(role === 'Admin' ? 'settings' : 'overview')}
              className="flex w-full items-center justify-between gap-2.5 rounded-xl border border-[#E7E9EE] bg-white px-3 py-2.5 text-left transition hover:border-[#CBD5E1] dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111827] text-white dark:bg-[#1A66FF]">
                  <Store className="h-4 w-4" />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[10px] font-medium text-[#94A3B8]">Company</p>
                  <p className="truncate text-[13px] font-semibold text-[#111827] dark:text-white">
                    {company.name}
                  </p>
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-2 pb-3">
            <button
              onClick={() => setCollapsed(false)}
              className="rounded-md p-1.5 text-[#94A3B8] hover:bg-slate-100 hover:text-[#475569] dark:hover:bg-slate-800"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Lists */}
        <div className="flex-1 overflow-y-auto px-3 py-1 space-y-5">
          {/* GENERAL */}
          <div>
            {!isNarrow && (
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                General
              </p>
            )}
            <nav className="space-y-0.5">
              {/* Dashboard */}
              <button
                onClick={() => handleSelect('overview')}
                title={isNarrow ? 'Dashboard' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition ${
                  activePage === 'overview'
                    ? 'bg-[#EDF4FF] font-semibold text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                    : 'font-medium text-[#475569] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                } ${isNarrow ? 'justify-center px-0' : ''}`}
              >
                <LayoutGrid className="h-[17px] w-[17px] shrink-0" />
                {!isNarrow && <span>Dashboard</span>}
              </button>

              {/* Product Accordion */}
              <div>
                <button
                  onClick={() => {
                    if (isNarrow) {
                      handleSelect('products', { category: 'All' });
                    } else {
                      handleSelect('products', { category: activeProductCategory || 'All' });
                      setProductsOpen((prev) => (activePage === 'products' ? !prev : true));
                    }
                  }}
                  title={isNarrow ? 'Product' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition ${
                    activePage === 'products'
                      ? 'bg-[#EDF4FF] font-semibold text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                      : 'font-medium text-[#475569] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                  } ${isNarrow ? 'justify-center px-0' : ''}`}
                >
                  <ShoppingBag className="h-[17px] w-[17px] shrink-0" />
                  {!isNarrow && (
                    <>
                      <span className="flex-1 text-left">
                        Product <span className="text-[11px] font-normal opacity-70">({products.length})</span>
                      </span>
                      {productsOpen ? (
                        <ChevronUp className="h-3.5 w-3.5 opacity-60" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                      )}
                    </>
                  )}
                </button>

                {/* Tree sub-items */}
                {!isNarrow && productsOpen && (
                  <div className="ml-[21px] mt-1 border-l border-[#E7E9EE] pl-3 space-y-0.5 dark:border-slate-800">
                    {PRODUCT_CATEGORIES.map((cat) => {
                      const active = activePage === 'products' && activeProductCategory === cat;
                      const count = products.filter((p) => p.category === cat).length;
                      return (
                        <button
                          key={cat}
                          onClick={() => handleSelect('products', { category: cat })}
                          className={`relative flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[12.5px] transition before:absolute before:-left-3 before:top-1/2 before:h-px before:w-2.5 before:bg-[#E7E9EE] dark:before:bg-slate-800 ${
                            active
                              ? 'bg-[#EDF4FF] font-semibold text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                              : 'font-medium text-[#64748B] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                          }`}
                        >
                          <span>{cat}</span>
                          <span className="text-[11px] opacity-65">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Transaction */}
              <button
                onClick={() => handleSelect('transactions')}
                title={isNarrow ? 'Transaction' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition ${
                  activePage === 'transactions'
                    ? 'bg-[#EDF4FF] font-semibold text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                    : 'font-medium text-[#475569] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                } ${isNarrow ? 'justify-center px-0' : ''}`}
              >
                <ReceiptText className="h-[17px] w-[17px] shrink-0" />
                {!isNarrow && (
                  <span className="flex-1 text-left">
                    Transaction <span className="text-[11px] font-normal opacity-70">({orders.length})</span>
                  </span>
                )}
              </button>

              {/* Customers */}
              <button
                onClick={() => handleSelect('customers')}
                title={isNarrow ? 'Customers' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition ${
                  activePage === 'customers'
                    ? 'bg-[#EDF4FF] font-semibold text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                    : 'font-medium text-[#475569] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                } ${isNarrow ? 'justify-center px-0' : ''}`}
              >
                <Users className="h-[17px] w-[17px] shrink-0" />
                {!isNarrow && <span>Customers</span>}
              </button>

              {/* Sales Report (Admin only) */}
              {!(role === 'Staff' && ADMIN_ONLY_PAGES.includes('reports')) && (
                <button
                  onClick={() => handleSelect('reports')}
                  title={isNarrow ? 'Sales Report' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition ${
                    activePage === 'reports'
                      ? 'bg-[#EDF4FF] font-semibold text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                      : 'font-medium text-[#475569] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                  } ${isNarrow ? 'justify-center px-0' : ''}`}
                >
                  <BarChart3 className="h-[17px] w-[17px] shrink-0" />
                  {!isNarrow && <span>Sales Report</span>}
                </button>
              )}
            </nav>
          </div>

          {/* TOOLS */}
          <div>
            {!isNarrow && (
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Tools
              </p>
            )}
            <nav className="space-y-0.5">
              {!(role === 'Staff' && ADMIN_ONLY_PAGES.includes('settings')) && (
                <button
                  onClick={() => handleSelect('settings')}
                  title={isNarrow ? 'Account & Settings' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition ${
                    activePage === 'settings'
                      ? 'bg-[#EDF4FF] font-semibold text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                      : 'font-medium text-[#475569] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                  } ${isNarrow ? 'justify-center px-0' : ''}`}
                >
                  <Settings className="h-[17px] w-[17px] shrink-0" />
                  {!isNarrow && <span>Account &amp; Settings</span>}
                </button>
              )}

              <button
                onClick={() => {
                  setHelpOpen(true);
                  setMobileOpen(false);
                }}
                title={isNarrow ? 'Help' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-[#475569] transition hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100 ${
                  isNarrow ? 'justify-center px-0' : ''
                }`}
              >
                <HelpCircle className="h-[17px] w-[17px] shrink-0" />
                {!isNarrow && <span>Help</span>}
              </button>

              {/* Dark Mode Toggle Row */}
              <button
                onClick={toggleDarkMode}
                title={isNarrow ? 'Toggle Dark Mode' : undefined}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-[#475569] transition hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100 ${
                  isNarrow ? 'justify-center px-0' : ''
                }`}
              >
                <span className="flex items-center gap-3">
                  <Moon className="h-[17px] w-[17px] shrink-0" />
                  {!isNarrow && <span>Dark Mode</span>}
                </span>
                {!isNarrow && (
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      darkMode ? 'bg-[#1A66FF]' : 'bg-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        darkMode ? 'translate-x-[18px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>

        {/* Bottom User Profile & Role Switcher Popover */}
        <div className="relative border-t border-[#E7E9EE] p-3 dark:border-slate-800">
          {userMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setUserMenuOpen(false)}
              />
              <div className="animate-scale-in absolute bottom-16 left-3 right-3 z-50 min-w-[200px] rounded-xl border border-[#E7E9EE] bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Preview Role (RBAC)
                </p>
                <button
                  onClick={() => {
                    setRole('Admin');
                    setUserMenuOpen(false);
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
                    setUserMenuOpen(false);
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
                    setUserMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEECEB] dark:text-rose-400 dark:hover:bg-rose-500/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
              </div>
            </>
          )}

          <button
            onClick={() => setUserMenuOpen((prev) => !prev)}
            className={`flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left transition hover:bg-[#F3F5F8] dark:hover:bg-slate-800/70 ${
              isNarrow ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1A66FF] text-xs font-semibold text-white">
                {getInitials(fullName)}
              </div>
              {!isNarrow && (
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[13px] font-semibold text-[#111827] dark:text-white">
                    {fullName}
                  </p>
                  <p className="truncate text-[11px] text-[#64748B] dark:text-slate-400">
                    {role}
                  </p>
                </div>
              )}
            </div>
            {!isNarrow && <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`no-print hidden lg:flex shrink-0 flex-col border-r border-[#E7E9EE] transition-all duration-200 dark:border-slate-800 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-[60] flex lg:hidden bg-slate-950/40 backdrop-blur-[1px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="animate-slide-in-right w-[264px] max-w-[82vw] border-r border-[#E7E9EE] bg-white shadow-xl dark:border-slate-800 dark:bg-[#111827]">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
