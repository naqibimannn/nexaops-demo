import React, { useMemo, useState } from 'react';
import {
  LayoutList,
  KanbanSquare,
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  Calendar,
  User,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRM, formatDate } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const STAGES = ['New', 'In Progress', 'Review', 'Completed'];

const STAGE_DOT = {
  New: 'bg-sky-500',
  'In Progress': 'bg-indigo-500',
  Review: 'bg-amber-500',
  Completed: 'bg-emerald-500',
};

export default function Orders() {
  const { orders, customers, team, addOrder, updateOrderStatus, deleteOrder } = useApp();
  const [view, setView] = useState('kanban');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    customerId: customers[0]?.id || '',
    assignee: team[0]?.name || 'Amirul H.',
    priority: 'Medium',
    channel: 'E-Commerce',
    amount: 4500,
    dueDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    status: 'New',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(
      (o) =>
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const customer = customers.find((c) => c.id === form.customerId);
    addOrder({
      title: form.title.trim(),
      customerId: customer?.id || 'CUS-0000',
      customerName: customer?.name || 'New Client',
      assignee: form.assignee,
      priority: form.priority,
      channel: form.channel,
      amount: Number(form.amount) || 0,
      dueDate: form.dueDate,
      status: form.status,
    });
    setForm({ ...form, title: '' });
    setModalOpen(false);
  };

  const moveStage = (order, dir) => {
    const idx = STAGES.indexOf(order.status);
    const nextIdx = idx + dir;
    if (nextIdx >= 0 && nextIdx < STAGES.length) {
      updateOrderStatus(order.id, STAGES[nextIdx]);
    }
  };

  return (
    <div className="animate-fade-in space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, project title, or customer..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Toggle */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
            <button
              onClick={() => setView('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-bold transition ${
                view === 'kanban'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <KanbanSquare className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              onClick={() => setView('table')}
              className={`inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-bold transition ${
                view === 'table'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              Table
            </button>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Order
          </button>
        </div>
      </div>

      {/* Kanban Board View */}
      {view === 'kanban' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STAGES.map((stage, stageIdx) => {
            const stageOrders = filtered.filter((o) => o.status === stage);
            const stageValue = stageOrders.reduce((s, o) => s + Number(o.amount || 0), 0);

            return (
              <div
                key={stage}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-slate-100/70 p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                {/* Column Header */}
                <div className="mb-3 flex items-center justify-between px-1.5 pt-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${STAGE_DOT[stage]}`} />
                    <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                      {stage}
                    </h3>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 shadow-2xs dark:bg-slate-800 dark:text-slate-300">
                      {stageOrders.length}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {formatRM(stageValue).replace('.00', '')}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3 flex-1 min-h-[160px]">
                  {stageOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                          {order.id}
                        </span>
                        <StatusBadge status={order.priority} showDot={false} />
                      </div>

                      <h4 className="mt-2 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                        {order.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {order.customerName}
                      </p>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" /> {order.assignee}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {formatDate(order.dueDate)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {formatRM(order.amount)}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            disabled={stageIdx === 0}
                            onClick={() => moveStage(order, -1)}
                            className="rounded-lg border border-slate-200 p-1 text-slate-500 transition hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                            title="Move to previous stage"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            disabled={stageIdx === STAGES.length - 1}
                            onClick={() => moveStage(order, 1)}
                            className="rounded-lg border border-indigo-200 bg-indigo-50 p-1 text-indigo-600 transition hover:bg-indigo-100 disabled:opacity-30 disabled:cursor-not-allowed dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                            title="Advance to next stage"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {!stageOrders.length && (
                    <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400 dark:border-slate-700">
                      No orders in {stage}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="py-3.5 pl-5 pr-3">Order</th>
                  <th className="py-3.5 px-3">Customer</th>
                  <th className="py-3.5 px-3">Assignee</th>
                  <th className="py-3.5 px-3">Priority</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 px-3">Due Date</th>
                  <th className="py-3.5 px-3 text-right">Amount</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <p className="font-bold text-slate-900 dark:text-white">{order.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {order.id} · {order.channel}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {order.customerName}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                      {order.assignee}
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={order.priority} showDot={false} />
                    </td>
                    <td className="py-3.5 px-3">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(order.dueDate)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatRM(order.amount)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <button
                        onClick={() => deleteOrder(order.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        title="Remove order"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Order Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Order / Project"
        subtitle="Creates a new trackable item in both Kanban and Table views"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Order / Project Title *
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Q1 Loyalty Portal Launch"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Customer
              </label>
              <select
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Channel
              </label>
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option>E-Commerce</option>
                <option>Custom App</option>
                <option>SaaS Plan</option>
                <option>Retainer</option>
                <option>Consulting</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Assignee
              </label>
              <input
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Amount (RM)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Due Date
              </label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
            >
              Create Order
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
