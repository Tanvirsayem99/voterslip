import React, { useState } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import {
  CandidateProfile,
  FIELD_LIMITS,
  Language,
  SlipBorderStyle,
  SlipDesignConfig,
  SlipHeaderAlign,
  SlipPhotoShape,
  SlipRadius,
  SlipSizeScale,
  SlipTemplate,
} from '../types';
import {
  resolveSlipDesign,
  SLIP_BG_PRESETS,
  SLIP_HEADER_PRESETS,
  SLIP_TEMPLATES,
} from '../lib/slipDesigns';

interface SlipCustomizerProps {
  candidate: CandidateProfile;
  brandPrimary: string;
  lang: Language;
  onChange: (partial: Partial<CandidateProfile>) => void;
  onSave?: () => void;
}

type CustomTab = 'templates' | 'style' | 'content';

function MiniTemplateDiagram({
  id,
  active,
  primary,
}: {
  id: SlipTemplate;
  active: boolean;
  primary: string;
}) {
  const accent = active ? primary : '#64748b';
  const soft = active ? `${primary}22` : '#e2e8f0';

  if (id === 'modern') {
    return (
      <div className="w-full h-14 bg-white border border-[#CBD5E1] rounded overflow-hidden flex flex-col">
        <div style={{ backgroundColor: accent }} className="h-4.5 px-1.5 flex items-center justify-between">
          <span className="w-2.5 h-2.5 rounded-sm bg-white/80" />
          <span className="w-8 h-1 rounded bg-white/80" />
          <span className="w-2.5 h-2.5 rounded-sm bg-white/80" />
        </div>
        <div className="flex-1 p-1.5 space-y-1">
          <div style={{ backgroundColor: soft }} className="h-2.5 rounded-sm" />
          <div className="h-1 w-3/4 bg-[#CBD5E1] rounded" />
          <div className="h-1 w-1/2 bg-[#E2E8F0] rounded" />
        </div>
      </div>
    );
  }

  if (id === 'ticket') {
    return (
      <div className="w-full h-14 bg-white border border-dashed border-[#94A3B8] rounded overflow-hidden flex flex-col">
        <div style={{ backgroundColor: accent }} className="h-5 px-1.5 flex items-center justify-between">
          <span className="w-7 h-1.5 rounded bg-white/85" />
          <span className="w-3 h-2 rounded-sm bg-white/80" />
        </div>
        <div className="border-t border-dashed border-[#94A3B8] my-0.5" />
        <div className="flex-1 px-1.5 py-0.5 space-y-1">
          <div className="h-1 w-4/5 bg-[#CBD5E1] rounded" />
          <div className="h-1 w-3/5 bg-[#E2E8F0] rounded" />
          <div className="h-1.5 w-full bg-[#111827]/15 rounded-sm" />
        </div>
      </div>
    );
  }

  if (id === 'heritage') {
    return (
      <div className="w-full h-14 bg-[#FFFDF5] border-[3px] border-double p-1 flex flex-col justify-between" style={{ borderColor: accent }}>
        <div className="h-1.5 border-y" style={{ borderColor: accent }} />
        <div className="flex items-center justify-center gap-1">
          <span className="w-2.5 h-2.5 border border-[#94A3B8]" />
          <span className="w-2.5 h-2.5 border border-[#94A3B8]" />
        </div>
        <div className="space-y-0.5">
          <div className="h-1 w-full bg-[#CBD5E1]" />
          <div className="h-1 w-2/3 mx-auto bg-[#E2E8F0]" />
        </div>
      </div>
    );
  }

  if (id === 'spotlight') {
    return (
      <div className="w-full h-14 bg-white border border-[#CBD5E1] rounded-md p-1.5 flex flex-col items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full border border-[#94A3B8]" style={{ backgroundColor: soft }} />
          <span className="w-3.5 h-3.5 rounded-sm border border-[#94A3B8]" />
        </div>
        <div className="h-1 w-10 rounded" style={{ backgroundColor: accent }} />
        <div className="w-full space-y-0.5">
          <div className="h-1 w-full bg-[#CBD5E1] rounded" />
          <div className="h-1 w-3/4 mx-auto bg-[#E2E8F0] rounded" />
        </div>
      </div>
    );
  }

  if (id === 'minimal') {
    return (
      <div className="w-full h-14 bg-white border border-[#64748B] p-1 flex flex-col gap-0.5">
        <div className="h-2.5 border-b border-[#111827] flex items-center justify-between px-0.5">
          <span className="w-8 h-1 bg-[#111827]/70" />
          <span className="w-2 h-2 border border-[#64748B]" />
        </div>
        <div className="grid grid-cols-2 border border-[#94A3B8] flex-1">
          <div className="border-r border-b border-[#94A3B8]" />
          <div className="border-b border-[#94A3B8]" />
          <div className="border-r border-b border-[#94A3B8]" />
          <div className="border-b border-[#94A3B8]" />
          <div className="border-r border-[#94A3B8]" />
          <div />
        </div>
      </div>
    );
  }

  if (id === 'ribbon') {
    return (
      <div className="w-full h-14 bg-[#F4FAF7] border-2 rounded-md overflow-hidden flex flex-col" style={{ borderColor: accent }}>
        <div className="h-2.5 bg-[#B45309] px-1.5 flex items-center justify-between">
          <span className="w-6 h-1 bg-white/85 rounded" />
          <span className="w-4 h-1 bg-white/75 rounded" />
        </div>
        <div className="flex-1 p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1]" />
            <span className="w-7 h-1 bg-[#111827]/60 rounded" />
            <span className="w-2.5 h-2.5 rounded-sm bg-[#CBD5E1]" />
          </div>
          <div style={{ backgroundColor: accent }} className="h-2.5 rounded-sm" />
        </div>
      </div>
    );
  }

  if (id === 'compact') {
    return (
      <div className="w-full h-14 bg-white border border-dashed border-[#94A3B8] p-1.5 flex flex-col justify-between">
        <div className="flex items-center justify-between border-b border-dashed border-[#64748B] pb-1">
          <span className="w-10 h-1.5 rounded bg-[#111827]/75" />
          <span className="w-2.5 h-2.5 border border-[#64748B]" />
        </div>
        <div className="space-y-0.5">
          <div className="h-1 w-full bg-[#CBD5E1]" />
          <div className="h-1 w-5/6 bg-[#CBD5E1]" />
        </div>
        <div className="flex justify-center gap-0.5">
          {[2, 1, 2, 1, 1, 2, 1, 2].map((w, i) => (
            <span key={i} style={{ width: `${w}px` }} className="h-2 bg-[#111827]/75" />
          ))}
        </div>
      </div>
    );
  }

  // classic
  return (
    <div className="w-full h-14 bg-white border border-[#CBD5E1] rounded p-1.5 flex flex-col justify-between">
      <div className="flex items-center justify-between pb-1 border-b-2" style={{ borderColor: accent }}>
        <span className="w-2.5 h-2.5 rounded-sm bg-[#CBD5E1]" />
        <span className="w-8 h-1 rounded bg-[#111827]/65" />
        <span className="w-2.5 h-2.5 rounded-sm border border-[#94A3B8]" />
      </div>
      <div style={{ backgroundColor: soft }} className="h-2.5 rounded-sm" />
      <div className="space-y-0.5">
        <div className="h-1 w-full bg-[#CBD5E1] rounded" />
        <div className="h-1 w-2/3 bg-[#E2E8F0] rounded" />
      </div>
    </div>
  );
}

export function SlipCustomizer({
  candidate,
  brandPrimary,
  lang,
  onChange,
  onSave,
}: SlipCustomizerProps) {
  const [tab, setTab] = useState<CustomTab>('templates');
  const design = resolveSlipDesign(candidate.slipTemplate, candidate.slipDesign);

  const patchDesign = (partial: Partial<SlipDesignConfig>) => {
    onChange({
      slipDesign: {
        ...design,
        ...partial,
      },
    });
  };

  const handleSelectTemplate = (tpl: SlipTemplate) => {
    const meta = SLIP_TEMPLATES.find((t) => t.id === tpl);
    const nextDesign = resolveSlipDesign(tpl, {
      ...meta?.defaults,
      customTitle: design.customTitle,
      customFooterNote: design.customFooterNote,
    });
    onChange({
      slipTemplate: tpl,
      slipDesign: nextDesign,
    });
  };

  const handleReset = () => {
    const fresh = resolveSlipDesign(candidate.slipTemplate);
    onChange({ slipDesign: fresh });
  };

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
      {/* Tabs Header */}
      <div className="px-4 pt-3 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'templates', bn: '৮টি ডিজাইন', en: '8 Designs' },
              { id: 'style', bn: 'কাস্টম স্টাইল', en: 'Customize Style' },
              { id: 'content', bn: 'তথ্য ও টেক্সট', en: 'Fields & Text' },
            ] as Array<{ id: CustomTab; bn: string; en: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-2 text-xs font-semibold border-b-2 cursor-pointer whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'brand-border brand-text'
                  : 'border-transparent text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              {lang === 'bn' ? item.bn : item.en}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 pb-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#4B5563] hover:bg-[#F3F4F6] rounded cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            {lang === 'bn' ? 'রিসেট' : 'Reset'}
          </button>
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              className="px-3 py-1 text-[11px] font-semibold rounded brand-btn cursor-pointer whitespace-nowrap"
            >
              {lang === 'bn' ? 'ডিজাইন সংরক্ষণ' : 'Save Design'}
            </button>
          )}
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-4">
        {tab === 'templates' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SLIP_TEMPLATES.map((tpl) => {
              const active = candidate.slipTemplate === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.id)}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer flex flex-col gap-2 ${
                    active
                      ? 'brand-border brand-soft-bg'
                      : 'border-[#E4E7EC] bg-white hover:bg-[#F9FAFB]'
                  }`}
                >
                  <MiniTemplateDiagram
                    id={tpl.id}
                    active={active}
                    primary={design.headerColor || brandPrimary}
                  />
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-semibold text-[#111827] truncate">
                        {lang === 'bn' ? tpl.nameBn : tpl.nameEn}
                      </div>
                      <div className="text-[10px] text-[#6B7280] leading-tight mt-0.5 line-clamp-1">
                        {lang === 'bn' ? tpl.descBn : tpl.descEn}
                      </div>
                    </div>
                    {active && <Check className="w-3.5 h-3.5 brand-text shrink-0 mt-0.5" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'style' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Colors */}
            <div className="space-y-3.5">
              <div>
                <div className="text-[11px] font-semibold text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'হেডার ও প্রধান রঙ' : 'Header / Primary Color'}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {SLIP_HEADER_PRESETS.map((p) => {
                    const selected = design.headerColor === p.color;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => patchDesign({ headerColor: p.color })}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] rounded border cursor-pointer ${
                          selected ? 'border-[#111827] bg-[#F3F4F6] font-semibold' : 'border-[#E4E7EC] bg-white'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: p.color || brandPrimary }}
                          className="w-3 h-3 rounded-sm block"
                        />
                        {lang === 'bn' ? p.labelBn : p.labelEn}
                      </button>
                    );
                  })}
                  <input
                    type="color"
                    value={design.headerColor || brandPrimary}
                    onChange={(e) => patchDesign({ headerColor: e.target.value })}
                    className="w-7 h-7 p-0.5 border border-[#D1D5DB] rounded cursor-pointer"
                    title={lang === 'bn' ? 'নিজস্ব রঙ' : 'Custom color'}
                  />
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-[#374151] mb-1.5">
                  {lang === 'bn' ? 'স্লিপের ব্যাকগ্রাউন্ড' : 'Card Background'}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {SLIP_BG_PRESETS.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => patchDesign({ cardBg: bg.color })}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] rounded border cursor-pointer ${
                        design.cardBg.toLowerCase() === bg.color
                          ? 'border-[#111827] font-semibold bg-[#F9FAFB]'
                          : 'border-[#E4E7EC] bg-white'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: bg.color }}
                        className="w-3 h-3 rounded-sm border border-[#CBD5E1] block"
                      />
                      {lang === 'bn' ? bg.labelBn : bg.labelEn}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={design.cardBg}
                    onChange={(e) => patchDesign({ cardBg: e.target.value })}
                    className="w-7 h-7 p-0.5 border border-[#D1D5DB] rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                    {lang === 'bn' ? 'অ্যাকসেন্ট রঙ' : 'Accent Color'}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={design.accentColor || '#b45309'}
                      onChange={(e) => patchDesign({ accentColor: e.target.value })}
                      className="w-8 h-8 p-0.5 border border-[#D1D5DB] rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      maxLength={7}
                      value={design.accentColor}
                      placeholder={lang === 'bn' ? 'ব্র্যান্ড' : 'Brand'}
                      onChange={(e) => patchDesign({ accentColor: e.target.value })}
                      className="w-full h-8 px-2 font-mono text-[11px] border border-[#D1D5DB] rounded"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                    {lang === 'bn' ? 'টেক্সটের রঙ' : 'Text Color'}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={design.textColor}
                      onChange={(e) => patchDesign({ textColor: e.target.value })}
                      className="w-8 h-8 p-0.5 border border-[#D1D5DB] rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      maxLength={7}
                      value={design.textColor}
                      onChange={(e) => patchDesign({ textColor: e.target.value })}
                      className="w-full h-8 px-2 font-mono text-[11px] border border-[#D1D5DB] rounded"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Borders, Photo, Typography */}
            <div className="space-y-3.5">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                    {lang === 'bn' ? 'বর্ডার ধরন' : 'Border Style'}
                  </label>
                  <select
                    value={design.borderStyle}
                    onChange={(e) =>
                      patchDesign({ borderStyle: e.target.value as SlipBorderStyle })
                    }
                    className="w-full h-8 px-2 text-xs bg-white border border-[#D1D5DB] rounded"
                  >
                    <option value="solid">{lang === 'bn' ? 'সলিড' : 'Solid'}</option>
                    <option value="dashed">{lang === 'bn' ? 'ড্যাশড' : 'Dashed'}</option>
                    <option value="double">{lang === 'bn' ? 'ডাবল ফ্রেম' : 'Double'}</option>
                    <option value="none">{lang === 'bn' ? 'নেই' : 'None'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                    {lang === 'bn' ? 'পুরুত্ব' : 'Width'}
                  </label>
                  <select
                    value={design.borderWidth}
                    onChange={(e) =>
                      patchDesign({
                        borderWidth: Number(e.target.value) as 1 | 2 | 3,
                      })
                    }
                    className="w-full h-8 px-2 text-xs bg-white border border-[#D1D5DB] rounded"
                  >
                    <option value={1}>1px</option>
                    <option value={2}>2px</option>
                    <option value={3}>3px</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                    {lang === 'bn' ? 'কোণা' : 'Corners'}
                  </label>
                  <select
                    value={design.borderRadius}
                    onChange={(e) =>
                      patchDesign({ borderRadius: e.target.value as SlipRadius })
                    }
                    className="w-full h-8 px-2 text-xs bg-white border border-[#D1D5DB] rounded"
                  >
                    <option value="none">{lang === 'bn' ? 'চৌকো' : 'Sharp'}</option>
                    <option value="sm">{lang === 'bn' ? 'হালকা' : 'Soft'}</option>
                    <option value="md">{lang === 'bn' ? 'গোল' : 'Rounded'}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                    {lang === 'bn' ? 'হেডার সাজান' : 'Header Align'}
                  </label>
                  <select
                    value={design.headerAlign}
                    onChange={(e) =>
                      patchDesign({ headerAlign: e.target.value as SlipHeaderAlign })
                    }
                    className="w-full h-8 px-2 text-xs bg-white border border-[#D1D5DB] rounded"
                  >
                    <option value="split">{lang === 'bn' ? 'দুই পাশে' : 'Split'}</option>
                    <option value="center">{lang === 'bn' ? 'মাঝখানে' : 'Center'}</option>
                    <option value="left">{lang === 'bn' ? 'বাম পাশে' : 'Left'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                    {lang === 'bn' ? 'ছবির আকার' : 'Photo Shape'}
                  </label>
                  <select
                    value={design.photoShape}
                    onChange={(e) =>
                      patchDesign({ photoShape: e.target.value as SlipPhotoShape })
                    }
                    className="w-full h-8 px-2 text-xs bg-white border border-[#D1D5DB] rounded"
                  >
                    <option value="rounded">{lang === 'bn' ? 'রাউন্ডেড' : 'Rounded'}</option>
                    <option value="circle">{lang === 'bn' ? 'বৃত্তাকার' : 'Circle'}</option>
                    <option value="square">{lang === 'bn' ? 'চৌকো' : 'Square'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                    {lang === 'bn' ? 'ফন্ট সাইজ' : 'Font Size'}
                  </label>
                  <select
                    value={design.fontScale}
                    onChange={(e) =>
                      patchDesign({ fontScale: e.target.value as SlipSizeScale })
                    }
                    className="w-full h-8 px-2 text-xs bg-white border border-[#D1D5DB] rounded"
                  >
                    <option value="sm">{lang === 'bn' ? 'ছোট' : 'Small'}</option>
                    <option value="md">{lang === 'bn' ? 'মাঝারি' : 'Medium'}</option>
                    <option value="lg">{lang === 'bn' ? 'বড়' : 'Large'}</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-[#374151] mb-1">
                  {lang === 'bn' ? 'ছবি ও প্রতীকের সাইজ' : 'Photo & Symbol Size'}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['sm', 'md', 'lg'] as SlipSizeScale[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => patchDesign({ photoSize: s })}
                      className={`py-1.5 text-xs font-medium rounded border cursor-pointer ${
                        design.photoSize === s
                          ? 'brand-btn border-transparent'
                          : 'bg-white border-[#D1D5DB] text-[#374151]'
                      }`}
                    >
                      {s === 'sm'
                        ? lang === 'bn'
                          ? 'ছোট'
                          : 'Small'
                        : s === 'md'
                        ? lang === 'bn'
                          ? 'মাঝারি'
                          : 'Medium'
                        : lang === 'bn'
                        ? 'বড়'
                        : 'Large'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'content' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                  {lang === 'bn' ? 'কাস্টম স্লিপ শিরোনাম' : 'Custom Slip Title'}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.slipTitleMax}
                  value={design.customTitle}
                  onChange={(e) => patchDesign({ customTitle: e.target.value })}
                  placeholder={lang === 'bn' ? 'ভোটার তথ্য স্লিপ' : 'Voter Information Slip'}
                  className="w-full h-9 px-3 text-xs border border-[#D1D5DB] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                  {lang === 'bn' ? 'কাস্টম ফুটার / হটলাইন নোট' : 'Custom Footer / Hotline Note'}
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.slipFooterNoteMax}
                  value={design.customFooterNote}
                  onChange={(e) => patchDesign({ customFooterNote: e.target.value })}
                  placeholder={
                    lang === 'bn' ? 'সহায়তায়: ০১৭০০-০০০০০০' : 'Helpline: 01700-000000'
                  }
                  className="w-full h-9 px-3 text-xs border border-[#D1D5DB] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-2 border-t border-[#F1F3F6] text-xs text-[#374151]">
              {(
                [
                  ['showPhotoOnSlip', candidate.showPhotoOnSlip, lang === 'bn' ? 'প্রার্থীর ছবি' : 'Candidate Photo', 'candidate'],
                  ['showSymbolOnSlip', candidate.showSymbolOnSlip, lang === 'bn' ? 'মার্কা / প্রতীক' : 'Election Symbol', 'candidate'],
                  ['showParentsOnSlip', candidate.showParentsOnSlip, lang === 'bn' ? 'পিতা/মাতার নাম' : 'Parents Name', 'candidate'],
                  ['showDobOnSlip', candidate.showDobOnSlip, lang === 'bn' ? 'জন্ম তারিখ' : 'Date of Birth', 'candidate'],
                  ['showProfession', design.showProfession, lang === 'bn' ? 'ভোটারের পেশা' : 'Profession', 'design'],
                  ['showAddressOnSlip', candidate.showAddressOnSlip, lang === 'bn' ? 'ঠিকানা / হোল্ডিং' : 'Address', 'candidate'],
                  ['showCenterBox', design.showCenterBox, lang === 'bn' ? 'কেন্দ্র হাইলাইট বক্স' : 'Center Highlight Box', 'design'],
                  ['showElectionDate', design.showElectionDate, lang === 'bn' ? 'নির্বাচনের তারিখ' : 'Election Date', 'design'],
                  ['showSloganOnSlip', candidate.showSloganOnSlip, lang === 'bn' ? 'প্রচারণা স্লোগান' : 'Slogan', 'candidate'],
                  ['showBarcode', design.showBarcode, lang === 'bn' ? 'বারকোড স্ট্রিপ' : 'Barcode Strip', 'design'],
                  ['showCutLine', design.showCutLine, lang === 'bn' ? 'কাট লাইন (58mm)' : 'Cut Line (58mm)', 'design'],
                ] as Array<[string, boolean, string, 'candidate' | 'design']>
              ).map(([key, checked, label, target]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(checked)}
                    onChange={(e) => {
                      if (target === 'candidate') {
                        onChange({ [key]: e.target.checked } as Partial<CandidateProfile>);
                      } else {
                        patchDesign({ [key]: e.target.checked } as Partial<SlipDesignConfig>);
                      }
                    }}
                    className="w-4 h-4 rounded accent-[#0f5c4d]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
