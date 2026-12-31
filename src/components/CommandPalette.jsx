import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  Users,
  FileText,
  KanbanSquare,
  BarChart3,
  Settings,
  ArrowRight,
  CornerDownLeft,
} from 'lucide-react';
import { useApp, ADMIN_ONLY_PAGES } from '../context/AppContext';
import { formatRM } from '../utils/format';
import { calcInvoiceTotal } from '../data/seedData';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Pages' },
  { id: 'customers', label: 'Customers / CRM', icon: Users, group: 'Pages' },
  { id: 'invoices', label: 'Invoices & Billing', icon: FileText, group: 'Pages' },
  { id: 'orders', label: 'Orders & Projects', icon: KanbanSquare, group: 'Pages' },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3, group: 'Pages' },
  { id: 'settings', label: 'Team & Settings', icon: Settings, group: 'Pages' },
];

export default function CommandPalette() {
  const { commandOpen, setCommandOpen, navigate, role, customers, invoices, orders } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setCommandOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [commandOpen, setCommandOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = NAV_ITEMS.filter((item) => {
      if (role === 'Staff' && ADMIN_ONLY_PAGES.includes(item.id)) return false;
      return !q || item.label.toLowerCase().includes(q);
    });

    const matchedCustomers = customers
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.contact.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
      )
      .slice(0, q ? 4 : 3);

    const matchedInvoices =
      role === 'Admin'
        ? invoices
            .filter(
              (inv) =>
                !q ||
                inv.id.toLowerCase().includes(q) ||
                inv.customerName.toLowerCase().includes(q)
            )
            .slice(0, q ? 4 : 2)
        : [];

    const matchedOrders = orders
      .filter(
        (o) =>
          !q ||
          o.id.toLowerCase().includes(q) ||
          o.title.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q)
      )
      .slice(0, q ? 4 : 2);

    return { pages, matchedCustomers, matchedInvoices, matchedOrders };
  }, [query, role, customers, invoices, orders]);

  if (!commandOpen) return null;

  const go = (page) => {
    navigate(page);
    setCommandOpen(false);
  };

  return (
    <div
      className="no-print fixed inset-0 z-[80] flex items-start justify-center bg-slate-950/50 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCommandOpen(false);
      }}
    >
      <div className="animate-scale-in w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-4.5 w-4.5 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, customers, invoices (INV-...), or orders..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <kbd className="hidden sm:inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {results.pages.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Navigation
              </p>
              <div className="space-y-0.5">
                {results.pages.map((p) => {
                  const Icon = p.icon;
                  return (
                    <button
                      key={p.id}
                      onClick={() => go(p.id)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 opacity-75" />
                        {p.label}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-40" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {results.matchedCustomers.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Customers
              </p>
              <div className="space-y-0.5">
                {results.matchedCustomers.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => go('customers')}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <div>
                      <p className="font-medium text-slate-800 dark:text-slate-100">{c.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {c.contact} · {c.city}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {formatRM(c.totalSpent)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedInvoices.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Invoices
              </p>
              <div className="space-y-0.5">
                {results.matchedInvoices.map((inv) => {
                  const { total } = calcInvoiceTotal(inv);
                  return (
                    <button
                      key={inv.id}
                      onClick={() => go('invoices')}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-100">
                          {inv.id}{' '}
                          <span className="font-normal text-slate-500 dark:text-slate-400">
                            — {inv.customerName}
                          </span>
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{inv.status}</p>
                      </div>
                      <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {formatRM(total)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {results.matchedOrders.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Orders & Projects
              </p>
              <div className="space-y-0.5">
                {results.matchedOrders.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => go('orders')}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <div>
                      <p className="font-medium text-slate-800 dark:text-slate-100">
                        {o.id} · {o.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {o.customerName} · {o.status}
                      </p>
                    </div>
                    <CornerDownLeft className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!results.pages.length &&
            !results.matchedCustomers.length &&
            !results.matchedInvoices.length &&
            !results.matchedOrders.length && (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No results matching “{query}”
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
