import React from 'react';
import Modal from './Modal';
import { useApp } from '../context/AppContext';

export default function HelpModal() {
  const { helpOpen, setHelpOpen } = useApp();

  return (
    <Modal
      open={helpOpen}
      onClose={() => setHelpOpen(false)}
      title="Help & Interactive Demo Guide"
      subtitle="Quick overview of available actions and shortcuts"
    >
      <div className="space-y-4 text-[13px] text-[#475569] dark:text-slate-300">
        <div className="rounded-lg border border-[#E7E9EE] bg-[#F7F8FA] p-4 dark:border-slate-800 dark:bg-slate-800/40 space-y-2">
          <p className="font-semibold text-[#111827] dark:text-white">What you can test in this demo</p>
          <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed">
            <li>Switch between <strong>Admin</strong> and <strong>Staff</strong> via the user menu to preview role-based access (RBAC).</li>
            <li>Add, edit, or delete products, customers, orders, and printable invoices.</li>
            <li>Use <strong>Dark Mode</strong> in the left sidebar or update store branding in Account &amp; Settings.</li>
            <li>All edits are saved locally in your browser and can be reset anytime.</li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Keyboard Shortcuts
          </p>
          <div className="flex items-center justify-between border-b border-[#E7E9EE] py-2 text-xs dark:border-slate-800">
            <span>Open Quick Search</span>
            <kbd className="rounded border border-[#E7E9EE] bg-[#F7F8FA] px-2 py-0.5 font-semibold text-[#111827] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Ctrl + K
            </kbd>
          </div>
          <div className="flex items-center justify-between py-2 text-xs">
            <span>Close any modal or palette</span>
            <kbd className="rounded border border-[#E7E9EE] bg-[#F7F8FA] px-2 py-0.5 font-semibold text-[#111827] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Esc
            </kbd>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={() => setHelpOpen(false)}
            className="rounded-lg bg-[#1A66FF] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1455DB]"
          >
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
}
