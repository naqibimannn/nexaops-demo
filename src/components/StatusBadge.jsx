import React from 'react';

const STATUS_STYLES = {
  // Inventory
  Available: 'bg-[#E7F8EE] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-400',
  'Out of Stock': 'bg-[#FEECEB] text-[#DC2626] dark:bg-rose-500/15 dark:text-rose-400',
  // Customers
  VIP: 'bg-[#EDF4FF] text-[#1A66FF] dark:bg-blue-500/15 dark:text-blue-400',
  Active: 'bg-[#E7F8EE] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-400',
  Lead: 'bg-[#FEF5E7] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-400',
  Inactive: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  // Invoices
  Paid: 'bg-[#E7F8EE] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-400',
  Pending: 'bg-[#FEF5E7] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-400',
  Overdue: 'bg-[#FEECEB] text-[#DC2626] dark:bg-rose-500/15 dark:text-rose-400',
  // Orders
  New: 'bg-[#EDF4FF] text-[#1A66FF] dark:bg-blue-500/15 dark:text-blue-400',
  'In Progress': 'bg-[#EDF4FF] text-[#1A66FF] dark:bg-blue-500/15 dark:text-blue-400',
  Review: 'bg-[#FEF5E7] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-400',
  Completed: 'bg-[#E7F8EE] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-400',
  // Priority
  High: 'bg-[#FEECEB] text-[#DC2626] dark:bg-rose-500/15 dark:text-rose-400',
  Medium: 'bg-[#FEF5E7] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-400',
  Low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  // Roles
  Admin: 'bg-[#EDF4FF] text-[#1A66FF] dark:bg-blue-500/15 dark:text-blue-400',
  Manager: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  Staff: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
};

export default function StatusBadge({ status, className = '' }) {
  const style =
    STATUS_STYLES[status] ||
    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-[11px] font-medium leading-none whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
}
