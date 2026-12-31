import React, { useMemo } from 'react';
import { Download, Printer, Award, TrendingUp, DollarSign, ShoppingCart } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { REVENUE_SERIES, calcInvoiceTotal } from '../data/seedData';
import { formatRM, formatRMCompact, getInitials, downloadCSV } from '../utils/format';
import StatusBadge from '../components/StatusBadge';

export default function Reports() {
  const { customers, invoices, orders, darkMode, addToast } = useApp();

  const monthlyData = REVENUE_SERIES['1Y'];

  const stats = useMemo(() => {
    const annualRevenue = monthlyData.reduce((s, m) => s + m.revenue, 0);
    const annualExpenses = monthlyData.reduce((s, m) => s + m.expenses, 0);
    const annualProfit = annualRevenue - annualExpenses;
    const totalOrdersCount = monthlyData.reduce((s, m) => s + m.orders, 0);
    const avgOrderValue = totalOrdersCount ? annualRevenue / totalOrdersCount : 0;

    return {
      annualRevenue,
      annualProfit,
      margin: annualRevenue ? Math.round((annualProfit / annualRevenue) * 100) : 0,
      avgOrderValue,
      totalOrdersCount,
    };
  }, [monthlyData]);

  const topCustomers = useMemo(
    () => [...customers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5),
    [customers]
  );

  const maxSpent = topCustomers[0]?.totalSpent || 1;

  const handleExportInvoicesCSV = () => {
    const headers = ['Invoice ID', 'Customer', 'Issue Date', 'Due Date', 'Status', 'Subtotal (RM)', 'Tax (RM)', 'Total (RM)'];
    const rows = invoices.map((inv) => {
      const { subtotal, tax, total } = calcInvoiceTotal(inv);
      return [
        inv.id,
        inv.customerName,
        inv.issueDate,
        inv.dueDate,
        inv.status,
        subtotal.toFixed(2),
        tax.toFixed(2),
        total.toFixed(2),
      ];
    });
    downloadCSV('nexaops-invoices-report.csv', headers, rows);
    addToast('Downloaded nexaops-invoices-report.csv');
  };

  const handleExportOrdersCSV = () => {
    const headers = ['Order ID', 'Title', 'Customer', 'Channel', 'Assignee', 'Priority', 'Status', 'Due Date', 'Amount (RM)'];
    const rows = orders.map((o) => [
      o.id,
      o.title,
      o.customerName,
      o.channel,
      o.assignee,
      o.priority,
      o.status,
      o.dueDate,
      Number(o.amount || 0).toFixed(2),
    ]);
    downloadCSV('nexaops-orders-report.csv', headers, rows);
    addToast('Downloaded nexaops-orders-report.csv');
  };

  const gridColor = darkMode ? '#1e293b' : '#f1f5f9';
  const tickColor = darkMode ? '#94a3b8' : '#64748b';

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header Action Bar */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Annual Performance Summary (2026)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Export clean CSV reports or print an executive PDF snapshot
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportInvoicesCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export Invoices CSV
          </button>
          <button
            onClick={handleExportOrdersCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export Orders CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Export PDF
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Annual Gross Revenue
            </span>
            <DollarSign className="h-4.5 w-4.5 text-indigo-500" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatRMCompact(stats.annualRevenue)}
          </p>
          <p className="mt-1 text-xs text-emerald-600 font-semibold dark:text-emerald-400">
            {formatRM(stats.annualRevenue)} total billed
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Estimated Net Profit
            </span>
            <TrendingUp className="h-4.5 w-4.5 text-emerald-500" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatRMCompact(stats.annualProfit)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.margin}% average profit margin
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Average Order Value
            </span>
            <ShoppingCart className="h-4.5 w-4.5 text-amber-500" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatRM(stats.avgOrderValue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {stats.totalOrdersCount.toLocaleString()} orders this year
          </p>
        </div>
      </div>

      {/* Charts + Leaderboard */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Monthly Revenue vs Operating Expenses
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clear quarter-over-quarter sales growth across 12 months
            </p>
          </div>
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: tickColor }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: tickColor }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value, name) => [formatRM(value), name]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0',
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#CBD5E1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Customers Leaderboard */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Top Customers
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ranked by lifetime value
              </p>
            </div>
            <Award className="h-5 w-5 text-amber-500" />
          </div>

          <div className="space-y-4">
            {topCustomers.map((c, idx) => {
              const pct = Math.max(8, Math.round((c.totalSpent / maxSpent) * 100));
              return (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-4 text-xs font-extrabold text-slate-400">
                        {idx + 1}.
                      </span>
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${c.gradient} text-[10px] font-bold text-white`}
                      >
                        {getInitials(c.name)}
                      </div>
                      <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                        {c.name}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold text-slate-900 dark:text-white">
                      {formatRMCompact(c.totalSpent)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pl-6">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <StatusBadge status={c.status} showDot={false} className="py-0 text-[10px]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
