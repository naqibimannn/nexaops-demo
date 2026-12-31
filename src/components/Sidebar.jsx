import React from 'react';
import {
  LayoutDashboard,
  Users,
  FileText,
  KanbanSquare,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
  ShieldCheck,
  X,
  Lock,
} from 'lucide-react';
import { useApp, ADMIN_ONLY_PAGES } from '../context/AppContext';

const MENU_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'invoices', label: 'Invoices', icon: FileText, adminOnly: true },
  { id: 'orders', label: 'Orders', icon: KanbanSquare },
  { id: 'reports', label: 'Reports', icon: BarChart3, adminOnly: true },
  { id: 'settings', label: 'Settings', icon: Settings, adminOnly: true },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { activePage, navigate, role, company, invoices, orders } = useApp();

  const pendingInvoices = invoices.filter((i) => i.status !== 'Paid').length;
  const activeOrders = orders.filter((o) => o.status !== 'Completed').length;

  const visibleItems = MENU_ITEMS.filter(
    (item) => !(role === 'Staff' && ADMIN_ONLY_PAGES.includes(item.id))
  );

  const handleSelect = (id) => {
    navigate(id);
    setMobileOpen(false);
  };

  const renderContent = (isMobile = false) => {
    const isNarrow = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col">
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-slate-100 dark:border-slate-800 ${
            isNarrow ? 'justify-center px-2' : 'justify-between px-5'
          }`}
        >
          <button
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-3 text-left overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <Zap className="h-5 w-5" />
            </div>
            {!isNarrow && (
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {company.name}
                </p>
                <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {company.tagline}
                </p>
              </div>
            )}
          </button>
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          {!isNarrow && (
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Main Menu
            </p>
          )}
          <nav className="space-y-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const badge =
                item.id === 'invoices' && pendingInvoices > 0
                  ? pendingInvoices
                  : item.id === 'orders' && activeOrders > 0
                    ? activeOrders
                    : null;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  title={isNarrow ? item.label : undefined}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                  } ${isNarrow ? 'justify-center px-0' : ''}`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                    }`}
                  />
                  {!isNarrow && <span className="flex-1 text-left truncate">{item.label}</span>}
                  {!isNarrow && badge !== null && (
                    <span
                      className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Subtle RBAC indicator when in Staff role */}
          {role === 'Staff' && !isNarrow && (
            <div className="mt-6 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 dark:border-amber-500/20 dark:bg-amber-500/10">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                <Lock className="h-3.5 w-3.5" />
                Staff Access Active
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-amber-700/90 dark:text-amber-200/80">
                Invoices, Reports &amp; Settings are hidden. Switch back to Admin in the top bar to preview full access.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Demo Badge + Collapse Toggle */}
        <div className="border-t border-slate-100 p-3 dark:border-slate-800 space-y-2">
          {!isNarrow && (
            <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 p-3.5 border border-indigo-100/80 dark:from-indigo-500/10 dark:to-violet-500/10 dark:border-indigo-500/20">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                <ShieldCheck className="h-4 w-4" />
                Interactive Portfolio Demo
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                All modules &amp; workflows can be customized to match your business operations.
              </p>
            </div>
          )}

          {!isMobile && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {isNarrow ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:flex shrink-0 flex-col border-r border-slate-200/80 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-[60] flex lg:hidden bg-slate-950/50 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="animate-slide-in-right w-72 max-w-[82vw] bg-white shadow-2xl dark:bg-slate-900">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
