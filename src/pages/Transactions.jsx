import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Plus,
  CheckCircle2,
  Eye,
  Printer,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calcInvoiceTotal } from '../data/seedData';
import { formatRM, formatDate, downloadCSV } from '../utils/format';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const STAGES = ['New', 'In Progress', 'Review', 'Completed'];

export default function Transactions() {
  const {
    orders,
    invoices,
    customers,
    company,
    role,
    transactionTab,
    setTransactionTab,
    addOrder,
    updateOrderStatus,
    deleteOrder,
    addInvoice,
    markInvoicePaid,
    deleteInvoice,
    addToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const [orderForm, setOrderForm] = useState({
    title: '',
    customerId: customers[0]?.id || '',
    assignee: 'Amirul H.',
    priority: 'Medium',
    channel: 'Online Store',
    amount: 1200,
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    status: 'New',
  });

  const [invForm, setInvForm] = useState({
    customerId: customers[0]?.id || '',
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    taxRate: 8,
    itemDesc: 'Wholesale Footwear & Apparel Order',
    itemQty: 1,
    itemPrice: 2800,
    status: 'Pending',
    notes: 'Payment due within 14 days via FPX / DuitNow Corporate.',
  });

  const tabs = [
    { id: 'orders', label: 'Orders', count: orders.length },
    { id: 'kanban', label: 'Kanban Board', count: orders.length },
    ...(role === 'Admin'
      ? [{ id: 'invoices', label: 'Invoices & Billing', count: invoices.length }]
      : []),
  ];

  const activeTab =
    role === 'Staff' && transactionTab === 'invoices' ? 'orders' : transactionTab;

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(
      (o) =>
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter(
      (inv) =>
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q)
    );
  }, [invoices, search]);

  const handleExport = () => {
    if (activeTab === 'invoices') {
      downloadCSV(
        'nexaops-invoices.csv',
        ['Invoice ID', 'Customer', 'Issue Date', 'Due Date', 'Status', 'Total (RM)'],
        filteredInvoices.map((inv) => [
          inv.id,
          inv.customerName,
          inv.issueDate,
          inv.dueDate,
          inv.status,
          calcInvoiceTotal(inv).total.toFixed(2),
        ])
      );
      addToast('Exported invoices CSV');
    } else {
      downloadCSV(
        'nexaops-orders.csv',
        ['Order ID', 'Item', 'Customer', 'Channel', 'Status', 'Due Date', 'Amount (RM)'],
        filteredOrders.map((o) => [
          o.id,
          o.title,
          o.customerName,
          o.channel,
          o.status,
          o.dueDate,
          o.amount,
        ])
      );
      addToast('Exported orders CSV');
    }
  };

  const handleCreateOrder = (e) => {
    e.preventDefault();
    if (!orderForm.title.trim()) return;
    const customer = customers.find((c) => c.id === orderForm.customerId);
    addOrder({
      ...orderForm,
      title: orderForm.title.trim(),
      customerId: customer?.id || 'ID00000',
      customerName: customer?.name || 'Customer',
    });
    setOrderForm({ ...orderForm, title: '' });
    setOrderModalOpen(false);
  };

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === invForm.customerId);
    addInvoice({
      customerId: customer?.id || 'ID00000',
      customerName: customer ? `${customer.name} — ${customer.company || ''}`.trim() : 'Client',
      issueDate: invForm.issueDate,
      dueDate: invForm.dueDate,
      status: invForm.status,
      taxRate: Number(invForm.taxRate) || 0,
      items: [
        {
          description: invForm.itemDesc.trim() || 'Order Items',
          qty: Number(invForm.itemQty) || 1,
          price: Number(invForm.itemPrice) || 0,
        },
      ],
      notes: invForm.notes,
    });
    setInvoiceModalOpen(false);
  };

  const moveStage = (order, dir) => {
    const idx = STAGES.indexOf(order.status);
    const next = idx + dir;
    if (next >= 0 && next < STAGES.length) updateOrderStatus(order.id, STAGES[next]);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Transaction"
        breadcrumbs={[
          { label: 'Dashboard' },
          { label: 'Transaction' },
          {
            label:
              activeTab === 'invoices'
                ? 'Invoices'
                : activeTab === 'kanban'
                  ? 'Kanban'
                  : 'Orders',
          },
        ]}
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
              onClick={() =>
                activeTab === 'invoices' ? setInvoiceModalOpen(true) : setOrderModalOpen(true)
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A66FF] px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-[#1455DB]"
            >
              <Plus className="h-4 w-4" />
              {activeTab === 'invoices' ? 'New Invoice' : 'New Order'}
            </button>
          </>
        }
      />

      <div className="overflow-hidden rounded-xl border border-[#E7E9EE] bg-white dark:border-slate-800 dark:bg-[#111827]">
        {/* Search Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-2">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'invoices'
                  ? 'Search invoice # or customer...'
                  : 'Search order ID, item, or customer...'
              }
              className="w-full rounded-lg border border-[#E7E9EE] bg-white py-2 pl-3.5 pr-9 text-[13px] text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Underline Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E7E9EE] px-5 dark:border-slate-800">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setTransactionTab(tab.id)}
                className={`relative whitespace-nowrap px-4 py-3 text-[13px] font-medium transition ${
                  active
                    ? 'text-[#1A66FF] dark:text-[#60A5FA]'
                    : 'text-[#64748B] hover:text-[#111827] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label} <span className="ml-1 text-[11px] opacity-75">({tab.count})</span>
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-t-full bg-[#1A66FF]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Orders Table */}
        {activeTab === 'orders' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E7E9EE] bg-[#F8FAFC] text-[11px] font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="py-3 pl-5 pr-3">Order ID</th>
                  <th className="py-3 px-3">Order Item</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Channel</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 pl-3 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E9EE] dark:divide-slate-800">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-medium text-[#1A66FF] whitespace-nowrap">
                      {order.id}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#111827] dark:text-white">
                      {order.title}
                    </td>
                    <td className="py-3.5 px-3 text-[#475569] dark:text-slate-300">
                      {order.customerName}
                    </td>
                    <td className="py-3.5 px-3 text-[12px] text-[#64748B] dark:text-slate-400">
                      {order.channel}
                    </td>
                    <td className="py-3.5 px-3 text-[12px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                      {formatDate(order.dueDate)}
                    </td>
                    <td className="py-3.5 px-3">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="rounded-md border border-[#E7E9EE] bg-white px-2 py-1 text-xs font-medium text-[#111827] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        {STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                      {formatRM(order.amount)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <button
                        onClick={() => deleteOrder(order.id)}
                        className="rounded-md p-1.5 text-[#64748B] hover:bg-[#FEECEB] hover:text-[#DC2626] dark:hover:bg-rose-500/15"
                        title="Delete order"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Kanban Board */}
        {activeTab === 'kanban' && (
          <div className="grid grid-cols-1 gap-3.5 bg-[#F7F8FA] p-4 md:grid-cols-2 xl:grid-cols-4 dark:bg-[#0B0F19]/60">
            {STAGES.map((stage, stageIdx) => {
              const items = filteredOrders.filter((o) => o.status === stage);
              return (
                <div
                  key={stage}
                  className="flex flex-col rounded-xl border border-[#E7E9EE] bg-white p-3 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="mb-3 flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-[#111827] dark:text-white">
                      {stage}{' '}
                      <span className="ml-1 rounded bg-[#F3F5F8] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B] dark:bg-slate-800 dark:text-slate-400">
                        {items.length}
                      </span>
                    </span>
                  </div>

                  <div className="space-y-2.5 flex-1 min-h-[140px]">
                    {items.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-lg border border-[#E7E9EE] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#1A66FF]">
                            {order.id}
                          </span>
                          <StatusBadge status={order.priority} />
                        </div>
                        <p className="mt-2 text-[13px] font-semibold text-[#111827] dark:text-white">
                          {order.title}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-[#64748B] dark:text-slate-400">
                          {order.customerName}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#64748B]">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" /> {order.assignee}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> {formatDate(order.dueDate)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-[#E7E9EE] pt-2.5 dark:border-slate-800">
                          <span className="text-xs font-bold text-[#111827] dark:text-white">
                            {formatRM(order.amount)}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              disabled={stageIdx === 0}
                              onClick={() => moveStage(order, -1)}
                              className="rounded border border-[#E7E9EE] bg-white p-1 text-[#475569] disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            <button
                              disabled={stageIdx === STAGES.length - 1}
                              onClick={() => moveStage(order, 1)}
                              className="rounded border border-[#1A66FF]/30 bg-[#EDF4FF] p-1 text-[#1A66FF] disabled:opacity-30 dark:bg-[#1A66FF]/15"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Invoices & Billing (Admin only) */}
        {activeTab === 'invoices' && role === 'Admin' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E7E9EE] bg-[#F8FAFC] text-[11px] font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="py-3 pl-5 pr-3">Invoice</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Issue Date</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Total (Incl. SST)</th>
                  <th className="py-3 pl-3 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E9EE] dark:divide-slate-800">
                {filteredInvoices.map((inv) => {
                  const { total } = calcInvoiceTotal(inv);
                  return (
                    <tr
                      key={inv.id}
                      className="transition hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-medium text-[#1A66FF] whitespace-nowrap">
                        {inv.id}
                      </td>
                      <td className="py-3.5 px-3 font-medium text-[#111827] dark:text-white">
                        {inv.customerName}
                      </td>
                      <td className="py-3.5 px-3 text-[12px] text-[#64748B] whitespace-nowrap">
                        {formatDate(inv.issueDate)}
                      </td>
                      <td className="py-3.5 px-3 text-[12px] text-[#64748B] whitespace-nowrap">
                        {formatDate(inv.dueDate)}
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge status={inv.status} />
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                        {formatRM(total)}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {inv.status !== 'Paid' && (
                            <button
                              onClick={() => markInvoicePaid(inv.id)}
                              className="inline-flex items-center gap-1 rounded-md bg-[#E7F8EE] px-2.5 py-1 text-[11px] font-semibold text-[#15803D] transition hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Mark Paid
                            </button>
                          )}
                          <button
                            onClick={() => setPreviewInvoice(inv)}
                            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#EDF4FF] hover:text-[#1A66FF] dark:hover:bg-slate-800"
                            title="Preview & Print PDF"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteInvoice(inv.id)}
                            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#FEECEB] hover:text-[#DC2626] dark:hover:bg-rose-500/15"
                            title="Delete invoice"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Order Modal */}
      <Modal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        title="New Order"
        subtitle="Add a trackable fulfillment order"
      >
        <form onSubmit={handleCreateOrder} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
              Order Description *
            </label>
            <input
              required
              value={orderForm.title}
              onChange={(e) => setOrderForm({ ...orderForm, title: e.target.value })}
              placeholder="e.g. Kanky Hiro (Cobalt) × 10 pairs"
              className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Customer
              </label>
              <select
                value={orderForm.customerId}
                onChange={(e) => setOrderForm({ ...orderForm, customerId: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Channel
              </label>
              <select
                value={orderForm.channel}
                onChange={(e) => setOrderForm({ ...orderForm, channel: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option>Online Store</option>
                <option>Wholesale</option>
                <option>Marketplace</option>
                <option>Direct B2B</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Amount (RM)
              </label>
              <input
                type="number"
                min="0"
                value={orderForm.amount}
                onChange={(e) => setOrderForm({ ...orderForm, amount: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Due Date
              </label>
              <input
                type="date"
                value={orderForm.dueDate}
                onChange={(e) => setOrderForm({ ...orderForm, dueDate: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOrderModalOpen(false)}
              className="rounded-lg border border-[#E7E9EE] px-4 py-2 text-xs font-semibold text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1A66FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455DB]"
            >
              Create Order
            </button>
          </div>
        </form>
      </Modal>

      {/* New Invoice Modal */}
      <Modal
        open={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        title="New Invoice"
        subtitle="Create a printable tax invoice"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
              Customer
            </label>
            <select
              value={invForm.customerId}
              onChange={(e) => setInvForm({ ...invForm, customerId: e.target.value })}
              className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.company}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
              Item Description
            </label>
            <input
              required
              value={invForm.itemDesc}
              onChange={(e) => setInvForm({ ...invForm, itemDesc: e.target.value })}
              className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Qty
              </label>
              <input
                type="number"
                min="1"
                value={invForm.itemQty}
                onChange={(e) => setInvForm({ ...invForm, itemQty: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Price (RM)
              </label>
              <input
                type="number"
                min="0"
                value={invForm.itemPrice}
                onChange={(e) => setInvForm({ ...invForm, itemPrice: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                SST (%)
              </label>
              <input
                type="number"
                min="0"
                max="30"
                value={invForm.taxRate}
                onChange={(e) => setInvForm({ ...invForm, taxRate: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInvoiceModalOpen(false)}
              className="rounded-lg border border-[#E7E9EE] px-4 py-2 text-xs font-semibold text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1A66FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455DB]"
            >
              Issue Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Invoice Preview */}
      <Modal
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        title={`Invoice ${previewInvoice?.id || ''}`}
        subtitle="Printable Tax Invoice"
        maxWidth="max-w-2xl"
      >
        {previewInvoice && (() => {
          const { subtotal, tax, total } = calcInvoiceTotal(previewInvoice);
          return (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#E7E9EE] bg-white p-6 text-[#111827]">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E9EE] pb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <svg viewBox="0 0 28 24" className="h-5 w-6" fill="none">
                        <path d="M12.5 1.5L1 22H10.5L17 10.5L12.5 1.5Z" fill="#1A66FF" />
                        <path d="M18 11.5L12 22H27L18 11.5Z" fill="#16A34A" />
                      </svg>
                      <span className="text-base font-bold">{company.name}</span>
                    </div>
                    <p className="mt-2 text-xs font-medium">{company.legalName}</p>
                    <p className="text-[11px] text-[#64748B]">{company.address}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {company.email} · {company.phone}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1A66FF]">
                      Tax Invoice
                    </p>
                    <p className="text-lg font-bold">{previewInvoice.id}</p>
                    <div className="mt-1 sm:flex sm:justify-end">
                      <StatusBadge status={previewInvoice.status} />
                    </div>
                    <p className="mt-2 text-[11px] text-[#64748B]">
                      Due: {formatDate(previewInvoice.dueDate)}
                    </p>
                  </div>
                </div>

                <div className="py-4 text-xs">
                  <p className="text-[10px] font-semibold uppercase text-[#94A3B8]">Bill To</p>
                  <p className="mt-1 font-semibold">{previewInvoice.customerName}</p>
                </div>

                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-y border-[#E7E9EE] bg-[#F8FAFC] text-[10px] uppercase text-[#64748B]">
                      <th className="py-2 px-2">Description</th>
                      <th className="py-2 px-2 text-center">Qty</th>
                      <th className="py-2 px-2 text-right">Price</th>
                      <th className="py-2 px-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E9EE]">
                    {previewInvoice.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-2 font-medium">{item.description}</td>
                        <td className="py-2.5 px-2 text-center">{item.qty}</td>
                        <td className="py-2.5 px-2 text-right">{formatRM(item.price)}</td>
                        <td className="py-2.5 px-2 text-right font-semibold">
                          {formatRM(item.qty * item.price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-4 flex justify-end">
                  <div className="w-56 space-y-1 text-xs">
                    <div className="flex justify-between text-[#64748B]">
                      <span>Subtotal</span>
                      <span>{formatRM(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#64748B]">
                      <span>SST ({previewInvoice.taxRate}%)</span>
                      <span>{formatRM(tax)}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#E7E9EE] pt-2 text-sm font-bold">
                      <span>Total</span>
                      <span className="text-[#1A66FF]">{formatRM(total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="no-print flex items-center justify-between gap-2">
                {previewInvoice.status !== 'Paid' ? (
                  <button
                    onClick={() => {
                      markInvoicePaid(previewInvoice.id);
                      setPreviewInvoice({ ...previewInvoice, status: 'Paid' });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Paid
                  </button>
                ) : (
                  <span className="text-xs font-medium text-[#15803D]">Paid in full</span>
                )}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewInvoice(null)}
                    className="rounded-lg border border-[#E7E9EE] px-4 py-2 text-xs font-semibold text-[#475569]"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A66FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455DB]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print / Save PDF
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
