import React, { useMemo, useState } from 'react';
import {
  Download,
  Plus,
  DollarSign,
  ShoppingBag,
  Users,
  ReceiptText,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { REVENUE_SERIES, calcInvoiceTotal } from '../data/seedData';
import { formatRM, formatRMCompact, formatDate, downloadCSV } from '../utils/format';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import ProductThumb from '../components/ProductThumb';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-1 font-semibold text-[#111827] dark:text-white">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-[#64748B] dark:text-slate-300">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-semibold text-[#111827] dark:text-white">
            {formatRM(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Overview() {
  const { products, customers, invoices, orders, role, navigate, darkMode, addToast } = useApp();
  const [range, setRange] = useState('1Y');

  const stats = useMemo(() => {
    const paidInvoices = invoices
      .filter((i) => i.status === 'Paid')
      .reduce((sum, i) => sum + calcInvoiceTotal(i).total, 0);
    const pendingInvoices = invoices
      .filter((i) => i.status !== 'Paid')
      .reduce((sum, i) => sum + calcInvoiceTotal(i).total, 0);
    const availableProducts = products.filter((p) => p.status === 'Available').length;

    return {
      revenue: paidInvoices + 84200,
      pendingInvoices,
      unpaidCount: invoices.filter((i) => i.status !== 'Paid').length,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      availableProducts,
    };
  }, [products, customers, invoices, orders]);

  const chartData = REVENUE_SERIES[range];
  const gridColor = darkMode ? '#1F2937' : '#EDF0F4';
  const tickColor = darkMode ? '#94A3B8' : '#64748B';

  const handleExport = () => {
    downloadCSV(
      'nexaops-sales-summary.csv',
      ['Period', 'Revenue (RM)', 'Target (RM)', 'Orders'],
      chartData.map((d) => [d.label, d.revenue, d.target, d.orders])
    );
    addToast('Exported sales summary CSV');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Dashboard"
        breadcrumbs={[{ label: 'Dashboard' }, { label: 'Overview' }]}
        actions={
          <>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] font-medium text-[#334155] transition hover:bg-[#F3F5F8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              onClick={() => navigate('products', { category: 'All' })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A66FF] px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-[#1455DB]"
            >
              <Plus className="h-4 w-4" />
              New Product
            </button>
          </>
        }
      />

      {/* Top Grid: Sales Analytics Chart (8) + KPI Tiles & Blue Featured Card (4) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Sales Analytics Chart */}
        <div className="xl:col-span-8 flex flex-col rounded-xl border border-[#E7E9EE] bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#111827] dark:text-white">
                Sales Analytics
              </h2>
              <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                Revenue performance vs sales target
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#16A34A]" /> Revenue
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#1A66FF]" /> Target
                </span>
              </div>

              <div className="flex items-center rounded-lg border border-[#E7E9EE] bg-[#F7F8FA] p-0.5 dark:border-slate-700 dark:bg-slate-800">
                {['7D', '30D', '1Y'].map((item) => (
                  <button
                    key={item}
                    onClick={() => setRange(item)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                      range === item
                        ? 'bg-white text-[#1A66FF] shadow-2xs dark:bg-[#1A66FF] dark:text-white'
                        : 'text-[#64748B] hover:text-[#111827] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-[300px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="targetBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1A66FF" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#1A66FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: tickColor }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: tickColor }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#16A34A"
                  strokeWidth={2}
                  fill="url(#revGreen)"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0, fill: '#16A34A' }}
                />
                <Area
                  type="monotone"
                  dataKey="target"
                  name="Target"
                  stroke="#1A66FF"
                  strokeWidth={2}
                  fill="url(#targetBlue)"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0, fill: '#1A66FF' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: 2x2 KPI Cards + Culters Signature Royal-Blue CTA Card */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            {/* Total Revenue */}
            <div className="rounded-xl border border-[#E7E9EE] bg-white p-4 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  Total Revenue
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDF4FF] text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]">
                  <DollarSign className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2.5 text-[18px] font-bold tracking-tight text-[#111827] dark:text-white">
                {formatRMCompact(stats.revenue)}
              </p>
              <p className="mt-1 flex items-center gap-0.5 text-[11px] font-medium text-[#15803D] dark:text-emerald-400">
                <ArrowUpRight className="h-3 w-3" /> +14.2%
              </p>
            </div>

            {/* Total Orders */}
            <div
              onClick={() => navigate('transactions', { tab: 'orders' })}
              className="cursor-pointer rounded-xl border border-[#E7E9EE] bg-white p-4 transition hover:border-[#CBD5E1] dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  Total Orders
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E7F8EE] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-400">
                  <ShoppingBag className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2.5 text-[18px] font-bold tracking-tight text-[#111827] dark:text-white">
                {stats.totalOrders}
              </p>
              <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
                {stats.availableProducts} SKUs in stock
              </p>
            </div>

            {/* Customers */}
            <div
              onClick={() => navigate('customers')}
              className="cursor-pointer rounded-xl border border-[#E7E9EE] bg-white p-4 transition hover:border-[#CBD5E1] dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  Customers
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDF4FF] text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]">
                  <Users className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2.5 text-[18px] font-bold tracking-tight text-[#111827] dark:text-white">
                {stats.totalCustomers}
              </p>
              <p className="mt-1 flex items-center gap-0.5 text-[11px] font-medium text-[#15803D] dark:text-emerald-400">
                <ArrowUpRight className="h-3 w-3" /> +8.4%
              </p>
            </div>

            {/* Pending Billing */}
            <div
              onClick={() =>
                role === 'Admin'
                  ? navigate('transactions', { tab: 'invoices' })
                  : navigate('transactions', { tab: 'orders' })
              }
              className="cursor-pointer rounded-xl border border-[#E7E9EE] bg-white p-4 transition hover:border-[#CBD5E1] dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  Pending
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF5E7] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-400">
                  <ReceiptText className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2.5 text-[18px] font-bold tracking-tight text-[#111827] dark:text-white">
                {role === 'Admin' ? formatRMCompact(stats.pendingInvoices) : '—'}
              </p>
              <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
                {role === 'Admin' ? `${stats.unpaidCount} unpaid bills` : 'Admin only'}
              </p>
            </div>
          </div>

          {/* Featured Royal Blue Card (matching Culters Figma kit) */}
          <div className="relative flex-1 overflow-hidden rounded-xl bg-[#1A66FF] p-5 text-white">
            {/* Subtle geometric accent rings */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border-[18px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-12 right-6 h-24 w-24 rounded-full bg-white/10" />

            <div className="relative z-10 flex h-full flex-col justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-medium">
                  <TrendingUp className="h-3 w-3" /> Sales Growth
                </span>
                <h3 className="mt-2.5 text-[17px] font-semibold leading-snug">
                  Increase your sales
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-blue-100">
                  Discover top-performing products, track wholesale accounts, and export clean monthly reports in seconds.
                </p>
              </div>
              <div>
                <button
                  onClick={() => navigate(role === 'Admin' ? 'reports' : 'products')}
                  className="rounded-lg bg-white px-4 py-2 text-[12px] font-semibold text-[#1A66FF] transition hover:bg-blue-50"
                >
                  {role === 'Admin' ? 'View Sales Report' : 'Browse Products'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Transactions (8) + Top Products (4) */}
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Recent Orders Table */}
        <div className="xl:col-span-8 overflow-hidden rounded-xl border border-[#E7E9EE] bg-white dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between border-b border-[#E7E9EE] px-5 py-4 dark:border-slate-800">
            <h2 className="text-[15px] font-semibold text-[#111827] dark:text-white">
              Recent Transactions
            </h2>
            <button
              onClick={() => navigate('transactions', { tab: 'orders' })}
              className="text-[12px] font-medium text-[#1A66FF] hover:underline"
            >
              See All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E7E9EE] bg-[#F8FAFC] text-[11px] font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="py-3 pl-5 pr-3">Order ID</th>
                  <th className="py-3 px-3">Item</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E9EE] dark:divide-slate-800">
                {orders.slice(0, 5).map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 pl-5 pr-3 font-medium text-[#1A66FF] whitespace-nowrap">
                      {order.id}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#111827] dark:text-slate-100">
                      {order.title}
                    </td>
                    <td className="py-3 px-3 text-[#475569] dark:text-slate-300 whitespace-nowrap">
                      {order.customerName}
                    </td>
                    <td className="py-3 px-3 text-[12px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                      {formatDate(order.dueDate)}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                      {formatRM(order.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Popular Products */}
        <div className="xl:col-span-4 rounded-xl border border-[#E7E9EE] bg-white dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between border-b border-[#E7E9EE] px-5 py-4 dark:border-slate-800">
            <h2 className="text-[15px] font-semibold text-[#111827] dark:text-white">
              Popular Products
            </h2>
            <button
              onClick={() => navigate('products', { category: 'All' })}
              className="text-[12px] font-medium text-[#1A66FF] hover:underline"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-[#E7E9EE] px-5 dark:divide-slate-800">
            {products.slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ProductThumb category={p.category} swatch={p.swatch} accent={p.accent} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[#111827] dark:text-white">
                      {p.name}
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                      {p.category} · {p.qty} left
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[13px] font-semibold text-[#111827] dark:text-white">
                  {formatRM(p.price).replace('.00', '')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
