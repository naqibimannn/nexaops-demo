import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { INITIAL_SEED_DATA } from '../data/seedData';

const STORAGE_KEY = 'nexaops_demo_state_v3';

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED_DATA;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_SEED_DATA,
      ...parsed,
      company: {
        ...INITIAL_SEED_DATA.company,
        ...(parsed.company || {}),
      },
      profile: {
        ...INITIAL_SEED_DATA.profile,
        ...(parsed.profile || {}),
      },
    };
  } catch {
    return INITIAL_SEED_DATA;
  }
}

export const ADMIN_ONLY_PAGES = ['reports', 'settings'];

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [activePage, setActivePage] = useState('overview');
  const [activeProductCategory, setActiveProductCategory] = useState('All');
  const [transactionTab, setTransactionTab] = useState('orders');
  const [toasts, setToasts] = useState([]);
  const [commandOpen, setCommandOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(state.darkMode));
  }, [state.darkMode]);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setRole = useCallback(
    (newRole) => {
      setState((prev) => ({ ...prev, role: newRole }));
      if (newRole === 'Staff' && ADMIN_ONLY_PAGES.includes(activePage)) {
        setActivePage('overview');
        addToast('Switched to Staff role — Reports & Settings hidden', 'info');
      } else if (newRole === 'Staff' && transactionTab === 'invoices') {
        setTransactionTab('orders');
        addToast('Switched to Staff role — Billing tab hidden', 'info');
      } else {
        addToast(`Active preview role: ${newRole}`, 'info');
      }
    },
    [activePage, transactionTab, addToast]
  );

  const navigate = useCallback(
    (page, options = {}) => {
      if (state.role === 'Staff' && ADMIN_ONLY_PAGES.includes(page)) {
        addToast('Admin permission required. Switch role to view.', 'warning');
        return;
      }
      if (page === 'products' && options.category) {
        setActiveProductCategory(options.category);
      }
      if (page === 'transactions' && options.tab) {
        if (state.role === 'Staff' && options.tab === 'invoices') {
          setTransactionTab('orders');
        } else {
          setTransactionTab(options.tab);
        }
      }
      setActivePage(page);
    },
    [state.role, addToast]
  );

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const updateCompany = useCallback(
    (updates) => {
      setState((prev) => ({
        ...prev,
        company: { ...prev.company, ...updates },
      }));
      addToast('Store branding updated');
    },
    [addToast]
  );

  const updateProfile = useCallback(
    (updates) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...updates },
      }));
      addToast('Profile information updated');
    },
    [addToast]
  );

  // Products CRUD
  const addProduct = useCallback(
    (data) => {
      setState((prev) => {
        const nextNum =
          prev.products.reduce((max, p) => {
            const n = parseInt(p.id, 10);
            return Number.isNaN(n) ? max : Math.max(max, n);
          }, 21500) + 1;
        const qty = Number(data.qty) || 0;
        const created = {
          ...data,
          id: data.id?.trim() || String(nextNum).padStart(6, '0'),
          price: Number(data.price) || 0,
          qty,
          status: qty > 0 ? data.status || 'Available' : 'Out of Stock',
          date: new Date().toISOString().slice(0, 10),
        };
        return { ...prev, products: [created, ...prev.products] };
      });
      addToast(`Product "${data.name}" added`);
    },
    [addToast]
  );

  const updateProduct = useCallback(
    (id, updates) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                price: Number(updates.price ?? p.price),
                qty: Number(updates.qty ?? p.qty),
              }
            : p
        ),
      }));
      addToast('Product updated');
    },
    [addToast]
  );

  const deleteProduct = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
      }));
      addToast(`Product ${id} deleted`, 'info');
    },
    [addToast]
  );

  // Customers CRUD
  const addCustomer = useCallback(
    (data) => {
      setState((prev) => {
        const nextNum =
          prev.customers.reduce((max, c) => {
            const n = parseInt(c.id.replace(/\D/g, ''), 10);
            return Number.isNaN(n) ? max : Math.max(max, n);
          }, 12450) + 1;
        const created = {
          ...data,
          id: `ID${nextNum}`,
          totalSpent: Number(data.totalSpent) || 0,
          ordersCount: Number(data.ordersCount) || 0,
          joinedAt: new Date().toISOString().slice(0, 10),
        };
        return { ...prev, customers: [created, ...prev.customers] };
      });
      addToast(`Customer "${data.name}" added`);
    },
    [addToast]
  );

  const updateCustomer = useCallback(
    (id, updates) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === id
            ? {
                ...c,
                ...updates,
                totalSpent: Number(updates.totalSpent ?? c.totalSpent),
              }
            : c
        ),
      }));
      addToast('Customer profile updated');
    },
    [addToast]
  );

  const deleteCustomer = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.filter((c) => c.id !== id),
      }));
      addToast('Customer removed', 'info');
    },
    [addToast]
  );

  // Invoices CRUD
  const addInvoice = useCallback(
    (invoice) => {
      setState((prev) => {
        const nextNum =
          prev.invoices.reduce((max, inv) => {
            const parts = inv.id.split('-');
            const n = parseInt(parts[parts.length - 1], 10);
            return Number.isNaN(n) ? max : Math.max(max, n);
          }, 100) + 1;
        const created = {
          ...invoice,
          id: `INV-2026-${String(nextNum).padStart(3, '0')}`,
        };
        return { ...prev, invoices: [created, ...prev.invoices] };
      });
      addToast('Invoice created');
    },
    [addToast]
  );

  const markInvoicePaid = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        invoices: prev.invoices.map((inv) =>
          inv.id === id ? { ...inv, status: 'Paid' } : inv
        ),
      }));
      addToast(`${id} marked as Paid`);
    },
    [addToast]
  );

  const deleteInvoice = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        invoices: prev.invoices.filter((inv) => inv.id !== id),
      }));
      addToast(`Invoice ${id} deleted`, 'info');
    },
    [addToast]
  );

  // Orders CRUD
  const addOrder = useCallback(
    (order) => {
      setState((prev) => {
        const nextNum =
          prev.orders.reduce((max, o) => {
            const n = parseInt(o.id.replace(/\D/g, ''), 10);
            return Number.isNaN(n) ? max : Math.max(max, n);
          }, 8840) + 1;
        const created = {
          ...order,
          id: `ORD-${nextNum}`,
          amount: Number(order.amount) || 0,
        };
        return { ...prev, orders: [created, ...prev.orders] };
      });
      addToast('New order added');
    },
    [addToast]
  );

  const updateOrderStatus = useCallback(
    (id, status) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
      }));
      addToast(`${id} updated to ${status}`);
    },
    [addToast]
  );

  const deleteOrder = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.filter((o) => o.id !== id),
      }));
      addToast(`Order ${id} removed`, 'info');
    },
    [addToast]
  );

  // Team CRUD
  const addTeamMember = useCallback(
    (member) => {
      setState((prev) => {
        const idx = prev.team.length + 1;
        return {
          ...prev,
          team: [
            ...prev.team,
            { ...member, id: `TM-${String(idx).padStart(2, '0')}`, status: 'Active' },
          ],
        };
      });
      addToast(`${member.name} added to team`);
    },
    [addToast]
  );

  const removeTeamMember = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        team: prev.team.filter((m) => m.id !== id),
      }));
      addToast('Team member removed', 'info');
    },
    [addToast]
  );

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_SEED_DATA);
    setActivePage('overview');
    setActiveProductCategory('All');
    setTransactionTab('orders');
    addToast('Demo data restored to defaults', 'info');
  }, [addToast]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        activePage,
        activeProductCategory,
        setActiveProductCategory,
        transactionTab,
        setTransactionTab,
        toasts,
        commandOpen,
        setCommandOpen,
        helpOpen,
        setHelpOpen,
        navigate,
        setRole,
        toggleDarkMode,
        updateCompany,
        updateProfile,
        addProduct,
        updateProduct,
        deleteProduct,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addInvoice,
        markInvoicePaid,
        deleteInvoice,
        addOrder,
        updateOrderStatus,
        deleteOrder,
        addTeamMember,
        removeTeamMember,
        resetDemo,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
