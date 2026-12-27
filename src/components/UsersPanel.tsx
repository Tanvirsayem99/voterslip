import React, { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { AppUser, Language, SpreadsheetInfo } from '../types';

interface UsersPanelProps {
  users: AppUser[];
  spreadsheet: SpreadsheetInfo | null;
  lang: Language;
  loading: boolean;
  onSync: () => void;
  onToggleBlock: (user: AppUser) => void;
  onSaveNotes: (email: string, notes: string) => Promise<void>;
  onAddPreBlock: (email: string, notes: string) => Promise<void>;
  onDeleteUser: (user: AppUser) => void;
}

function formatDateTime(iso: string, lang: Language): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function UsersPanel({
  users,
  spreadsheet,
  lang,
  loading,
  onSync,
  onToggleBlock,
  onSaveNotes,
  onAddPreBlock,
  onDeleteUser,
}: UsersPanelProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'blocked'>('all');
  const [editingEmail, setEditingEmail] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newNote, setNewNote] = useState('');
  const [adding, setAdding] = useState(false);

  const stats = useMemo(() => {
    const total = users.length;
    const blocked = users.filter((u) => u.status === 'blocked').length;
    const active = total - blocked;
    return { total, active, blocked };
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === 'active' && u.status !== 'active') return false;
      if (filter === 'blocked' && u.status !== 'blocked') return false;
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        (u.displayName || '').toLowerCase().includes(q) ||
        (u.notes || '').toLowerCase().includes(q)
      );
    });
  }, [users, query, filter]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newEmail.trim().toLowerCase();
    if (!clean || !clean.includes('@')) return;
    setAdding(true);
    try {
      await onAddPreBlock(clean, newNote.trim());
      setNewEmail('');
      setNewNote('');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111827] flex items-center gap-2">
            <Users className="w-5 h-5 brand-text" />
            {lang === 'bn' ? 'ইউজার ও লগইন নিয়ন্ত্রণ' : 'Users & Access Control'}
          </h2>
          <p className="text-xs text-[#6B7280] mt-1">
            {lang === 'bn'
              ? 'জিমেইল দিয়ে লগইন করা সকল ইউজারের তালিকা Google Sheet-এর "Users" ট্যাবে সংরক্ষিত হয়।'
              : 'All Gmail logins sync with the "Users" tab inside your Master Google Sheet.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {spreadsheet && (
            <a
              href={spreadsheet.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E4E7EC] bg-white hover:bg-[#F9FAFB] rounded-lg whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'Google Sheet খুলুন' : 'Open Sheet'}
            </a>
          )}
          <button
            type="button"
            onClick={onSync}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg brand-btn cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {lang === 'bn' ? 'শিট সিঙ্ক করুন' : 'Sync with Sheet'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-4">
          <div className="text-xs text-[#6B7280]">
            {lang === 'bn' ? 'মোট লগইন ইউজার' : 'Total Users'}
          </div>
          <div className="text-2xl font-bold text-[#111827] mt-1 tabular-nums">
            {stats.total}
          </div>
        </div>
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-4">
          <div className="text-xs text-[#15803D]">
            {lang === 'bn' ? 'সক্রিয় ইউজার' : 'Active Users'}
          </div>
          <div className="text-2xl font-bold text-[#15803D] mt-1 tabular-nums">
            {stats.active}
          </div>
        </div>
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-4">
          <div className="text-xs text-[#B91C1C]">
            {lang === 'bn' ? 'ব্লক করা ইউজার' : 'Blocked Users'}
          </div>
          <div className="text-2xl font-bold text-[#B91C1C] mt-1 tabular-nums">
            {stats.blocked}
          </div>
        </div>
      </div>

      {/* Direct Sheet Control Note */}
      <div className="px-4 py-3 bg-[#F8FAFC] border border-[#E4E7EC] rounded-xl text-xs text-[#475569]">
        {lang === 'bn'
          ? 'টিপস: আপনি চাইলে সরাসরি Google Sheet-এর "Users" ট্যাবে গিয়ে যেকোনো নরমাল ইউজারের status কলামে "blocked" লিখলে তিনি অটোমেটিক ব্লক হয়ে যাবেন, এবং "active" লিখলে আবার আনব্লক হবেন। এডমিন অ্যাকাউন্ট কখনো ব্লক হবে না।'
          : 'Tip: You can also open the "Users" tab directly in Google Sheets and set any user\'s status column to "blocked" or "active" to control access.'}
      </div>

      {/* Pre-block / Add Gmail Form */}
      <form
        onSubmit={handleAddSubmit}
        className="bg-white border border-[#E4E7EC] rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-[11px] font-medium text-[#374151] mb-1">
            {lang === 'bn' ? 'নির্দিষ্ট Gmail ব্লক তালিকাভুক্ত করুন' : 'Pre-block a Gmail Address'}
          </label>
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="example@gmail.com"
            className="w-full h-9 px-3 text-xs border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-black/10"
          />
        </div>
        <div className="flex-1">
          <label className="block text-[11px] font-medium text-[#374151] mb-1">
            {lang === 'bn' ? 'কারণ / নোট (ঐচ্ছিক)' : 'Reason / Note (optional)'}
          </label>
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder={lang === 'bn' ? 'যেমন: অনুমোদিত নয়' : 'e.g. Unauthorized account'}
            className="w-full h-9 px-3 text-xs border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-black/10"
          />
        </div>
        <button
          type="submit"
          disabled={adding}
          className="h-9 px-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-lg cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          <UserPlus className="w-3.5 h-3.5" />
          {lang === 'bn' ? 'ব্লক তালিকায় যোগ করুন' : 'Add as Blocked'}
        </button>
      </form>

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'bn' ? 'ইমেইল, নাম বা নোট দিয়ে খুঁজুন...' : 'Search by email, name, or note...'
            }
            className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-[#E4E7EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-black/10"
          />
        </div>

        <div className="inline-flex bg-white border border-[#E4E7EC] rounded-lg p-1 gap-1">
          {(['all', 'active', 'blocked'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                filter === key
                  ? 'brand-soft-bg font-semibold'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              {key === 'all'
                ? lang === 'bn'
                  ? 'সব'
                  : 'All'
                : key === 'active'
                ? lang === 'bn'
                  ? 'সক্রিয়'
                  : 'Active'
                : lang === 'bn'
                ? 'ব্লকড'
                : 'Blocked'}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9FAFB] border-b border-[#E4E7EC] text-[#4B5563]">
              <tr>
                <th className="px-4 py-3 font-semibold">{lang === 'bn' ? 'ইউজার' : 'User'}</th>
                <th className="px-4 py-3 font-semibold">{lang === 'bn' ? 'ভূমিকা' : 'Role'}</th>
                <th className="px-4 py-3 font-semibold">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                <th className="px-4 py-3 font-semibold">{lang === 'bn' ? 'লগইন সংখ্যা' : 'Logins'}</th>
                <th className="px-4 py-3 font-semibold">{lang === 'bn' ? 'সর্বশেষ লগইন' : 'Last Login'}</th>
                <th className="px-4 py-3 font-semibold">{lang === 'bn' ? 'নোট' : 'Note'}</th>
                <th className="px-4 py-3 font-semibold text-right">{lang === 'bn' ? 'একশন' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#6B7280]">
                    {lang === 'bn'
                      ? 'কোনো লগইন ইউজার পাওয়া যায়নি।'
                      : 'No matching user records found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const isAdminRole = u.role === 'admin';
                  const isBlocked = u.status === 'blocked';
                  const isEditing = editingEmail === u.email;
                  return (
                    <tr key={u.email} className="hover:bg-[#F9FAFB]/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5 min-w-[200px]">
                          {u.photoUrl ? (
                            <img
                              src={u.photoUrl}
                              alt={u.displayName || u.email}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full object-cover border border-[#E4E7EC] shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-[#F3F4F6] text-[#374151] font-semibold flex items-center justify-center shrink-0 uppercase">
                              {(u.displayName || u.email).slice(0, 1)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-[#111827] truncate">
                              {u.displayName || u.email.split('@')[0]}
                            </div>
                            <div className="text-[11px] font-mono text-[#6B7280] truncate">
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {isAdminRole ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-semibold">
                            <ShieldCheck className="w-3 h-3" />
                            {lang === 'bn' ? 'এডমিন' : 'Admin'}
                          </span>
                        ) : (
                          <span className="text-[#4B5563]">
                            {lang === 'bn' ? 'ইউজার' : 'User'}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {isBlocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] font-semibold">
                            <Ban className="w-3 h-3" />
                            {lang === 'bn' ? 'ব্লকড' : 'Blocked'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            {lang === 'bn' ? 'সক্রিয়' : 'Active'}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 tabular-nums text-[#374151]">
                        {u.loginCount}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-[#6B7280]">
                        {formatDateTime(u.lastLoginAt, lang)}
                      </td>

                      <td className="px-4 py-3 min-w-[170px]">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              className="h-7 px-2 text-xs border border-[#D1D5DB] rounded-md w-full"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await onSaveNotes(u.email, noteDraft);
                                setEditingEmail(null);
                              }}
                              className="px-2 h-7 text-[11px] font-semibold brand-btn rounded-md cursor-pointer"
                            >
                              {lang === 'bn' ? 'সেভ' : 'Save'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEmail(u.email);
                              setNoteDraft(u.notes || '');
                            }}
                            className="text-left text-[#4B5563] hover:text-[#111827] hover:underline cursor-pointer"
                          >
                            {u.notes || (lang === 'bn' ? 'নোট যোগ করুন...' : 'Add note...')}
                          </button>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {isAdminRole ? (
                          <span className="text-[11px] text-[#9CA3AF]">
                            {lang === 'bn' ? 'সুরক্ষিত' : 'Protected'}
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onToggleBlock(u)}
                              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                                isBlocked
                                  ? 'bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]'
                                  : 'bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]'
                              }`}
                            >
                              {isBlocked
                                ? lang === 'bn'
                                  ? 'আনব্লক'
                                  : 'Unblock'
                                : lang === 'bn'
                                ? 'ব্লক'
                                : 'Block'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteUser(u)}
                              className="p-1.5 text-[#6B7280] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                              title={lang === 'bn' ? 'তালিকা থেকে মুছুন' : 'Remove record'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
