import React, { useRef, useState } from 'react';
import { Check, Copy, Globe, RotateCcw, Upload, Trash2 } from 'lucide-react';
import { CandidateProfile, FIELD_LIMITS, Language, Voter, WorkspaceBrand } from '../types';
import { THEME_PRESETS } from '../lib/defaults';
import { compressImageFile, T } from '../lib/i18n';
import { BRAND_LOGO_ICONS, BrandLogoMark } from '../lib/symbols';
import { VoterSlipCard } from './VoterSlipCard';

interface WhiteLabelPanelProps {
  brand: WorkspaceBrand;
  activeCandidate: CandidateProfile;
  sampleVoter: Voter | null;
  lang: Language;
  saving: boolean;
  onChangeLive: (next: WorkspaceBrand) => void;
  onSave: (next: WorkspaceBrand) => Promise<void>;
  onReset: () => void;
}

export function WhiteLabelPanel({
  brand,
  activeCandidate,
  sampleVoter,
  lang,
  saving,
  onChangeLive,
  onSave,
  onReset,
}: WhiteLabelPanelProps) {
  const [draft, setDraft] = useState<WorkspaceBrand>(brand);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [dirty, setDirty] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const patch = (partial: Partial<WorkspaceBrand>) => {
    const next = { ...draft, ...partial };
    setDraft(next);
    setDirty(true);
    onChangeLive(next);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageFile(file, 160, 0.78);
      if (dataUrl.length > FIELD_LIMITS.imageDataMax) {
        setUploadError(
          lang === 'bn'
            ? 'ছবিটি অনেক বড়। অনুগ্রহ করে ছোট লোগো ব্যবহার করুন।'
            : 'Logo image is too large. Please upload a smaller image.',
        );
        return;
      }
      patch({ logoType: 'custom', logoUrl: dataUrl });
    } catch {
      setUploadError(
        lang === 'bn' ? 'ছবি লোড করা যায়নি।' : 'Could not process the selected image.',
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(draft);
    setDirty(false);
  };

  const cleanDomain = (draft.customDomain || 'app.yourbrand.com')
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .trim();
  const isSubdomain = cleanDomain.split('.').length > 2;
  const dnsRecordType = isSubdomain ? 'CNAME' : 'A';
  const dnsHost = isSubdomain ? cleanDomain.split('.')[0] : '@';
  const dnsTarget = isSubdomain ? 'cname.voterslip-cloud.app' : '34.117.186.192';

  const previewVoter: Voter =
    sampleVoter || {
      id: 'preview-v1',
      ownerId: brand.ownerId,
      serialNo: 101,
      voterNo: '420188101245',
      name: lang === 'bn' ? 'মো. কামরুল হাসান' : 'Md. Kamrul Hasan',
      fatherOrHusband: lang === 'bn' ? 'মো. আব্দুল করিম' : 'Md. Abdul Karim',
      motherName: lang === 'bn' ? 'রাহেলা বেগম' : 'Rahela Begum',
      gender: 'male',
      dob: '1984-03-14',
      age: 42,
      profession: lang === 'bn' ? 'ব্যবসা' : 'Business',
      ward: '01',
      area: lang === 'bn' ? 'পূর্বপাড়া' : 'Purbapara',
      holdingAddress: lang === 'bn' ? 'বাড়ি ১২, পূর্বপাড়া সড়ক' : 'House 12, Purbapara Rd',
      pollingCenter: activeCandidate.pollingCenterDefault,
      boothNo: lang === 'bn' ? 'কক্ষ - ০১' : 'Room 01',
      phone: '',
      notes: '',
      printCount: 0,
      lastPrintedAt: '',
      createdAt: '',
      updatedAt: '',
    };

  return (
    <form onSubmit={handleSaveSubmit} className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6 items-start">
      {/* Left: Branding Controls */}
      <div className="space-y-6">
        {/* Section 1: Identity & Logo */}
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E4E7EC]">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">
                {lang === 'bn' ? 'ব্র্যান্ড পরিচিতি ও লোগো' : 'Brand Identity & Logo'}
              </h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {lang === 'bn'
                  ? 'সফটওয়্যারটিকে নিজের নাম, ট্যাগলাইন ও লোগো দিয়ে কাস্টমাইজ করুন।'
                  : 'Rebrand the entire workspace, browser title, and printed slips with your own identity.'}
              </p>
            </div>
            {dirty && (
              <span className="text-xs font-medium brand-accent-text">
                {lang === 'bn' ? 'সংরক্ষণ বাকি' : 'Unsaved changes'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'অ্যাপ / প্ল্যাটফর্মের নাম' : 'Application / Brand Name'}
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.appNameMax}
                value={draft.appName}
                onChange={(e) => patch({ appName: e.target.value })}
                placeholder={lang === 'bn' ? 'যেমন: আমার ভোটার পোর্টাল' : 'e.g. CivicSlip Pro'}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D1D5DB] rounded-lg focus:border-[#111827]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'ডিফল্ট ভাষা' : 'Default Language'}
              </label>
              <select
                value={draft.defaultLanguage}
                onChange={(e) => patch({ defaultLanguage: e.target.value === 'en' ? 'en' : 'bn' })}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D1D5DB] rounded-lg"
              >
                <option value="bn">বাংলা (Bengali)</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'ট্যাগলাইন / সংক্ষিপ্ত বিবরণ' : 'Tagline / Subtitle'}
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.taglineMax}
                value={draft.tagline}
                onChange={(e) => patch({ tagline: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D1D5DB] rounded-lg"
              />
            </div>
          </div>

          {/* Logo Picker */}
          <div className="mt-5 pt-5 border-t border-[#F1F3F6]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span className="text-xs font-medium text-[#374151]">
                {lang === 'bn' ? 'ব্র্যান্ড লোগো' : 'Brand Logo'}
              </span>
              <div className="flex items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'কাস্টম লোগো আপলোড' : 'Upload Logo'}
                </button>
                {draft.logoType === 'custom' && draft.logoUrl && (
                  <button
                    type="button"
                    onClick={() => patch({ logoType: 'icon', logoUrl: '' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {lang === 'bn' ? 'সরান' : 'Remove'}
                  </button>
                )}
              </div>
            </div>

            {uploadError && (
              <p className="text-xs text-[#B91C1C] mb-2">{uploadError}</p>
            )}

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {BRAND_LOGO_ICONS.map((icon) => {
                const selected = draft.logoType === 'icon' && draft.logoIcon === icon.key;
                return (
                  <button
                    key={icon.key}
                    type="button"
                    onClick={() => patch({ logoType: 'icon', logoIcon: icon.key })}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-lg border text-center cursor-pointer ${
                      selected
                        ? 'brand-border brand-soft-bg'
                        : 'border-[#E4E7EC] bg-white hover:bg-[#F9FAFB]'
                    }`}
                  >
                    <BrandLogoMark
                      logoType="icon"
                      logoIcon={icon.key}
                      logoUrl=""
                      appName={draft.appName}
                      size={32}
                    />
                    <span className="text-[11px] font-medium text-[#374151] truncate w-full">
                      {lang === 'bn' ? icon.labelBn : icon.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Color Scheme Engine */}
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6">
          <div className="pb-4 mb-5 border-b border-[#E4E7EC]">
            <h2 className="text-base font-semibold text-[#111827]">
              {lang === 'bn' ? 'কালার স্কিম ও থিম' : 'Color Scheme & Theme'}
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {lang === 'bn'
                ? 'প্রিসেট নির্বাচন করুন অথবা নিজের পছন্দের হেক্স কালার কোড ব্যবহার করুন।'
                : 'Select a curated palette or enter custom primary and accent hex colors.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
            {THEME_PRESETS.map((preset) => {
              const active =
                draft.primaryColor.toLowerCase() === preset.primaryColor.toLowerCase() &&
                draft.accentColor.toLowerCase() === preset.accentColor.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    patch({
                      themePreset: preset.id,
                      primaryColor: preset.primaryColor,
                      accentColor: preset.accentColor,
                    })
                  }
                  className={`flex items-start gap-3 p-3 rounded-lg border text-left cursor-pointer ${
                    active
                      ? 'brand-border bg-[#F9FAFB]'
                      : 'border-[#E4E7EC] bg-white hover:bg-[#F9FAFB]'
                  }`}
                >
                  <div className="flex items-center shrink-0 mt-0.5">
                    <span
                      style={{ backgroundColor: preset.primaryColor }}
                      className="w-6 h-6 rounded-l-md block"
                    />
                    <span
                      style={{ backgroundColor: preset.accentColor }}
                      className="w-3.5 h-6 rounded-r-md block"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#111827] truncate">
                      {lang === 'bn' ? preset.nameBn : preset.nameEn}
                    </div>
                    <div className="text-[11px] text-[#6B7280] truncate mt-0.5">
                      {lang === 'bn' ? preset.descriptionBn : preset.descriptionEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#F1F3F6]">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'মূল ব্র্যান্ড কালার (Primary)' : 'Primary Brand Color'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={draft.primaryColor}
                  onChange={(e) => patch({ primaryColor: e.target.value, themePreset: 'custom' })}
                  className="w-10 h-10 p-1 bg-white border border-[#D1D5DB] rounded-lg cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={draft.primaryColor}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft((d) => ({ ...d, primaryColor: val, themePreset: 'custom' }));
                    if (FIELD_LIMITS.hexPattern.test(val)) {
                      onChangeLive({ ...draft, primaryColor: val, themePreset: 'custom' });
                      setDirty(true);
                    }
                  }}
                  className="flex-1 h-10 px-3 font-mono text-sm bg-white border border-[#D1D5DB] rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'সহায়ক অ্যাকসেন্ট কালার (Accent)' : 'Secondary Accent Color'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={draft.accentColor}
                  onChange={(e) => patch({ accentColor: e.target.value, themePreset: 'custom' })}
                  className="w-10 h-10 p-1 bg-white border border-[#D1D5DB] rounded-lg cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={draft.accentColor}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft((d) => ({ ...d, accentColor: val, themePreset: 'custom' }));
                    if (FIELD_LIMITS.hexPattern.test(val)) {
                      onChangeLive({ ...draft, accentColor: val, themePreset: 'custom' });
                      setDirty(true);
                    }
                  }}
                  className="flex-1 h-10 px-3 font-mono text-sm bg-white border border-[#D1D5DB] rounded-lg"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Custom Domain & Reseller Footer */}
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6">
          <div className="pb-4 mb-5 border-b border-[#E4E7EC]">
            <h2 className="text-base font-semibold text-[#111827]">
              {lang === 'bn' ? 'কাস্টম ডোমেইন ও ফুটার সেটিংস' : 'Custom Domain & Footer Settings'}
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {lang === 'bn'
                ? 'আপনার নিজস্ব ডোমেইনে অ্যাপটি যুক্ত করতে নিচের DNS রেকর্ড ব্যবহার করুন।'
                : 'Map your own domain name and control white-label support contact details.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'কাস্টম ডোমেইন নাম' : 'Custom Domain Name'}
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.customDomainMax}
                  value={draft.customDomain}
                  onChange={(e) => patch({ customDomain: e.target.value })}
                  placeholder="app.yourcampaign.com"
                  className="w-full h-10 pl-9 pr-3 font-mono text-sm bg-white border border-[#D1D5DB] rounded-lg"
                />
              </div>
            </div>

            {/* Clean DNS Mapping Table */}
            <div className="md:col-span-2 bg-[#F8FAFC] border border-[#E4E7EC] rounded-lg overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#E4E7EC] text-[11px] font-semibold text-[#4B5563]">
                {lang === 'bn' ? 'DNS সেটআপ রেকর্ড (কপি করুন)' : 'DNS Configuration Record'}
              </div>
              <div className="grid grid-cols-[64px_100px_1fr_auto] items-center gap-3 px-3.5 py-2.5 text-xs">
                <span className="font-mono font-semibold text-[#111827]">{dnsRecordType}</span>
                <span className="font-mono text-[#374151] truncate">{dnsHost}</span>
                <span className="font-mono text-[#111827] truncate">{dnsTarget}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('dns', dnsTarget)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] rounded cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'dns' ? (
                    <>
                      <Check className="w-3 h-3 text-[#16A34A]" />
                      {lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      {lang === 'bn' ? 'কপি' : 'Copy'}
                    </>
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'সাপোর্ট ফোন নম্বর' : 'Support Phone'}
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.supportPhoneMax}
                value={draft.supportPhone}
                onChange={(e) => patch({ supportPhone: e.target.value })}
                className="w-full h-10 px-3 font-mono text-sm bg-white border border-[#D1D5DB] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'সাপোর্ট ইমেইল' : 'Support Email'}
              </label>
              <input
                type="email"
                maxLength={FIELD_LIMITS.supportEmailMax}
                value={draft.supportEmail}
                onChange={(e) => patch({ supportEmail: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D1D5DB] rounded-lg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {lang === 'bn' ? 'কাস্টম ফুটার টেক্সট' : 'Custom Footer Copyright'}
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.footerTextMax}
                value={draft.footerText}
                onChange={(e) => patch({ footerText: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D1D5DB] rounded-lg"
              />
            </div>

            <label className="md:col-span-2 flex items-center gap-2.5 text-sm text-[#374151] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={draft.hidePoweredBy}
                onChange={(e) => patch({ hidePoweredBy: e.target.checked })}
                className="w-4 h-4 rounded accent-[#0f5c4d]"
              />
              <span>
                {lang === 'bn'
                  ? 'প্রিন্টেড ভোটার স্লিপ থেকে ব্র্যান্ড ফুটার লুকিয়ে রাখুন'
                  : 'Hide platform footer line on printed voter slips'}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 mt-6 pt-5 border-t border-[#E4E7EC]">
            <button
              type="button"
              onClick={() => {
                onReset();
                setDirty(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-[#D1D5DB] text-[#374151] hover:bg-[#F9FAFB] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              {T[lang].reset}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold rounded-lg brand-btn cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {saving ? (lang === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : T[lang].save}
            </button>
          </div>
        </section>
      </div>

      {/* Right: Live White-Label Preview */}
      <aside className="space-y-4 xl:sticky xl:top-6">
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-5">
          <div className="text-xs font-semibold text-[#4B5563] mb-3">
            {lang === 'bn' ? 'লাইভ ব্র্যান্ড প্রিভিউ' : 'Live Brand Preview'}
          </div>

          {/* Browser Domain Mockup */}
          <div className="border border-[#E4E7EC] rounded-lg overflow-hidden mb-4">
            <div className="bg-[#F3F4F6] px-3 py-2 flex items-center gap-2 border-b border-[#E4E7EC]">
              <Globe className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
              <span className="font-mono text-[11px] text-[#374151] truncate">
                https://{cleanDomain}
              </span>
            </div>
            <div className="p-3.5 flex items-center gap-3 bg-white">
              <BrandLogoMark
                logoType={draft.logoType}
                logoIcon={draft.logoIcon}
                logoUrl={draft.logoUrl}
                appName={draft.appName}
                size={38}
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#111827] truncate">
                  {draft.appName || 'VoterSlip Studio'}
                </div>
                <div className="text-[11px] text-[#6B7280] truncate">
                  {draft.tagline}
                </div>
              </div>
            </div>
            <div
              style={{ backgroundColor: draft.primaryColor }}
              className="h-1.5 w-full"
            />
          </div>

          {/* Branded Slip Preview */}
          <div className="text-[11px] font-medium text-[#6B7280] mb-2">
            {lang === 'bn' ? 'ভোটার স্লিপ হেডার ও ফুটার প্রিভিউ' : 'Branded Slip Output Preview'}
          </div>
          <div className="flex justify-center bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg p-3">
            <VoterSlipCard
              voter={previewVoter}
              candidate={{ ...activeCandidate, slipTemplate: 'modern' }}
              brand={draft}
              lang={lang}
              variant="a4card"
              monochrome={false}
            />
          </div>
        </div>
      </aside>
    </form>
  );
}
