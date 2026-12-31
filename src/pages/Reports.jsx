import React, { useMemo } from 'react';
import { Download, Printer } from 'lucide-react';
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
import { REVENUE_SERIES } from '../data/seedData';
import { formatRM, formatRMCompact, downloadCSV } from '../utils/format';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';

export default function Reports() {
  const { customers, darkMode, addToast } = useApp();
  const monthlyData = REVENUE_SERIES['1Y'];

  const stats = useMemo(() => {
    const totalRev = monthlyData.reduce((s, m) => s + m.revenue, 0);
    const totalTarget = monthlyData.reduce((s, m) => s + m.target, 0);
    const totalOrders = monthlyData.reduce((s, m) => s + m.orders, 0);
    return {
      totalRev,
      totalOrders,
      avgOrder: totalOrders ? totalRev / totalOrders : 0,
      achievement: totalTarget ? Math.round((totalRev / totalTarget) * 100) : 0,
    };
  }, [monthlyData]);

  const topCustomers = useMemo(
    () => [...customers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 6),
    [customers]
  );

  const maxSpent = topCustomers[0]?.totalSpent || 1;
  const gridColor = darkMode ? '#1F2937' : '#EDF0F4';
  const tickColor = darkMode ? '#94A3B8' : '#64748B';

  const handleExport = () => {
    downloadCSV(
      'nexaops-sales-report-2026.csv',
      ['Month', 'Revenue (RM)', 'Target (RM)', 'Orders'],
      monthlyData.map((m) => [m.label, m.revenue, m.target, m.orders])
    );
    addToast('Downloaded nexaops-sales-report-2026.csv');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Sales Report"
        breadcrumbs={[{ label: 'Dashboard' }, { label: 'Sales Report' }]}
        actions={
          <>
            <button
              onClick={handleExport}
              className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] font-medium text-[#334155] transition hover:bg-[#F3F5F8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-lg bg-[#1A66FF] px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-[#1455DB]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </>
        }
      />

      {/* Summary Strip */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E7E9EE] bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">Annual Revenue</p>
          <p className="mt-1.5 text-[22px] font-bold text-[#111827] dark:text-white">
            {formatRMCompact(stats.totalRev)}
          </p>
          <p className="mt-1 text-[11px] font-medium text-[#15803D]">{formatRM(stats.totalRev)}</p>
        </div>
        <div className="rounded-xl border border-[#E7E9EE] bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">Total Orders</p>
          <p className="mt-1.5 text-[22px] font-bold text-[#111827] dark:text-white">
            {stats.totalOrders.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">Jan – Dec 2026</p>
        </div>
        <div className="rounded-xl border border-[#E7E9EE] bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">Avg. Order Value</p>
          <p className="mt-1.5 text-[22px] font-bold text-[#111827] dark:text-white">
            {formatRM(stats.avgOrder)}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">Across all channels</p>
        </div>
        <div className="rounded-xl border border-[#E7E9EE] bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">Target Attainment</p>
          <p className="mt-1.5 text-[22px] font-bold text-[#1A66FF]">{stats.achievement}%</p>
          <p className="mt-1 text-[11px] font-medium text-[#15803D]">Above yearly forecast</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8 rounded-xl border border-[#E7E9EE] bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-[#111827] dark:text-white">
                Monthly Revenue vs Target
              </h2>
              <p className="text-[12px] text-[#64748B]">Full year performance (MYR)</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#64748B]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#1A66FF]" /> Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" /> Target
              </span>
            </div>
          </div>

          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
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
                <Tooltip
                  formatter={(v, name) => [formatRM(v), name]}
                  contentStyle={{
                    borderRadius: '8px',
                    border: darkMode ? '1px solid #334155' : '1px solid #E7E9EE',
                    backgroundColor: darkMode ? '#111827' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#1A66FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Target" fill={darkMode ? '#334155' : '#CBD5E1'} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Customers */}
        <div className="xl:col-span-4 rounded-xl border border-[#E7E9EE] bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <h2 className="text-[15px] font-semibold text-[#111827] dark:text-white">
            Top Customers
          </h2>
          <p className="mb-4 text-[12px] text-[#64748B]">By total purchases</p>

          <div className="space-y-4">
            {topCustomers.map((c) => {
              const pct = Math.max(8, Math.round((c.totalSpent / maxSpent) * 100));
              return (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#111827] dark:text-white">
                        {c.name}
                      </p>
                      <p className="truncate text-[11px] text-[#64748B]">{c.company}</p>
                    </div>
                    <span className="shrink-0 text-[12px] font-semibold text-[#111827] dark:text-white">
                      {formatRMCompact(c.totalSpent)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F1F5F9] dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#1A66FF]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <StatusBadge status={c.status} className="px-2 py-0.5 text-[10px]" />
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
