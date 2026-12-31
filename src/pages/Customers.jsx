import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  X,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRM, formatDate, getInitials } from '../utils/format';
import { calcInvoiceTotal } from '../data/seedData';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const STATUS_FILTERS = ['All', 'VIP', 'Active', 'Lead', 'Inactive'];

const EMPTY_FORM = {
  name: '',
  contact: '',
  email: '',
  phone: '',
  city: 'Kuala Lumpur',
  status: 'Active',
  totalSpent: 0,
  notes: '',
};

export default function Customers() {
  const { customers, invoices, addCustomer, updateCustomer, deleteCustomer } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.contact.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [customers, search, statusFilter]);

  const customerInvoices = useMemo(() => {
    if (!selected) return [];
    return invoices.filter(
      (inv) => inv.customerId === selected.id || inv.customerName === selected.name
    );
  }, [selected, invoices]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (customer, e) => {
    e?.stopPropagation();
    setEditing(customer);
    setForm({
      name: customer.name,
      contact: customer.contact,
      email: customer.email,
      phone: customer.phone,
      city: customer.city,
      status: customer.status,
      totalSpent: customer.totalSpent,
      notes: customer.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateCustomer(editing.id, form);
      if (selected?.id === editing.id) {
        setSelected({ ...selected, ...form, totalSpent: Number(form.totalSpent) || 0 });
      }
    } else {
      addCustomer(form);
    }
    setModalOpen(false);
  };

  const handleDelete = (id, e) => {
    e?.stopPropagation();
    deleteCustomer(id);
    if (selected?.id === id) setSelected(null);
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
            placeholder="Search company, contact, email, or city..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((status) => {
          const count =
            status === 'All'
              ? customers.length
              : customers.filter((c) => c.status === status).length;
          const active = statusFilter === status;
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {status}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="py-3.5 pl-5 pr-3">Customer</th>
                <th className="py-3.5 px-3">Contact</th>
                <th className="py-3.5 px-3">City</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3 text-right">Total Spent</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelected(c)}
                  className="cursor-pointer transition hover:bg-indigo-50/40 dark:hover:bg-slate-800/50"
                >
                  <td className="py-3.5 pl-5 pr-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${c.gradient} text-xs font-bold text-white shadow-xs`}
                      >
                        {getInitials(c.name)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{c.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{c.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {c.contact}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{c.email}</p>
                  </td>
                  <td className="py-3.5 px-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {c.city}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {formatRM(c.totalSpent)}
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={(e) => openEdit(c, e)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                        title="Edit customer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(c.id, e)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        title="Delete customer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No customers match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Customer Detail Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-[65] flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="animate-slide-in-right flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${selected.gradient} text-base font-extrabold text-white shadow-md`}
                >
                  {getInitials(selected.name)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selected.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-2">
                    <StatusBadge status={selected.status} />
                    <span className="text-xs text-slate-400">{selected.id}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Lifetime Value Box */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Total Spent
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                    {formatRM(selected.totalSpent)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Total Orders
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {selected.ordersCount ?? 0}
                  </p>
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-2.5 text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Contact Details
                </p>
                <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30">
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {selected.contact}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <Mail className="h-3.5 w-3.5 text-slate-400" /> {selected.email}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <Phone className="h-3.5 w-3.5 text-slate-400" /> {selected.phone}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {selected.city}, Malaysia
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" /> Joined{' '}
                    {formatDate(selected.joinedAt)}
                  </p>
                </div>
              </div>

              {/* Notes */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Account Notes
                </p>
                <p className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/30 dark:text-slate-300">
                  {selected.notes || 'No notes recorded yet for this account.'}
                </p>
              </div>

              {/* Related Invoices */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Invoice History ({customerInvoices.length})
                </p>
                <div className="space-y-2">
                  {customerInvoices.map((inv) => {
                    const { total } = calcInvoiceTotal(inv);
                    return (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200/80 p-3 dark:border-slate-800"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="h-4 w-4 text-indigo-500" />
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {inv.id}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Issued {formatDate(inv.issueDate)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {formatRM(total)}
                          </p>
                          <StatusBadge status={inv.status} showDot={false} className="mt-1" />
                        </div>
                      </div>
                    );
                  })}
                  {!customerInvoices.length && (
                    <p className="text-xs text-slate-400">No invoices issued yet.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-slate-100 p-4 dark:border-slate-800">
              <button
                onClick={(e) => openEdit(selected, e)}
                className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700"
              >
                Edit Profile
              </button>
              <button
                onClick={(e) => handleDelete(selected.id, e)}
                className="rounded-xl border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/15"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Customer' : 'Add New Customer'}
        subtitle="Changes are saved locally in your demo session"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Company / Customer Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Horizon Ventures Sdn Bhd"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Contact Person *
              </label>
              <input
                required
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder="e.g. Arif Rahman"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Active">Active</option>
                <option value="VIP">VIP</option>
                <option value="Lead">Lead</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@company.my"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Phone
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+60 12-345 6789"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                City
              </label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Kuala Lumpur"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Total Spent (RM)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={form.totalSpent}
                onChange={(e) => setForm({ ...form, totalSpent: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Notes
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Key project goals, billing preferences, or follow-up reminder..."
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
              {editing ? 'Save Changes' : 'Create Customer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
