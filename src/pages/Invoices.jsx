import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  CheckCircle2,
  Eye,
  Printer,
  Trash2,
  Clock,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calcInvoiceTotal } from '../data/seedData';
import { formatRM, formatDate } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function Invoices() {
  const { invoices, customers, company, addInvoice, markInvoicePaid, deleteInvoice } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newInv, setNewInv] = useState({
    customerId: customers[0]?.id || '',
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    status: 'Pending',
    taxRate: 8,
    itemDesc: 'Custom Dashboard Development & Setup',
    itemQty: 1,
    itemPrice: 6500,
    notes: 'Payment due within 14 days via FPX / DuitNow Corporate.',
  });

  const summary = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let overdue = 0;
    invoices.forEach((inv) => {
      const { total } = calcInvoiceTotal(inv);
      if (inv.status === 'Paid') paid += total;
      else if (inv.status === 'Pending') pending += total;
      else if (inv.status === 'Overdue') overdue += total;
    });
    return { paid, pending, overdue };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchStatus = statusFilter === 'All' || inv.status === statusFilter;
      const matchSearch =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [invoices, search, statusFilter]);

  const handleCreate = (e) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === newInv.customerId) || customers[0];
    addInvoice({
      customerId: customer?.id || 'CUS-0000',
      customerName: customer?.name || 'Valued Client',
      issueDate: newInv.issueDate,
      dueDate: newInv.dueDate,
      status: newInv.status,
      taxRate: Number(newInv.taxRate) || 0,
      items: [
        {
          description: newInv.itemDesc.trim() || 'Professional Services',
          qty: Number(newInv.itemQty) || 1,
          price: Number(newInv.itemPrice) || 0,
        },
      ],
      notes: newInv.notes,
    });
    setCreateOpen(false);
  };

  return (
    <div className="animate-fade-in space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200/70 bg-white p-5 shadow-xs dark:border-emerald-500/20 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Paid
            </span>
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatRM(summary.paid)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {invoices.filter((i) => i.status === 'Paid').length} invoices settled
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200/70 bg-white p-5 shadow-xs dark:border-amber-500/20 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Pending Payment
            </span>
            <Clock className="h-4.5 w-4.5 text-amber-500" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {formatRM(summary.pending)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {invoices.filter((i) => i.status === 'Pending').length} awaiting transfer
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200/70 bg-white p-5 shadow-xs dark:border-rose-500/20 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overdue
            </span>
            <AlertCircle className="h-4.5 w-4.5 text-rose-500" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            {formatRM(summary.overdue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {invoices.filter((i) => i.status === 'Overdue').length} require follow-up
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice # or client..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {['All', 'Paid', 'Pending', 'Overdue'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New Invoice
        </button>
      </div>

      {/* Invoices Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="py-3.5 pl-5 pr-3">Invoice</th>
                <th className="py-3.5 px-3">Customer</th>
                <th className="py-3.5 px-3">Issue Date</th>
                <th className="py-3.5 px-3">Due Date</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3 text-right">Amount (Incl. SST)</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((inv) => {
                const { total } = calcInvoiceTotal(inv);
                return (
                  <tr
                    key={inv.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                      {inv.id}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-800 dark:text-slate-100">
                      {inv.customerName}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(inv.issueDate)}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(inv.dueDate)}
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3.5 px-3 text-right font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatRM(total)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {inv.status !== 'Paid' && (
                          <button
                            onClick={() => markInvoicePaid(inv.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                            title="Mark invoice as Paid"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Paid
                          </button>
                        )}
                        <button
                          onClick={() => setPreviewInvoice(inv)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                          title="Preview & Print PDF"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteInvoice(inv.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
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
      </div>

      {/* Create Invoice Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Invoice"
        subtitle="Generate a ready-to-print client invoice"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Bill To Customer
              </label>
              <select
                value={newInv.customerId}
                onChange={(e) => setNewInv({ ...newInv, customerId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.contact})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Issue Date
              </label>
              <input
                type="date"
                value={newInv.issueDate}
                onChange={(e) => setNewInv({ ...newInv, issueDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Due Date
              </label>
              <input
                type="date"
                value={newInv.dueDate}
                onChange={(e) => setNewInv({ ...newInv, dueDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Line Item Description
              </label>
              <input
                required
                value={newInv.itemDesc}
                onChange={(e) => setNewInv({ ...newInv, itemDesc: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                value={newInv.itemQty}
                onChange={(e) => setNewInv({ ...newInv, itemQty: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Unit Price (RM)
              </label>
              <input
                type="number"
                min="0"
                step="50"
                value={newInv.itemPrice}
                onChange={(e) => setNewInv({ ...newInv, itemPrice: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                SST / Tax (%)
              </label>
              <input
                type="number"
                min="0"
                max="30"
                value={newInv.taxRate}
                onChange={(e) => setNewInv({ ...newInv, taxRate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                value={newInv.status}
                onChange={(e) => setNewInv({ ...newInv, status: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
            >
              Issue Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Invoice Preview Modal */}
      <Modal
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        title={`Invoice Preview — ${previewInvoice?.id || ''}`}
        subtitle="Ready to print or save directly as PDF"
        maxWidth="max-w-2xl"
      >
        {previewInvoice && (() => {
          const { subtotal, tax, total } = calcInvoiceTotal(previewInvoice);
          const customer = customers.find((c) => c.id === previewInvoice.customerId);
          return (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-slate-900 shadow-xs">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-6">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                        <Zap className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-lg font-extrabold tracking-tight text-slate-900">
                          {company.name}
                        </h4>
                        <p className="text-[11px] font-medium text-slate-500">
                          {company.tagline}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-xs font-semibold text-slate-700">{company.legalName}</p>
                    <p className="text-[11px] text-slate-500">{company.regNo}</p>
                    <p className="mt-1 max-w-xs text-[11px] text-slate-500 leading-relaxed">
                      {company.address}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {company.email} · {company.phone}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                      Tax Invoice
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-slate-900">
                      {previewInvoice.id}
                    </p>
                    <div className="mt-2 sm:flex sm:justify-end">
                      <StatusBadge status={previewInvoice.status} />
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-slate-500">
                      <p>Issued: <strong className="text-slate-800">{formatDate(previewInvoice.issueDate)}</strong></p>
                      <p>Due Date: <strong className="text-slate-800">{formatDate(previewInvoice.dueDate)}</strong></p>
                    </div>
                  </div>
                </div>

                {/* Bill To */}
                <div className="py-5 border-b border-slate-100">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Bill To
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {previewInvoice.customerName}
                  </p>
                  {customer && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Attn: {customer.contact} · {customer.email} · {customer.city}
                    </p>
                  )}
                </div>

                {/* Line Items */}
                <div className="py-4">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-2.5">Description</th>
                        <th className="py-2.5 text-center">Qty</th>
                        <th className="py-2.5 text-right">Unit Price</th>
                        <th className="py-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {previewInvoice.items.map((item, i) => (
                        <tr key={i}>
                          <td className="py-3 font-medium text-slate-800">{item.description}</td>
                          <td className="py-3 text-center text-slate-600">{item.qty}</td>
                          <td className="py-3 text-right text-slate-600">
                            {formatRM(item.price)}
                          </td>
                          <td className="py-3 text-right font-bold text-slate-900">
                            {formatRM(item.qty * item.price)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals */}
                <div className="flex justify-end border-t border-slate-200 pt-4">
                  <div className="w-full max-w-xs space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>{formatRM(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>SST ({previewInvoice.taxRate || 0}%)</span>
                      <span>{formatRM(tax)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                      <span>Total Due</span>
                      <span className="text-indigo-600">{formatRM(total)}</span>
                    </div>
                  </div>
                </div>

                {previewInvoice.notes && (
                  <div className="mt-6 rounded-xl bg-slate-50 p-3.5 text-[11px] text-slate-600">
                    <strong className="text-slate-800">Notes:</strong> {previewInvoice.notes}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="no-print flex flex-wrap items-center justify-between gap-2">
                {previewInvoice.status !== 'Paid' ? (
                  <button
                    onClick={() => {
                      markInvoicePaid(previewInvoice.id);
                      setPreviewInvoice({ ...previewInvoice, status: 'Paid' });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark as Paid
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-600">
                    ✓ Invoice settled in full
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewInvoice(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
                  >
                    <Printer className="h-4 w-4" />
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
