import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Download,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/seedData';
import { formatRM, formatDate, downloadCSV } from '../utils/format';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import ProductThumb from '../components/ProductThumb';
import Modal from '../components/Modal';

const SWATCH_PRESETS = [
  { label: 'Navy', swatch: '#1E293B', accent: '#E2E8F0' },
  { label: 'Cobalt', swatch: '#1A66FF', accent: '#DBEAFE' },
  { label: 'Forest', swatch: '#1F4D3E', accent: '#D1FAE5' },
  { label: 'Sand', swatch: '#B08968', accent: '#F3ECE4' },
  { label: 'Stone', swatch: '#78716C', accent: '#E7E5E4' },
  { label: 'Charcoal', swatch: '#18181B', accent: '#94A3B8' },
];

const EMPTY_FORM = {
  id: '',
  name: '',
  category: 'Sneakers',
  price: 199,
  size: '42',
  qty: 50,
  status: 'Available',
  swatch: '#1E293B',
  accent: '#E2E8F0',
};

const PAGE_SIZE = 7;

export default function Products() {
  const {
    products,
    activeProductCategory,
    setActiveProductCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    addToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilter, setShowFilter] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const tabs = ['All', ...PRODUCT_CATEGORIES];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = activeProductCategory === 'All' || p.category === activeProductCategory;
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchStatus && matchQuery;
    });
  }, [products, activeProductCategory, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleAll = (checked) => {
    setSelectedIds(checked ? paged.map((p) => p.id) : []);
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      category: activeProductCategory === 'All' ? 'Sneakers' : activeProductCategory,
    });
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({ ...product });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateProduct(editing.id, {
        ...form,
        status: Number(form.qty) > 0 ? form.status : 'Out of Stock',
      });
    } else {
      addProduct(form);
    }
    setModalOpen(false);
  };

  const handleExport = () => {
    downloadCSV(
      'nexaops-products.csv',
      ['SKU', 'Product Name', 'Category', 'Price (RM)', 'Size', 'QTY', 'Date', 'Status'],
      filtered.map((p) => [p.id, p.name, p.category, p.price, p.size, p.qty, p.date, p.status])
    );
    addToast('Exported products catalog CSV');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Product"
        breadcrumbs={[
          { label: 'Dashboard' },
          { label: 'Product' },
          { label: activeProductCategory },
        ]}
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
              New Product
            </button>
          </>
        }
      />

      {/* Main White Card Container */}
      <div className="overflow-hidden rounded-xl border border-[#E7E9EE] bg-white dark:border-slate-800 dark:bg-[#111827]">
        {/* Search & Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search for id, name product"
              className="w-full rounded-lg border border-[#E7E9EE] bg-white py-2 pl-3.5 pr-9 text-[13px] text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {showFilter && (
            <div className="flex items-center gap-1.5">
              {['All', 'Available', 'Out of Stock'].map((st) => (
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

        {/* Category Underline Tabs (Culters Style) */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E7E9EE] px-5 dark:border-slate-800">
          {tabs.map((cat) => {
            const count =
              cat === 'All'
                ? products.length
                : products.filter((p) => p.category === cat).length;
            const active = activeProductCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setActiveProductCategory(cat);
                  setPage(1);
                  setSelectedIds([]);
                }}
                className={`relative whitespace-nowrap px-4 py-3 text-[13px] font-medium transition ${
                  active
                    ? 'text-[#1A66FF] dark:text-[#60A5FA]'
                    : 'text-[#64748B] hover:text-[#111827] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {cat} <span className="ml-1 text-[11px] opacity-75">({count})</span>
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-t-full bg-[#1A66FF]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E9EE] bg-[#F8FAFC] text-[11px] font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="w-10 py-3 pl-5">
                  <input
                    type="checkbox"
                    checked={paged.length > 0 && selectedIds.length === paged.length}
                    onChange={(e) => toggleAll(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1A66FF]"
                  />
                </th>
                <th className="py-3 px-3">Product</th>
                <th className="py-3 px-3">Price</th>
                <th className="py-3 px-3">Size</th>
                <th className="py-3 px-3">QTY</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E9EE] dark:divide-slate-800">
              {paged.map((p) => (
                <tr
                  key={p.id}
                  className="transition hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                >
                  <td className="py-3 pl-5">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggleOne(p.id)}
                      className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1A66FF]"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-3">
                      <ProductThumb category={p.category} swatch={p.swatch} accent={p.accent} />
                      <div className="leading-snug">
                        <button
                          onClick={() => setViewing(p)}
                          className="text-[12px] font-medium text-[#1A66FF] hover:underline"
                        >
                          {p.id}
                        </button>
                        <p className="font-medium text-[#111827] dark:text-white">{p.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-medium text-[#111827] dark:text-slate-200 whitespace-nowrap">
                    {formatRM(p.price)}
                  </td>
                  <td className="py-3 px-3 text-[#475569] dark:text-slate-300">{p.size}</td>
                  <td className="py-3 px-3 text-[#475569] dark:text-slate-300">{p.qty}</td>
                  <td className="py-3 px-3 text-[12px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                    {formatDate(p.date)}
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => setViewing(p)}
                        className="rounded-md p-1.5 text-[#64748B] transition hover:bg-[#EDF4FF] hover:text-[#1A66FF] dark:hover:bg-slate-800"
                        title="View product"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-md p-1.5 text-[#64748B] transition hover:bg-[#EDF4FF] hover:text-[#1A66FF] dark:hover:bg-slate-800"
                        title="Edit product"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-md p-1.5 text-[#64748B] transition hover:bg-[#FEECEB] hover:text-[#DC2626] dark:hover:bg-rose-500/15"
                        title="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!paged.length && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#64748B] dark:text-slate-400">
                    No products found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination (Culters Style) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E9EE] px-5 py-3.5 text-[12px] text-[#64748B] dark:border-slate-800 dark:text-slate-400">
          <span>
            <strong className="text-[#111827] dark:text-white">
              {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1} -{' '}
              {Math.min(safePage * PAGE_SIZE, filtered.length)}
            </strong>{' '}
            of {filtered.length} Items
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

      {/* Add / Edit Product Modal (2-Column Figma Add Product style) */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add Product'}
        subtitle="Product Information & visual preview"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 md:grid-cols-5">
          <div className="md:col-span-3 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                SKU (optional)
              </label>
              <input
                disabled={Boolean(editing)}
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="Auto-generated if empty"
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] disabled:bg-[#F7F8FA] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Product Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Kanky Horizon (Cloud)"
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                  Size
                </label>
                <input
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                  placeholder="42 / L / OS"
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                  Price (RM)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                  Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155] dark:text-slate-300">
                Status Product
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Available">Available</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col justify-between gap-4">
            <div className="rounded-xl border border-[#E7E9EE] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="mb-3 text-xs font-medium text-[#334155] dark:text-slate-300">
                Preview &amp; Colorway
              </p>
              <div className="flex justify-center py-4">
                <div className="scale-150">
                  <ProductThumb
                    category={form.category}
                    swatch={form.swatch}
                    accent={form.accent}
                    size="lg"
                  />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {SWATCH_PRESETS.map((preset) => (
                  <button
                    type="button"
                    key={preset.label}
                    onClick={() =>
                      setForm({ ...form, swatch: preset.swatch, accent: preset.accent })
                    }
                    className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                      form.swatch === preset.swatch
                        ? 'border-[#1A66FF] bg-[#EDF4FF] text-[#1A66FF] dark:bg-[#1A66FF]/15'
                        : 'border-[#E7E9EE] bg-white text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: preset.swatch }}
                    />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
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
                {editing ? 'Update' : 'Save Product'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Product Detail Quick View */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? viewing.name : ''}
        subtitle={viewing ? `SKU ${viewing.id} · ${viewing.category}` : ''}
      >
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-xl border border-[#E7E9EE] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <ProductThumb
                category={viewing.category}
                swatch={viewing.swatch}
                accent={viewing.accent}
                size="lg"
              />
              <div>
                <p className="text-xl font-bold text-[#111827] dark:text-white">
                  {formatRM(viewing.price)}
                </p>
                <div className="mt-1">
                  <StatusBadge status={viewing.status} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-[#E7E9EE] p-3 dark:border-slate-800">
                <p className="text-[11px] text-[#64748B]">Size</p>
                <p className="mt-0.5 text-sm font-semibold text-[#111827] dark:text-white">
                  {viewing.size}
                </p>
              </div>
              <div className="rounded-lg border border-[#E7E9EE] p-3 dark:border-slate-800">
                <p className="text-[11px] text-[#64748B]">Stock QTY</p>
                <p className="mt-0.5 text-sm font-semibold text-[#111827] dark:text-white">
                  {viewing.qty}
                </p>
              </div>
              <div className="rounded-lg border border-[#E7E9EE] p-3 dark:border-slate-800">
                <p className="text-[11px] text-[#64748B]">Updated</p>
                <p className="mt-0.5 text-xs font-semibold text-[#111827] dark:text-white">
                  {formatDate(viewing.date)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
