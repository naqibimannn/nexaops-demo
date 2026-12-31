import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  Users,
  FileWarning,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useApp } from '../context/AppContext';
import {
  REVENUE_SERIES,
  CATEGORY_SALES,
  TOP_PRODUCTS,
  calcInvoiceTotal,
} from '../data/seedData';
import { formatRM, formatRMCompact, formatDate } from '../utils/format';
import StatusBadge from '../components/StatusBadge';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-1.5 font-bold text-slate-900 dark:text-white">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {formatRM(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Overview() {
  const { customers, invoices, orders, role, navigate, darkMode } = useApp();
  const [range, setRange] = useState('1Y');

  const kpis = useMemo(() => {
    const paidTotal = invoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((sum, inv) => sum + calcInvoiceTotal(inv).total, 0);

    const pendingTotal = invoices
      .filter((inv) => inv.status === 'Pending' || inv.status === 'Overdue')
      .reduce((sum, inv) => sum + calcInvoiceTotal(inv).total, 0);

    const activeCustomers = customers.filter(
      (c) => c.status === 'Active' || c.status === 'VIP'
    ).length;

    const completedOrders = orders.filter((o) => o.status === 'Completed').length;
    const completionRate = orders.length
      ? Math.round((completedOrders / orders.length) * 100)
      : 0;

    return {
      totalRevenue: paidTotal + 124600, // base historical + live invoices
      paidLiveCount: invoices.filter((i) => i.status === 'Paid').length,
      activeCustomers,
      vipCount: customers.filter((c) => c.status === 'VIP').length,
      pendingTotal,
      pendingCount: invoices.filter((i) => i.status !== 'Paid').length,
      completionRate,
      completedOrders,
    };
  }, [customers, invoices, orders]);

  const chartData = REVENUE_SERIES[range];
  const gridColor = darkMode ? '#1e293b' : '#f1f5f9';
  const tickColor = darkMode ? '#94a3b8' : '#64748b';

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatRM(kpis.totalRevenue),
      delta: '+18.4%',
      positive: true,
      hint: `${kpis.paidLiveCount} paid invoices live`,
      icon: TrendingUp,
      iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
      onClick: role === 'Admin' ? () => navigate('reports') : undefined,
    },
    {
      label: 'Active Customers',
      value: kpis.activeCustomers.toString(),
      delta: '+12.1%',
      positive: true,
      hint: `${kpis.vipCount} VIP accounts`,
      icon: Users,
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
      onClick: () => navigate('customers'),
    },
    {
      label: 'Pending Invoices',
      value: role === 'Admin' ? formatRM(kpis.pendingTotal) : 'Restricted',
      delta: `${kpis.pendingCount} unpaid`,
      positive: kpis.pendingCount === 0,
      hint: role === 'Admin' ? 'Click to settle' : 'Admin role required',
      icon: FileWarning,
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
      onClick: role === 'Admin' ? () => navigate('invoices') : undefined,
    },
    {
      label: 'Order Completion',
      value: `${kpis.completionRate}%`,
      delta: '+6.2%',
      positive: true,
      hint: `${kpis.completedOrders} of ${orders.length} completed`,
      icon: CheckCircle2,
      iconBg: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
      onClick: () => navigate('orders'),
    },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Subtle Live Demo Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 px-5 py-4 text-white shadow-sm">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-sm font-bold">Welcome to NexaOps Interactive Demo</p>
            <p className="text-xs text-indigo-100">
              Try switching roles (Admin / Staff), marking an invoice as paid, dragging orders, or editing company branding in Settings.
            </p>
          </div>
        </div>
        {role === 'Admin' && (
          <button
            onClick={() => navigate('invoices')}
            className="shrink-0 rounded-xl bg-white px-4 py-2 text-xs font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            View Invoices
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              onClick={card.onClick}
              className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition dark:border-slate-800 dark:bg-slate-900 ${
                card.onClick ? 'cursor-pointer hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-500/50' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.iconBg}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {card.value}
              </p>
              <div className="mt-2.5 flex items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold ${
                    card.positive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                  }`}
                >
                  {card.positive ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" />
                  )}
                  {card.delta}
                </span>
                <span className="text-slate-500 dark:text-slate-400">{card.hint}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Revenue vs Expenses AreaChart */}
        <div className="xl:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Revenue vs Expenses
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Performance comparison across your sales channels
              </p>
            </div>
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              {['7D', '30D', '1Y'].map((item) => (
                <button
                  key={item}
                  onClick={() => setRange(item)}
                  className={`rounded-[9px] px-3 py-1.5 text-xs font-bold transition ${
                    range === item
                      ? 'bg-white text-indigo-600 shadow-xs dark:bg-indigo-600 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#expGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Category Donut */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Sales by Category
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Revenue mix across core offerings
            </p>
          </div>

          <div className="relative my-3 h-[195px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_SALES}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {CATEGORY_SALES.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Share']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0',
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Top Share
              </span>
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">42%</span>
            </div>
          </div>

          <div className="mt-auto space-y-2.5">
            {CATEGORY_SALES.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.name}
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{cat.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Top Products */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Recent Orders */}
        <div className="xl:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Orders</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest client engagements &amp; delivery status
              </p>
            </div>
            <button
              onClick={() => navigate('orders')}
              className="rounded-lg px-3 py-1.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
            >
              Open Board →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="pb-3 pr-3">Order</th>
                  <th className="pb-3 px-3">Customer</th>
                  <th className="pb-3 px-3">Due</th>
                  <th className="pb-3 px-3">Status</th>
                  <th className="pb-3 pl-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {orders.slice(0, 5).map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 pr-3">
                      <p className="font-bold text-slate-900 dark:text-white">{order.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {order.id} · {order.channel}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {order.customerName}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(order.dueDate)}
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3.5 pl-3 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatRM(order.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products / Services */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Top Products &amp; Services
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Highest revenue contributors
              </p>
            </div>
            <ShoppingBag className="h-4.5 w-4.5 text-slate-400" />
          </div>

          <div className="space-y-3.5">
            {TOP_PRODUCTS.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-indigo-600 shadow-xs border border-slate-200/70 dark:bg-slate-900 dark:border-slate-700 dark:text-indigo-400">
                    #{idx + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.category} · {item.sold} sold
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {formatRMCompact(item.revenue)}
                  </p>
                  <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    {item.trend}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
