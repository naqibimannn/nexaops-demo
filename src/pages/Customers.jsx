import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Download,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRM, formatDate, downloadCSV } from '../utils/format';
import { calcInvoiceTotal } from '../data/seedData';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const STATUS_FILTERS = ['All', 'VIP', 'Active', 'Lead', 'Inactive'];
const PAGE_SIZE = 7;

const EMPTY_FORM = {
  name: '',
  company: '',
  email: '',
  phone: '',
  address: '',
  city: 'Kuala Lumpur',
  status: 'Active',
  totalSpent: 0,
  notes: '',
};

export default function Customers() {
  const { customers, invoices, addCustomer, updateCustomer, deleteCustomer, addToast } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilter, setShowFilter] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchQuery =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        (c.company || '').toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.address || c.city || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [customers, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const customerInvoices = useMemo(() => {
    if (!selected) return [];
    return invoices.filter((inv) => inv.customerId === selected.id);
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
      company: customer.company || '',
      email: customer.email,
      phone: customer.phone,
      address: customer.address || customer.city || '',
      city: customer.city || '',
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

  const handleExport = () => {
    downloadCSV(
      'nexaops-customers.csv',
      ['ID', 'Name', 'Company', 'Email', 'Phone', 'Address', 'Status', 'Orders', 'Purchases (RM)'],
      filtered.map((c) => [
        c.id,
        c.name,
        c.company,
        c.email,
        c.phone,
        c.address || c.city,
        c.status,
        c.ordersCount,
        c.totalSpent,
      ])
    );
    addToast('Exported customers CSV');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Customer"
        breadcrumbs={[{ label: 'Dashboard' }, { label: 'Customer' }]}
        actions={
          <>
            <button
              onClick={() => setShowFilter((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-[13px] font-medium transition ${
                showFilter || statusFilter !== 'All'
                  ? 'border-[#1A66FF] bg-[#EDF4FF] text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                  : 'border-[#E7E9EE] bg-white text-[#334155] hover:bg-[#F3F5F8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter
            </button>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] font-medium text-[#334155] transition hover:bg-[#F3F5F8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A66FF] px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-[#1455DB]"
            >
              <Plus className="h-4 w-4" />
              Add Customer
            </button>
          </>
        }
      />

      <div className="overflow-hidden rounded-xl border border-[#E7E9EE] bg-white dark:border-slate-800 dark:bg-[#111827]">
        {/* Search & optional status filter pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E9EE] px-5 py-4 dark:border-slate-800">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search for id, name Customer"
              className="w-full rounded-lg border border-[#E7E9EE] bg-white py-2 pl-3.5 pr-9 text-[13px] text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {showFilter && (
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    statusFilter === st
                      ? 'border-[#1A66FF] bg-[#EDF4FF] text-[#1A66FF] dark:bg-[#1A66FF]/15 dark:text-[#60A5FA]'
                      : 'border-[#E7E9EE] text-[#64748B] hover:bg-[#F7F8FA] dark:border-slate-700 dark:text-slate-400'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Data Table (Culters Customer Screen Layout) */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E9EE] bg-[#F8FAFC] text-[11px] font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="w-10 py-3 pl-5">
                  <input
                    type="checkbox"
                    checked={paged.length > 0 && selectedIds.length === paged.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? paged.map((c) => c.id) : [])
                    }
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1A66FF]"
                  />
                </th>
                <th className="py-3 px-3">Name Customer</th>
                <th className="py-3 px-3">Contact</th>
                <th className="py-3 px-3">Purchases</th>
                <th className="py-3 px-3">Order QTY</th>
                <th className="py-3 px-3">Address</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E9EE] dark:divide-slate-800">
              {paged.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelected(c)}
                  className="cursor-pointer transition hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                >
                  <td
                    className="py-3.5 pl-5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(c.id)
                            ? prev.filter((item) => item !== c.id)
                            : [...prev, c.id]
                        )
                      }
                      className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1A66FF]"
                    />
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="text-[12px] font-medium text-[#1A66FF]">{c.id}</p>
                    <p className="font-medium text-[#111827] dark:text-white">{c.name}</p>
                  </td>
                  <td className="py-3.5 px-3 leading-snug">
                    <p className="text-[12.5px] text-[#334155] dark:text-slate-200">{c.email}</p>
                    <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">{c.phone}</p>
                  </td>
                  <td className="py-3.5 px-3 font-medium text-[#111827] dark:text-white whitespace-nowrap">
                    {formatRM(c.totalSpent)}
                  </td>
                  <td className="py-3.5 px-3 text-[#475569] dark:text-slate-300 whitespace-nowrap">
                    {c.ordersCount} Order
                  </td>
                  <td className="py-3.5 px-3 max-w-[180px] truncate text-[12px] text-[#64748B] dark:text-slate-400">
                    {c.address || c.city}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(c);
                        }}
                        className="rounded-md p-1.5 text-[#64748B] hover:bg-[#EDF4FF] hover:text-[#1A66FF] dark:hover:bg-slate-800"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => openEdit(c, e)}
                        className="rounded-md p-1.5 text-[#64748B] hover:bg-[#EDF4FF] hover:text-[#1A66FF] dark:hover:bg-slate-800"
                        title="Edit customer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCustomer(c.id);
                          if (selected?.id === c.id) setSelected(null);
                        }}
                        className="rounded-md p-1.5 text-[#64748B] hover:bg-[#FEECEB] hover:text-[#DC2626] dark:hover:bg-rose-500/15"
                        title="Delete customer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!paged.length && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#64748B]">
                    No customers match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E9EE] px-5 py-3.5 text-[12px] text-[#64748B] dark:border-slate-800 dark:text-slate-400">
          <span>
            <strong className="text-[#111827] dark:text-white">
              {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1} -{' '}
              {Math.min(safePage * PAGE_SIZE, filtered.length)}
            </strong>{' '}
            of {filtered.length} Customers
          </span>

          <div className="flex items-center gap-2">
            <span>The page on</span>
            <select
              value={safePage}
              onChange={(e) => setPage(Number(e.target.value))}
              className="rounded-md border border-[#E7E9EE] bg-white px-2 py-1 text-[12px] font-medium text-[#111827] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <button
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-[#E7E9EE] p-1 text-[#475569] hover:bg-[#F3F5F8] disabled:opacity-35 dark:border-slate-700 dark:text-slate-300"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-[#E7E9EE] p-1 text-[#475569] hover:bg-[#F3F5F8] disabled:opacity-35 dark:border-slate-700 dark:text-slate-300"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Customer Detail Slide-over Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-[65] flex justify-end bg-slate-950/35 backdrop-blur-[1px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="animate-slide-in-right flex h-full w-full max-w-md flex-col border-l border-[#E7E9EE] bg-white shadow-xl dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between border-b border-[#E7E9EE] px-6 py-4 dark:border-slate-800">
              <div>
                <p className="text-[12px] font-medium text-[#1A66FF]">{selected.id}</p>
                <h3 className="text-[17px] font-semibold text-[#111827] dark:text-white">
                  {selected.name}
                </h3>
                {selected.company && (
                  <p className="text-xs text-[#64748B] dark:text-slate-400">{selected.company}</p>
                )}
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-md p-1 text-[#64748B] hover:bg-[#F3F5F8] dark:hover:bg-slate-800"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div className="flex items-center gap-2">
                <StatusBadge status={selected.status} />
                <span className="text-xs text-[#64748B] dark:text-slate-400">
                  Joined {formatDate(selected.joinedAt)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#E7E9EE] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                  <p className="text-[11px] text-[#64748B]">Total Purchases</p>
                  <p className="mt-1 text-[17px] font-bold text-[#111827] dark:text-white">
                    {formatRM(selected.totalSpent)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E7E9EE] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                  <p className="text-[11px] text-[#64748B]">Order QTY</p>
                  <p className="mt-1 text-[17px] font-bold text-[#111827] dark:text-white">
                    {selected.ordersCount} Orders
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-[#E7E9EE] p-4 text-[12.5px] text-[#475569] dark:border-slate-800 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#94A3B8]" /> {selected.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#94A3B8]" /> {selected.phone}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />{' '}
                  {selected.address || selected.city}
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" /> Active since{' '}
                  {formatDate(selected.joinedAt)}
                </p>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#111827] dark:text-white">
                  Account Notes
                </p>
                <p className="rounded-lg border border-[#E7E9EE] bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-[#475569] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
                  {selected.notes || 'No notes yet.'}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-[#111827] dark:text-white">
                  Invoice History ({customerInvoices.length})
                </p>
                <div className="space-y-2">
                  {customerInvoices.map((inv) => {
                    const { total } = calcInvoiceTotal(inv);
                    return (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between rounded-lg border border-[#E7E9EE] p-3 dark:border-slate-800"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[#1A66FF]" />
                          <div>
                            <p className="text-xs font-semibold text-[#111827] dark:text-white">
                              {inv.id}
                            </p>
                            <p className="text-[11px] text-[#64748B]">
                              {formatDate(inv.issueDate)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-semibold text-[#111827] dark:text-white">
                            {formatRM(total)}
                          </p>
                          <StatusBadge status={inv.status} className="mt-1" />
                        </div>
                      </div>
                    );
                  })}
                  {!customerInvoices.length && (
                    <p className="text-xs text-[#94A3B8]">No invoices recorded yet.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-[#E7E9EE] p-4 dark:border-slate-800">
              <button
                onClick={(e) => openEdit(selected, e)}
                className="flex-1 rounded-lg bg-[#1A66FF] py-2 text-xs font-semibold text-white hover:bg-[#1455DB]"
              >
                Edit Customer
              </button>
              <button
                onClick={() => {
                  deleteCustomer(selected.id);
                  setSelected(null);
                }}
                className="rounded-lg border border-[#E7E9EE] px-4 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FEECEB] dark:border-slate-700"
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
        title={editing ? 'Edit Customer' : 'Add Customer'}
        subtitle="Changes are saved locally in your browser"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Full Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Company
              </label>
              <input
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Phone
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Address
              </label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Active">Active</option>
                <option value="VIP">VIP</option>
                <option value="Lead">Lead</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Purchases (RM)
              </label>
              <input
                type="number"
                min="0"
                value={form.totalSpent}
                onChange={(e) => setForm({ ...form, totalSpent: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Notes
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#E7E9EE] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F3F5F8] dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1A66FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455DB]"
            >
              {editing ? 'Update' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
