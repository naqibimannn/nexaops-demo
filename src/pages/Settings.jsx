import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/format';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function Settings() {
  const {
    profile,
    updateProfile,
    company,
    updateCompany,
    team,
    addTeamMember,
    removeTeamMember,
    addToast,
  } = useApp();

  const [tab, setTab] = useState('account');
  const [profileForm, setProfileForm] = useState(profile);
  const [brandForm, setBrandForm] = useState(company);
  const [memberOpen, setMemberOpen] = useState(false);
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    role: 'Staff',
    department: 'Operations',
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(profileForm);
  };

  const handleSaveBrand = (e) => {
    e.preventDefault();
    updateCompany(brandForm);
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!memberForm.name.trim() || !memberForm.email.trim()) return;
    addTeamMember(memberForm);
    setMemberForm({ name: '', email: '', role: 'Staff', department: 'Operations' });
    setMemberOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Account & Settings"
        breadcrumbs={[
          { label: 'Dashboard' },
          { label: 'Settings' },
          { label: tab === 'account' ? 'Account' : tab === 'company' ? 'Company' : 'Team' },
        ]}
      />

      <div className="overflow-hidden rounded-xl border border-[#E7E9EE] bg-white dark:border-slate-800 dark:bg-[#111827]">
        {/* Underline Tabs (Culters Account & Settings style) */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E7E9EE] px-6 dark:border-slate-800">
          {[
            { id: 'account', label: 'Account' },
            { id: 'company', label: 'Company Branding' },
            { id: 'team', label: `Team & Roles (${team.length})` },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`relative whitespace-nowrap px-4 py-3.5 text-[13px] font-medium transition ${
                  active
                    ? 'text-[#1A66FF] dark:text-[#60A5FA]'
                    : 'text-[#64748B] hover:text-[#111827] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-t-full bg-[#1A66FF]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Account Tab (Matches Figma Profile Information + Contact Detail) */}
        {tab === 'account' && (
          <form onSubmit={handleSaveProfile} className="p-6 space-y-6">
            {/* Profile Information */}
            <div className="rounded-xl border border-[#E7E9EE] p-5 dark:border-slate-800">
              <h2 className="text-[15px] font-semibold text-[#111827] dark:text-white">
                Profile Information
              </h2>

              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1A66FF] text-base font-bold text-white">
                  {getInitials(`${profileForm.firstName} ${profileForm.lastName}`)}
                </div>
                <button
                  type="button"
                  onClick={() => addToast('Avatar upload simulated in demo', 'info')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E9EE] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition hover:bg-[#F3F5F8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Change Picture
                  <Pencil className="h-3 w-3" />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    First Name
                  </label>
                  <input
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                    className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Last Name
                  </label>
                  <input
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                    className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Gender
                  </label>
                  <select
                    value={profileForm.gender}
                    onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                    className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={profileForm.dob}
                    onChange={(e) => setProfileForm({ ...profileForm, dob: e.target.value })}
                    className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="submit"
                  className="rounded-lg bg-[#1A66FF] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#1455DB]"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={() => setProfileForm(profile)}
                  className="rounded-lg border border-[#E7E9EE] px-4 py-2 text-xs font-medium text-[#475569] hover:bg-[#F3F5F8] dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Contact Detail Card */}
            <div className="rounded-xl border border-[#E7E9EE] p-5 dark:border-slate-800">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#111827] dark:text-white">
                  Contact Detail
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Phone Number
                  </label>
                  <input
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Country
                  </label>
                  <input
                    value={profileForm.country}
                    onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                    className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Address
                  </label>
                  <input
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Company Branding Tab */}
        {tab === 'company' && (
          <form onSubmit={handleSaveBrand} className="p-6 max-w-2xl space-y-4">
            <p className="text-[13px] text-[#64748B]">
              Changes here immediately update the sidebar store switcher and printable tax invoices.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#64748B]">
                  Store Display Name
                </label>
                <input
                  required
                  value={brandForm.name}
                  onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#64748B]">
                  Legal Entity Name
                </label>
                <input
                  value={brandForm.legalName}
                  onChange={(e) => setBrandForm({ ...brandForm, legalName: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#64748B]">
                  Billing Email
                </label>
                <input
                  type="email"
                  value={brandForm.email}
                  onChange={(e) => setBrandForm({ ...brandForm, email: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#64748B]">
                  Phone
                </label>
                <input
                  value={brandForm.phone}
                  onChange={(e) => setBrandForm({ ...brandForm, phone: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#64748B]">
                  Business Address
                </label>
                <textarea
                  rows={2}
                  value={brandForm.address}
                  onChange={(e) => setBrandForm({ ...brandForm, address: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E9EE] bg-white px-3.5 py-2 text-[13px] focus:border-[#1A66FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#1A66FF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1455DB]"
            >
              Update Store Branding
            </button>
          </form>
        )}

        {/* Team Tab */}
        {tab === 'team' && (
          <div>
            <div className="flex items-center justify-between px-6 py-4">
              <p className="text-[13px] text-[#64748B]">
                Manage team members and workspace permissions.
              </p>
              <button
                onClick={() => setMemberOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A66FF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1455DB]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Member
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-[13px]">
                <thead>
                  <tr className="border-y border-[#E7E9EE] bg-[#F8FAFC] text-[11px] font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                    <th className="py-3 pl-6 pr-3">Member</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 pl-3 pr-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E9EE] dark:divide-slate-800">
                  {team.map((m) => (
                    <tr key={m.id}>
                      <td className="py-3.5 pl-6 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EDF4FF] text-xs font-semibold text-[#1A66FF] dark:bg-[#1A66FF]/15">
                            {getInitials(m.name)}
                          </div>
                          <div>
                            <p className="font-medium text-[#111827] dark:text-white">{m.name}</p>
                            <p className="text-[11.5px] text-[#64748B]">{m.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-[#475569] dark:text-slate-300">
                        {m.department}
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge status={m.role} />
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge status={m.status} />
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right">
                        {m.id !== 'TM-01' && (
                          <button
                            onClick={() => removeTeamMember(m.id)}
                            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#FEECEB] hover:text-[#DC2626]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      <Modal
        open={memberOpen}
        onClose={() => setMemberOpen(false)}
        title="Add Team Member"
        subtitle="Assign role and department"
      >
        <form onSubmit={handleAddMember} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Full Name *</label>
            <input
              required
              value={memberForm.name}
              onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
              className="w-full rounded-lg border border-[#E7E9EE] px-3 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Email *</label>
            <input
              required
              type="email"
              value={memberForm.email}
              onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
              className="w-full rounded-lg border border-[#E7E9EE] px-3 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Role</label>
              <select
                value={memberForm.role}
                onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] px-3 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Staff">Staff</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Department</label>
              <input
                value={memberForm.department}
                onChange={(e) => setMemberForm({ ...memberForm, department: e.target.value })}
                className="w-full rounded-lg border border-[#E7E9EE] px-3 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMemberOpen(false)}
              className="rounded-lg border border-[#E7E9EE] px-4 py-2 text-xs font-semibold text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1A66FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455DB]"
            >
              Add Member
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
