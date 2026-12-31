import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutGrid,
  ShoppingBag,
  ReceiptText,
  Users,
  BarChart3,
  Settings,
  ArrowRight,
} from 'lucide-react';
import { useApp, ADMIN_ONLY_PAGES } from '../context/AppContext';
import { formatRM } from '../utils/format';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutGrid },
  { id: 'products', label: 'Product Catalog', icon: ShoppingBag },
  { id: 'transactions', label: 'Transaction & Orders', icon: ReceiptText },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'reports', label: 'Sales Report', icon: BarChart3 },
  { id: 'settings', label: 'Account & Settings', icon: Settings },
];

export default function CommandPalette() {
  const { commandOpen, setCommandOpen, navigate, role, products, customers, orders } = useApp();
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

    const matchedProducts = products
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, q ? 5 : 3);

    const matchedCustomers = customers
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
      )
      .slice(0, q ? 4 : 2);

    const matchedOrders = orders
      .filter(
        (o) =>
          !q ||
          o.id.toLowerCase().includes(q) ||
          o.title.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q)
      )
      .slice(0, q ? 4 : 2);

    return { pages, matchedProducts, matchedCustomers, matchedOrders };
  }, [query, role, products, customers, orders]);

  if (!commandOpen) return null;

  const go = (page, options) => {
    navigate(page, options);
    setCommandOpen(false);
  };

  return (
    <div
      className="no-print fixed inset-0 z-[80] flex items-start justify-center bg-slate-950/40 px-4 pt-[12vh] backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCommandOpen(false);
      }}
    >
      <div className="animate-scale-in w-full max-w-xl overflow-hidden rounded-xl border border-[#E7E9EE] bg-white shadow-2xl dark:border-slate-700 dark:bg-[#111827]">
        <div className="flex items-center gap-3 border-b border-[#E7E9EE] px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 text-[#94A3B8]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, SKU, customers, or pages..."
            className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#94A3B8] focus:outline-none dark:text-slate-100"
          />
          <kbd className="hidden sm:inline-flex items-center rounded border border-[#E7E9EE] bg-[#F7F8FA] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {results.pages.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Pages
              </p>
              {results.pages.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    onClick={() => go(p.id)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium text-[#334155] transition hover:bg-[#EDF4FF] hover:text-[#1A66FF] dark:text-slate-200 dark:hover:bg-[#1A66FF]/15 dark:hover:text-[#60A5FA]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 opacity-75" />
                      {p.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-40" />
                  </button>
                );
              })}
            </div>
          )}

          {results.matchedProducts.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Products
              </p>
              {results.matchedProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => go('products', { category: p.category })}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition hover:bg-[#F3F5F8] dark:hover:bg-slate-800"
                >
                  <div>
                    <span className="font-medium text-[#1A66FF] mr-2">{p.id}</span>
                    <span className="font-medium text-[#111827] dark:text-slate-100">{p.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#475569] dark:text-slate-400">
                    {formatRM(p.price)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.matchedCustomers.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Customers
              </p>
              {results.matchedCustomers.map((c) => (
                <button
                  key={c.id}
                  onClick={() => go('customers')}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition hover:bg-[#F3F5F8] dark:hover:bg-slate-800"
                >
                  <div>
                    <span className="font-medium text-[#111827] dark:text-slate-100">{c.name}</span>
                    <span className="ml-2 text-xs text-[#64748B]">{c.company}</span>
                  </div>
                  <span className="text-xs text-[#64748B]">{c.city}</span>
                </button>
              ))}
            </div>
          )}

          {results.matchedOrders.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Orders
              </p>
              {results.matchedOrders.map((o) => (
                <button
                  key={o.id}
                  onClick={() => go('transactions', { tab: 'orders' })}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition hover:bg-[#F3F5F8] dark:hover:bg-slate-800"
                >
                  <div>
                    <span className="font-medium text-[#1A66FF] mr-2">{o.id}</span>
                    <span className="text-[#111827] dark:text-slate-100">{o.title}</span>
                  </div>
                  <span className="text-xs text-[#64748B]">{o.status}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
