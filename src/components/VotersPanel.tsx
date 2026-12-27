import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  X,
  Database,
  Pencil,
} from 'lucide-react';
import { FIELD_LIMITS, Gender, Language, Voter } from '../types';
import { formatCount, formatNum, getGenderLabel, T } from '../lib/i18n';
import { exportVotersToCsv, parseVotersFromCsv } from '../lib/exportPdf';

interface VotersPanelProps {
  voters: Voter[];
  ownerId: string;
  defaultPollingCenter: string;
  lang: Language;
  loading: boolean;
  onSaveVoter: (voter: Voter) => Promise<void>;
  onDeleteVoter: (voterId: string) => Promise<void>;
  onImportVoters: (voters: Voter[]) => Promise<void>;
  onLoadSampleVoters: () => Promise<void>;
  onQuickPrintSlip: (voter: Voter) => void;
  onBatchPrintSlips: (selectedVoters: Voter[]) => void;
  openNewModalSignal?: number;
  readOnly?: boolean;
}

function emptyVoter(ownerId: string, nextSerial: number, defaultCenter: string): Voter {
  const now = new Date().toISOString();
  return {
    id: `voter-${Date.now()}`,
    ownerId,
    serialNo: nextSerial,
    voterNo: '',
    name: '',
    fatherOrHusband: '',
    motherName: '',
    gender: 'male',
    dob: '',
    age: 0,
    profession: '',
    ward: '01',
    area: '',
    holdingAddress: '',
    pollingCenter: defaultCenter,
    boothNo: '',
    phone: '',
    notes: '',
    printCount: 0,
    lastPrintedAt: '',
    createdAt: now,
    updatedAt: now,
  };
}

export function VotersPanel({
  voters,
  ownerId,
  defaultPollingCenter,
  lang,
  loading,
  onSaveVoter,
  onDeleteVoter,
  onImportVoters,
  onLoadSampleVoters,
  onQuickPrintSlip,
  onBatchPrintSlips,
  openNewModalSignal = 0,
  readOnly = false,
}: VotersPanelProps) {
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState('all');
  const [areaFilter, setAreaFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState<'all' | Gender>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'printed' | 'pending'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailVoter, setDetailVoter] = useState<Voter | null>(null);
  const [editingVoter, setEditingVoter] = useState<Voter | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastSignal, setLastSignal] = useState(openNewModalSignal);
  const csvInputRef = useRef<HTMLInputElement>(null);

  if (openNewModalSignal !== lastSignal) {
    setLastSignal(openNewModalSignal);
    const maxSerial = voters.reduce((m, v) => Math.max(m, v.serialNo || 0), 100);
    setEditingVoter(emptyVoter(ownerId, maxSerial + 1, defaultPollingCenter));
  }

  const wards = useMemo(
    () => Array.from(new Set(voters.map((v) => v.ward))).sort(),
    [voters],
  );

  const areas = useMemo(() => {
    const source = wardFilter === 'all' ? voters : voters.filter((v) => v.ward === wardFilter);
    return Array.from(new Set(source.map((v) => v.area))).sort();
  }, [voters, wardFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return voters.filter((v) => {
      if (wardFilter !== 'all' && v.ward !== wardFilter) return false;
      if (areaFilter !== 'all' && v.area !== areaFilter) return false;
      if (genderFilter !== 'all' && v.gender !== genderFilter) return false;
      if (statusFilter === 'printed' && v.printCount <= 0) return false;
      if (statusFilter === 'pending' && v.printCount > 0) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.voterNo.toLowerCase().includes(q) ||
        String(v.serialNo).includes(q) ||
        formatNum(v.serialNo, 'bn').includes(q) ||
        formatNum(v.voterNo, 'bn').includes(q) ||
        v.fatherOrHusband.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q)
      );
    });
  }, [voters, search, wardFilter, areaFilter, genderFilter, statusFilter]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((v) => selectedIds.includes(v.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((v) => v.id));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleOpenAdd = () => {
    const maxSerial = voters.reduce((m, v) => Math.max(m, v.serialNo || 0), 100);
    setEditingVoter(emptyVoter(ownerId, maxSerial + 1, defaultPollingCenter));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVoter) return;
    setSaving(true);
    try {
      await onSaveVoter(editingVoter);
      setEditingVoter(null);
      if (detailVoter?.id === editingVoter.id) {
        setDetailVoter(editingVoter);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const parsed = parseVotersFromCsv(
        String(reader.result || ''),
        ownerId,
        defaultPollingCenter,
      );
      if (parsed.length > 0) {
        await onImportVoters(parsed);
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const selectedVoters = voters.filter((v) => selectedIds.includes(v.id));

  return (
    <div className="space-y-4">
      {/* Toolbar: Search + Filters + CSV Actions */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={T[lang].searchPlaceholder}
              className="w-full h-10 pl-9 pr-8 text-sm bg-[#F9FAFB] border border-[#E4E7EC] rounded-lg focus:bg-white"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {!readOnly && (
            <>
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvImport}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                {T[lang].importCsv}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => exportVotersToCsv(filtered, `voters-${wardFilter}.csv`)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {T[lang].exportCsv}
          </button>

          {!readOnly && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold rounded-lg brand-btn cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              {T[lang].addVoter}
            </button>
          )}
        </div>

        {/* Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1F3F6]">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={wardFilter}
              onChange={(e) => {
                setWardFilter(e.target.value);
                setAreaFilter('all');
              }}
              className="h-9 px-3 text-xs font-medium bg-white border border-[#E4E7EC] rounded-lg"
            >
              <option value="all">{T[lang].allWards}</option>
              {wards.map((w) => (
                <option key={w} value={w}>
                  {T[lang].wardLabel} {formatNum(w, lang)}
                </option>
              ))}
            </select>

            <select
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium bg-white border border-[#E4E7EC] rounded-lg"
            >
              <option value="all">{T[lang].allAreas}</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>

            <div className="flex items-center bg-[#F1F3F6] p-0.5 rounded-lg">
              {(['all', 'male', 'female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenderFilter(g)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    genderFilter === g
                      ? 'bg-white text-[#111827] shadow-sm'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {g === 'all' ? T[lang].allGenders : getGenderLabel(g, lang)}
                </button>
              ))}
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'printed' | 'pending')
              }
              className="h-9 px-3 text-xs font-medium bg-white border border-[#E4E7EC] rounded-lg"
            >
              <option value="all">{T[lang].allStatus}</option>
              <option value="printed">{T[lang].printedOnly}</option>
              <option value="pending">{T[lang].pendingOnly}</option>
            </select>
          </div>

          <div className="text-xs text-[#6B7280] tabular-nums">
            {formatCount(filtered.length, lang)} / {formatCount(voters.length, lang)}{' '}
            {lang === 'bn' ? 'ভোটার' : 'voters'}
          </div>
        </div>
      </div>

      {/* Batch Selection Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white border brand-border rounded-xl">
          <div className="text-sm font-medium text-[#111827] tabular-nums">
            {formatCount(selectedIds.length, lang)} {T[lang].selectedCount}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#F3F4F6] rounded-lg cursor-pointer"
            >
              {T[lang].clearSelection}
            </button>
            <button
              type="button"
              onClick={() => onBatchPrintSlips(selectedVoters)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg brand-btn cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              {T[lang].batchPrintSelected}
            </button>
          </div>
        </div>
      )}

      {/* High-Density Voter Table */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-9 bg-[#F1F3F6] rounded animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h3 className="text-base font-semibold text-[#111827] mb-1">
              {T[lang].noVotersTitle}
            </h3>
            <p className="text-sm text-[#6B7280] max-w-md mx-auto mb-5">
              {T[lang].noVotersDesc}
            </p>
            {!readOnly && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenAdd}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg brand-btn cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {T[lang].addVoter}
                </button>
                {voters.length === 0 && (
                  <button
                    type="button"
                    onClick={onLoadSampleVoters}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" />
                    {T[lang].loadDemoData}
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E4E7EC] text-[12px] font-semibold text-[#4B5563]">
                  <th className="py-2.5 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded accent-[#0f5c4d] cursor-pointer"
                      aria-label="Select all filtered voters"
                    />
                  </th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">{T[lang].serialNo}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{T[lang].voterNo}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{T[lang].voterName}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{T[lang].fatherHusband}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{T[lang].ward} · {T[lang].area}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{T[lang].gender}</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">{T[lang].status}</th>
                  <th className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">{T[lang].actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F6] text-[13px]">
                {filtered.map((voter) => {
                  const isSelected = selectedIds.includes(voter.id);
                  return (
                    <tr
                      key={voter.id}
                      className={`h-11 hover:bg-[#F9FAFB] ${
                        isSelected ? 'bg-[#F0F7F5]' : ''
                      }`}
                    >
                      <td className="py-2 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOne(voter.id)}
                          className="w-4 h-4 rounded accent-[#0f5c4d] cursor-pointer"
                          aria-label={`Select ${voter.name}`}
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-[#111827] whitespace-nowrap">
                        {formatNum(voter.serialNo, lang)}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#374151] whitespace-nowrap">
                        {formatNum(voter.voterNo, lang)}
                      </td>
                      <td className="py-2 px-3 font-medium text-[#111827] whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDetailVoter(voter)}
                          className="hover:underline text-left cursor-pointer"
                        >
                          {voter.name}
                        </button>
                      </td>
                      <td className="py-2 px-3 text-[#4B5563] whitespace-nowrap">
                        {voter.fatherOrHusband || '—'}
                      </td>
                      <td className="py-2 px-3 text-[#4B5563] whitespace-nowrap">
                        {formatNum(voter.ward, lang)} · {voter.area}
                      </td>
                      <td className="py-2 px-3 text-[#4B5563] whitespace-nowrap">
                        {getGenderLabel(voter.gender, lang)}
                        {voter.age > 0 ? ` · ${formatNum(voter.age, lang)}` : ''}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums whitespace-nowrap">
                        {voter.printCount > 0 ? (
                          <span className="text-xs font-medium text-[#15803D]">
                            {T[lang].printed} ({formatNum(voter.printCount, lang)})
                          </span>
                        ) : (
                          <span className="text-xs text-[#6B7280]">{T[lang].pending}</span>
                        )}
                      </td>
                      <td className="py-2 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onQuickPrintSlip(voter)}
                            className="p-1.5 rounded-md text-[#374151] hover:bg-[#E5E7EB] cursor-pointer"
                            title={T[lang].print58mm}
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDetailVoter(voter)}
                            className="p-1.5 rounded-md text-[#374151] hover:bg-[#E5E7EB] cursor-pointer"
                            title={lang === 'bn' ? 'বিস্তারিত দেখুন' : 'View details'}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() => setEditingVoter(voter)}
                              className="p-1.5 rounded-md text-[#374151] hover:bg-[#E5E7EB] cursor-pointer"
                              title={T[lang].edit}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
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

      {/* Voter Detail Slide-Over Drawer */}
      {detailVoter && voters.some((v) => v.id === detailVoter.id) && (
        <div
          className="fixed inset-0 z-50 bg-black/35 flex justify-end"
          onClick={() => setDetailVoter(null)}
        >
          <div
            className="w-full max-w-md bg-white h-full border-l border-[#E4E7EC] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-[#111827] truncate">
                  {detailVoter.name}
                </h3>
                <p className="text-xs text-[#6B7280] font-mono tabular-nums mt-0.5">
                  {T[lang].serialNo} {formatNum(detailVoter.serialNo, lang)} · {T[lang].voterNo}{' '}
                  {formatNum(detailVoter.voterNo, lang)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailVoter(null)}
                className="p-1.5 rounded-lg hover:bg-[#F3F4F6] text-[#4B5563] cursor-pointer"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <dl className="divide-y divide-[#F1F3F6] text-sm">
                {[
                  [T[lang].fatherHusband, detailVoter.fatherOrHusband || '—'],
                  [T[lang].mother, detailVoter.motherName || '—'],
                  [
                    T[lang].gender,
                    `${getGenderLabel(detailVoter.gender, lang)}${
                      detailVoter.age > 0 ? ` · ${formatNum(detailVoter.age, lang)}` : ''
                    }`,
                  ],
                  [T[lang].dob, detailVoter.dob ? formatNum(detailVoter.dob, lang) : '—'],
                  [T[lang].profession, detailVoter.profession || '—'],
                  [
                    `${T[lang].ward} / ${T[lang].area}`,
                    `${T[lang].wardLabel} ${formatNum(detailVoter.ward, lang)} · ${detailVoter.area}`,
                  ],
                  [T[lang].address, detailVoter.holdingAddress || '—'],
                  [T[lang].pollingCenter, detailVoter.pollingCenter || defaultPollingCenter || '—'],
                  [T[lang].boothNo, detailVoter.boothNo ? formatNum(detailVoter.boothNo, lang) : '—'],
                  [T[lang].phone, detailVoter.phone ? formatNum(detailVoter.phone, lang) : '—'],
                  [
                    T[lang].status,
                    detailVoter.printCount > 0
                      ? `${T[lang].printed} (${formatNum(detailVoter.printCount, lang)})`
                      : T[lang].pending,
                  ],
                  [T[lang].notes, detailVoter.notes || '—'],
                ].map(([label, value]) => (
                  <div key={label} className="py-2.5 flex items-start justify-between gap-4">
                    <dt className="text-[#6B7280] shrink-0">{label}</dt>
                    <dd className="text-[#111827] font-medium text-right break-words">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="px-6 py-4 border-t border-[#E4E7EC] bg-[#F9FAFB] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {!readOnly && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVoter(detailVoter);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      {T[lang].edit}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteVoter(detailVoter.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {T[lang].delete}
                    </button>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => onQuickPrintSlip(detailVoter)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg brand-btn cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                {T[lang].print58mm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Voter Modal */}
      {editingVoter && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setEditingVoter(null)}
        >
          <form
            onSubmit={handleFormSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] bg-white border border-[#E4E7EC] rounded-xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#111827]">
                {voters.some((v) => v.id === editingVoter.id)
                  ? lang === 'bn'
                    ? 'ভোটার তথ্য সম্পাদনা'
                    : 'Edit Voter'
                  : lang === 'bn'
                  ? 'নতুন ভোটার যুক্ত করুন'
                  : 'Add New Voter'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingVoter(null)}
                className="p-1.5 rounded-lg hover:bg-[#F3F4F6] text-[#4B5563] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].serialNo} *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={editingVoter.serialNo}
                  onChange={(e) =>
                    setEditingVoter({
                      ...editingVoter,
                      serialNo: parseInt(e.target.value, 10) || 1,
                    })
                  }
                  className="w-full h-10 px-3 font-mono text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].voterNo} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.voterNoMax}
                  value={editingVoter.voterNo}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, voterNo: e.target.value })
                  }
                  className="w-full h-10 px-3 font-mono text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].voterName} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.voterNameMax}
                  value={editingVoter.name}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, name: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].fatherHusband}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.fatherOrHusbandMax}
                  value={editingVoter.fatherOrHusband}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, fatherOrHusband: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].mother}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.motherNameMax}
                  value={editingVoter.motherName}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, motherName: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].gender} *
                </label>
                <select
                  value={editingVoter.gender}
                  onChange={(e) =>
                    setEditingVoter({
                      ...editingVoter,
                      gender: e.target.value as Gender,
                    })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg bg-white"
                >
                  <option value="male">{getGenderLabel('male', lang)}</option>
                  <option value="female">{getGenderLabel('female', lang)}</option>
                  <option value="other">{getGenderLabel('other', lang)}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1">
                    {T[lang].dob}
                  </label>
                  <input
                    type="date"
                    value={editingVoter.dob}
                    onChange={(e) =>
                      setEditingVoter({ ...editingVoter, dob: e.target.value })
                    }
                    className="w-full h-10 px-2 text-xs border border-[#D1D5DB] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1">
                    {T[lang].age}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={130}
                    value={editingVoter.age || ''}
                    onChange={(e) =>
                      setEditingVoter({
                        ...editingVoter,
                        age: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="w-full h-10 px-3 font-mono text-sm border border-[#D1D5DB] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].ward} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.wardMax}
                  value={editingVoter.ward}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, ward: e.target.value })
                  }
                  placeholder="01"
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].area} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.areaMax}
                  value={editingVoter.area}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, area: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].address}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.holdingAddressMax}
                  value={editingVoter.holdingAddress}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, holdingAddress: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].pollingCenter}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.pollingCenterMax}
                  value={editingVoter.pollingCenter}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, pollingCenter: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].boothNo}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.boothNoMax}
                  value={editingVoter.boothNo}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, boothNo: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].profession}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.professionMax}
                  value={editingVoter.profession}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, profession: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].phone}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.phoneMax}
                  value={editingVoter.phone}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, phone: e.target.value })
                  }
                  className="w-full h-10 px-3 font-mono text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {T[lang].notes}
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.notesMax}
                  value={editingVoter.notes}
                  onChange={(e) =>
                    setEditingVoter({ ...editingVoter, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E4E7EC] bg-[#F9FAFB] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingVoter(null)}
                className="px-4 py-2 text-sm font-medium border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] rounded-lg cursor-pointer"
              >
                {T[lang].cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-sm font-semibold rounded-lg brand-btn cursor-pointer disabled:opacity-60"
              >
                {saving ? (lang === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : T[lang].save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
