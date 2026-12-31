import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { INITIAL_SEED_DATA, AVATAR_GRADIENTS } from '../data/seedData';

const STORAGE_KEY = 'nexaops_demo_state_v1';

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
    };
  } catch {
    return INITIAL_SEED_DATA;
  }
}

export const ADMIN_ONLY_PAGES = ['invoices', 'reports', 'settings'];

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [activePage, setActivePage] = useState('overview');
  const [toasts, setToasts] = useState([]);
  const [commandOpen, setCommandOpen] = useState(false);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  // Apply dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  // Keyboard shortcut Ctrl/Cmd + K for Command Palette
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
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setRole = useCallback(
    (newRole) => {
      setState((prev) => ({ ...prev, role: newRole }));
      if (newRole === 'Staff' && ADMIN_ONLY_PAGES.includes(activePage)) {
        setActivePage('overview');
        addToast('Switched to Staff view — finance & admin modules hidden', 'info');
      } else {
        addToast(`Switched preview role to ${newRole}`, 'info');
      }
    },
    [activePage, addToast]
  );

  const navigate = useCallback(
    (page) => {
      if (state.role === 'Staff' && ADMIN_ONLY_PAGES.includes(page)) {
        addToast('Restricted to Admin role. Switch role to access.', 'warning');
        return;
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
      addToast('Company branding updated live');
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
          }, 1000) + 1;
        const newCustomer = {
          ...data,
          id: `CUS-${nextNum}`,
          totalSpent: Number(data.totalSpent) || 0,
          ordersCount: Number(data.ordersCount) || 0,
          joinedAt: new Date().toISOString().slice(0, 10),
          gradient: AVATAR_GRADIENTS[nextNum % AVATAR_GRADIENTS.length],
        };
        return { ...prev, customers: [newCustomer, ...prev.customers] };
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
      addToast('New invoice created');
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
      addToast(`${id} marked as Paid — dashboard KPIs updated`);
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
      addToast('New order added to board');
    },
    [addToast]
  );

  const updateOrderStatus = useCallback(
    (id, status) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
      }));
      addToast(`${id} moved to ${status}`);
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
        const created = {
          ...member,
          id: `TM-${String(idx).padStart(2, '0')}`,
          status: 'Active',
          gradient: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length],
        };
        return { ...prev, team: [...prev.team, created] };
      });
      addToast(`${member.name} joined the team`);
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
    addToast('Demo data restored to defaults', 'info');
  }, [addToast]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        activePage,
        toasts,
        commandOpen,
        setCommandOpen,
        navigate,
        setRole,
        toggleDarkMode,
        updateCompany,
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
