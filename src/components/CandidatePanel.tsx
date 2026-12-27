import React, { useRef, useState } from 'react';
import { Plus, Trash2, Upload, Check, Search, X } from 'lucide-react';
import {
  CandidateProfile,
  ElectionType,
  FIELD_LIMITS,
  Language,
  SlipTemplate,
  Voter,
  WorkspaceBrand,
} from '../types';
import { CANDIDATE_FEMALE_PORTRAIT, CANDIDATE_MALE_PORTRAIT } from '../lib/defaults';
import { compressImageFile, getElectionTypeLabel, T } from '../lib/i18n';
import { resolveSlipDesign, SLIP_TEMPLATES } from '../lib/slipDesigns';
import { ELECTION_SYMBOLS, ElectionSymbolSvg } from '../lib/symbols';
import { VoterSlipCard } from './VoterSlipCard';

interface CandidatePanelProps {
  candidates: CandidateProfile[];
  activeCandidateId: string;
  brand: WorkspaceBrand;
  sampleVoter: Voter | null;
  lang: Language;
  saving: boolean;
  onSelectActive: (id: string) => void;
  onSaveCandidate: (candidate: CandidateProfile) => Promise<void>;
  onDeleteCandidate: (id: string) => Promise<void>;
}

export function CandidatePanel({
  candidates,
  activeCandidateId,
  brand,
  sampleVoter,
  lang,
  saving,
  onSelectActive,
  onSaveCandidate,
  onDeleteCandidate,
}: CandidatePanelProps) {
  const active =
    candidates.find((c) => c.id === activeCandidateId) || candidates[0];
  const [draft, setDraft] = useState<CandidateProfile>(active);
  const [uploadError, setUploadError] = useState('');
  const [symbolQuery, setSymbolQuery] = useState('');
  const photoRef = useRef<HTMLInputElement>(null);
  const symbolRef = useRef<HTMLInputElement>(null);

  const selectForEdit = (cand: CandidateProfile) => {
    setDraft(cand);
    onSelectActive(cand.id);
    setUploadError('');
  };

  const handleAddNew = () => {
    const now = new Date().toISOString();
    const newCand: CandidateProfile = {
      id: `cand-${Date.now()}`,
      ownerId: brand.ownerId,
      name: lang === 'bn' ? 'নতুন প্রার্থী' : 'New Candidate',
      designation: lang === 'bn' ? 'ইউপি সদস্য (মেম্বার) পদপ্রার্থী' : 'UP Member Candidate',
      electionType: 'member',
      areaTitle: lang === 'bn' ? '৭নং শ্যামপুর ইউনিয়ন পরিষদ' : '7 No. Shyampur Union',
      wardNo: '01',
      symbolKey: 'lantern',
      symbolName: lang === 'bn' ? 'হ্যারিকেন' : 'Lantern',
      customSymbolUrl: '',
      photoUrl: CANDIDATE_MALE_PORTRAIT,
      electionDate: '',
      pollingCenterDefault: '',
      slogan: lang === 'bn' ? 'সততা ও নিষ্ঠার সাথে জনসেবায় আপনার ভোট ও দোয়া প্রার্থী' : 'Vote for honest local service',
      slipTemplate: 'classic',
      showPhotoOnSlip: true,
      showSymbolOnSlip: true,
      showParentsOnSlip: true,
      showDobOnSlip: true,
      showAddressOnSlip: true,
      showSloganOnSlip: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    setDraft(newCand);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageFile(file, 200, 0.74);
      if (dataUrl.length > FIELD_LIMITS.imageDataMax) {
        setUploadError(lang === 'bn' ? 'ছবিটি অনেক বড়।' : 'Image is too large.');
        return;
      }
      setDraft((d) => ({ ...d, photoUrl: dataUrl }));
    } catch {
      setUploadError(lang === 'bn' ? 'ছবি লোড করা যায়নি।' : 'Failed to load image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSymbolUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageFile(file, 160, 0.74);
      if (dataUrl.length > FIELD_LIMITS.imageDataMax) {
        setUploadError(lang === 'bn' ? 'প্রতীক ছবিটি অনেক বড়।' : 'Symbol image is too large.');
        return;
      }
      setDraft((d) => ({ ...d, customSymbolUrl: dataUrl }));
    } catch {
      setUploadError(lang === 'bn' ? 'প্রতীক লোড করা যায়নি।' : 'Failed to load symbol image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveCandidate({ ...draft, isActive: true });
  };

  const previewVoter: Voter =
    sampleVoter || {
      id: 'preview-v',
      ownerId: brand.ownerId,
      serialNo: 104,
      voterNo: '420188101248',
      name: lang === 'bn' ? 'নাসরিন সুলতানা' : 'Nasrin Sultana',
      fatherOrHusband: lang === 'bn' ? 'মো. তানভীর আহমেদ' : 'Md. Tanvir Ahmed',
      motherName: lang === 'bn' ? 'মনোয়ারা বেগম' : 'Monowara Begum',
      gender: 'female',
      dob: '1993-11-18',
      age: 33,
      profession: lang === 'bn' ? 'শিক্ষিকা' : 'Teacher',
      ward: '01',
      area: lang === 'bn' ? 'মধ্যপাড়া' : 'Moddhopara',
      holdingAddress: lang === 'bn' ? 'বাড়ি ০৫, স্কুল রোড' : 'House 05, School Rd',
      pollingCenter: draft.pollingCenterDefault || 'শ্যামপুর সরকারি প্রাথমিক বিদ্যালয়',
      boothNo: lang === 'bn' ? 'কক্ষ - ০২' : 'Room 02',
      phone: '',
      notes: '',
      printCount: 0,
      lastPrintedAt: '',
      createdAt: '',
      updatedAt: '',
    };

  return (
    <div className="space-y-6">
      {/* Candidate Switcher Strip */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="text-sm font-semibold text-[#111827]">
            {lang === 'bn' ? 'সংরক্ষিত প্রার্থী তালিকা' : 'Saved Candidate Profiles'}
          </h2>
          <button
            type="button"
            onClick={handleAddNew}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg brand-btn cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'নতুন প্রার্থী' : 'New Candidate'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {candidates.map((cand) => {
            const isSelected = cand.id === draft.id;
            return (
              <button
                key={cand.id}
                type="button"
                onClick={() => selectForEdit(cand)}
                className={`flex items-center gap-3 p-3 rounded-lg border text-left cursor-pointer ${
                  isSelected
                    ? 'brand-border brand-soft-bg'
                    : 'border-[#E4E7EC] bg-white hover:bg-[#F9FAFB]'
                }`}
              >
                <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F3F4F6] border border-[#E4E7EC] shrink-0">
                  {cand.photoUrl ? (
                    <img
                      src={cand.photoUrl}
                      alt={cand.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#111827] truncate">
                    {cand.name}
                  </div>
                  <div className="text-xs text-[#6B7280] truncate">
                    {cand.designation} · {cand.symbolName}
                  </div>
                </div>
                {cand.id === activeCandidateId && (
                  <Check className="w-4 h-4 brand-text shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editor + Slip Preview */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start"
      >
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-6">
          {/* Basic Details */}
          <div>
            <h3 className="text-base font-semibold text-[#111827] pb-3 mb-4 border-b border-[#E4E7EC]">
              {lang === 'bn' ? 'প্রার্থীর পরিচিতি ও নির্বাচনের তথ্য' : 'Candidate Identity & Election Details'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'প্রার্থীর পূর্ণ নাম' : 'Candidate Full Name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.candidateNameMax}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'পদের ধরন' : 'Election Position Type'}
                </label>
                <select
                  value={draft.electionType}
                  onChange={(e) => {
                    const t = e.target.value as ElectionType;
                    setDraft({
                      ...draft,
                      electionType: t,
                      designation: getElectionTypeLabel(t, lang),
                    });
                  }}
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg bg-white"
                >
                  <option value="chairman">{getElectionTypeLabel('chairman', lang)}</option>
                  <option value="member">{getElectionTypeLabel('member', lang)}</option>
                  <option value="reserved_member">{getElectionTypeLabel('reserved_member', lang)}</option>
                  <option value="councilor">{getElectionTypeLabel('councilor', lang)}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'স্লিপে প্রদর্শিত পদবি' : 'Display Designation on Slip'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.designationMax}
                  value={draft.designation}
                  onChange={(e) => setDraft({ ...draft, designation: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'ইউনিয়ন / পৌরসভা / সিটি কর্পোরেশন' : 'Union / Municipality / City'}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.areaTitleMax}
                  value={draft.areaTitle}
                  onChange={(e) => setDraft({ ...draft, areaTitle: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'ওয়ার্ড নম্বর' : 'Ward Number(s)'}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.wardNoMax}
                  value={draft.wardNo}
                  onChange={(e) => setDraft({ ...draft, wardNo: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'নির্বাচনের তারিখ' : 'Election Date'}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.electionDateMax}
                  value={draft.electionDate}
                  onChange={(e) => setDraft({ ...draft, electionDate: e.target.value })}
                  placeholder={lang === 'bn' ? '২০ ডিসেম্বর ২০২৬' : '20 Dec 2026'}
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'ডিফল্ট ভোটকেন্দ্রের নাম' : 'Default Polling Center'}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.pollingCenterDefaultMax}
                  value={draft.pollingCenterDefault}
                  onChange={(e) => setDraft({ ...draft, pollingCenterDefault: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'প্রচারণার স্লোগান / আবেদন' : 'Campaign Slogan / Appeal'}
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.sloganMax}
                  value={draft.slogan}
                  onChange={(e) => setDraft({ ...draft, slogan: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Photo Picker */}
          <div className="pt-5 border-t border-[#E4E7EC]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span className="text-sm font-semibold text-[#111827]">
                {lang === 'bn' ? 'প্রার্থীর ছবি' : 'Candidate Portrait'}
              </span>
              <div className="flex items-center gap-2">
                <input
                  ref={photoRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'ছবি আপলোড করুন' : 'Upload Photo'}
                </button>
              </div>
            </div>

            {uploadError && <p className="text-xs text-[#B91C1C] mb-2">{uploadError}</p>}

            <div className="flex flex-wrap items-center gap-3">
              {[
                { label: lang === 'bn' ? 'পুরুষ পোর্ট্রেট' : 'Male Preset', url: CANDIDATE_MALE_PORTRAIT },
                { label: lang === 'bn' ? 'মহিলা পোর্ট্রেট' : 'Female Preset', url: CANDIDATE_FEMALE_PORTRAIT },
              ].map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setDraft({ ...draft, photoUrl: preset.url })}
                  className={`flex items-center gap-2.5 p-2 pr-3 rounded-lg border cursor-pointer ${
                    draft.photoUrl === preset.url
                      ? 'brand-border brand-soft-bg'
                      : 'border-[#E4E7EC] bg-white hover:bg-[#F9FAFB]'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-md object-cover object-top"
                  />
                  <span className="text-xs font-medium text-[#374151]">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Election Symbol (Marka) Picker */}
          <div className="pt-5 border-t border-[#E4E7EC]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-[#111827]">
                  {lang === 'bn' ? 'নির্বাচনী প্রতীক (মার্কা)' : 'Election Symbol'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={symbolRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleSymbolUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => symbolRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'নিজস্ব প্রতীক আপলোড' : 'Upload Symbol'}
                </button>
                {draft.customSymbolUrl && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, customSymbolUrl: '' })}
                    className="text-xs text-[#B91C1C] px-2 py-1 hover:bg-[#FEF2F2] rounded cursor-pointer"
                  >
                    {lang === 'bn' ? 'বাদ দিন' : 'Clear'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
              <div className="flex-1 min-w-[200px] max-w-xs">
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  {lang === 'bn' ? 'প্রতীকের নাম' : 'Symbol Name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.symbolNameMax}
                  value={draft.symbolName}
                  onChange={(e) => setDraft({ ...draft, symbolName: e.target.value })}
                  className="w-full h-9 px-3 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={symbolQuery}
                  onChange={(e) => setSymbolQuery(e.target.value)}
                  placeholder={lang === 'bn' ? 'প্রতীক খুঁজুন...' : 'Search symbols...'}
                  className="w-full h-9 pl-8 pr-7 text-xs border border-[#D1D5DB] rounded-lg bg-[#F9FAFB] focus:bg-white"
                />
                {symbolQuery && (
                  <button
                    type="button"
                    onClick={() => setSymbolQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                    aria-label="Clear symbol search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-[340px] overflow-y-auto pr-1">
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-2">
                {ELECTION_SYMBOLS.filter((sym) => {
                  const q = symbolQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    sym.nameBn.toLowerCase().includes(q) ||
                    sym.nameEn.toLowerCase().includes(q) ||
                    sym.key.toLowerCase().includes(q)
                  );
                }).map((sym) => {
                  const selected = !draft.customSymbolUrl && draft.symbolKey === sym.key;
                  return (
                    <button
                      key={sym.key}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          symbolKey: sym.key,
                          symbolName: lang === 'bn' ? sym.nameBn : sym.nameEn,
                          customSymbolUrl: '',
                        })
                      }
                      className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border cursor-pointer ${
                        selected
                          ? 'brand-border brand-soft-bg text-[#111827]'
                          : 'border-[#E4E7EC] bg-white hover:bg-[#F9FAFB] text-[#374151]'
                      }`}
                    >
                      <ElectionSymbolSvg symbolKey={sym.key} className="w-7 h-7" />
                      <span className="text-[11px] font-medium truncate w-full text-center">
                        {lang === 'bn' ? sym.nameBn : sym.nameEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Slip Design & Visibility Toggles */}
          <div className="pt-5 border-t border-[#E4E7EC]">
            <h3 className="text-sm font-semibold text-[#111827] mb-3">
              {lang === 'bn' ? 'স্লিপ ডিজাইন টেমপ্লেট' : 'Slip Design Template'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              {SLIP_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      slipTemplate: tpl.id as SlipTemplate,
                      slipDesign: resolveSlipDesign(tpl.id, {
                        ...tpl.defaults,
                        customTitle: draft.slipDesign?.customTitle || '',
                        customFooterNote: draft.slipDesign?.customFooterNote || '',
                      }),
                    })
                  }
                  className={`py-2 px-2.5 text-xs font-semibold rounded-lg border cursor-pointer truncate ${
                    draft.slipTemplate === tpl.id
                      ? 'brand-btn border-transparent'
                      : 'bg-white border-[#D1D5DB] text-[#374151] hover:bg-[#F9FAFB]'
                  }`}
                >
                  {lang === 'bn' ? tpl.nameBn : tpl.nameEn}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-[#374151]">
              {(
                [
                  ['showPhotoOnSlip', lang === 'bn' ? 'প্রার্থীর ছবি দেখান' : 'Show Photo'],
                  ['showSymbolOnSlip', lang === 'bn' ? 'মার্কা দেখান' : 'Show Symbol'],
                  ['showParentsOnSlip', lang === 'bn' ? 'পিতা/মাতা দেখান' : 'Show Parents'],
                  ['showDobOnSlip', lang === 'bn' ? 'জন্ম তারিখ দেখান' : 'Show DOB'],
                  ['showAddressOnSlip', lang === 'bn' ? 'ঠিকানা দেখান' : 'Show Address'],
                  ['showSloganOnSlip', lang === 'bn' ? 'স্লোগান দেখান' : 'Show Slogan'],
                ] as Array<[keyof CandidateProfile, string]>
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft[key])}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#0f5c4d]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[#E4E7EC]">
            <div>
              {candidates.length > 1 && candidates.some((c) => c.id === draft.id) && (
                <button
                  type="button"
                  onClick={() => onDeleteCandidate(draft.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {T[lang].delete}
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold rounded-lg brand-btn cursor-pointer disabled:opacity-60"
            >
              {saving ? (lang === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : T[lang].save}
            </button>
          </div>
        </div>

        {/* Sticky Preview Column */}
        <aside className="xl:sticky xl:top-6 bg-white border border-[#E4E7EC] rounded-xl p-5">
          <div className="text-xs font-semibold text-[#4B5563] mb-3">
            {lang === 'bn' ? 'ভোটার স্লিপ প্রিভিউ (58mm)' : 'Live 58mm Slip Preview'}
          </div>
          <div className="flex justify-center bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg p-4">
            <VoterSlipCard
              voter={previewVoter}
              candidate={draft}
              brand={brand}
              lang={lang}
              variant="thermal58"
              monochrome={false}
            />
          </div>
        </aside>
      </form>
    </div>
  );
}
