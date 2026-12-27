import React, { useMemo, useRef, useState } from 'react';
import { FileDown, Printer, Search } from 'lucide-react';
import {
  CandidateProfile,
  Language,
  PrintLog,
  PrintMode,
  Voter,
  WorkspaceBrand,
} from '../types';
import {
  exportBatchContainerToA4Pdf,
  exportElementTo58mmPdf,
  triggerBrowserPrint,
} from '../lib/exportPdf';
import { formatCount, formatNum, T } from '../lib/i18n';
import { SlipCustomizer } from './SlipCustomizer';
import { VoterSlipCard } from './VoterSlipCard';

interface SlipStudioPanelProps {
  voters: Voter[];
  candidate: CandidateProfile;
  brand: WorkspaceBrand;
  printLogs: PrintLog[];
  lang: Language;
  initialVoterId?: string | null;
  batchVoterIds?: string[];
  onRecordPrint: (votersPrinted: Voter[], mode: PrintMode, summaryLabel: string) => Promise<void>;
  onUpdateCandidateTemplate: (partial: Partial<CandidateProfile>) => void;
  onShowToast: (msg: string) => void;
  readOnly?: boolean;
}

export function SlipStudioPanel({
  voters,
  candidate,
  brand,
  printLogs,
  lang,
  initialVoterId,
  batchVoterIds = [],
  onRecordPrint,
  onUpdateCandidateTemplate,
  onShowToast,
  readOnly = false,
}: SlipStudioPanelProps) {
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState('all');
  const [mode, setMode] = useState<'single58' | 'batchA4'>(
    batchVoterIds.length > 1 ? 'batchA4' : 'single58',
  );
  const [monochrome, setMonochrome] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialVoterId || voters[0]?.id || null,
  );
  const [exporting, setExporting] = useState(false);

  const singleSlipRef = useRef<HTMLDivElement>(null);
  const batchGridRef = useRef<HTMLDivElement>(null);

  const wards = useMemo(
    () => Array.from(new Set(voters.map((v) => v.ward))).sort(),
    [voters],
  );

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return voters.filter((v) => {
      if (wardFilter !== 'all' && v.ward !== wardFilter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.voterNo.toLowerCase().includes(q) ||
        String(v.serialNo).includes(q) ||
        formatNum(v.serialNo, 'bn').includes(q)
      );
    });
  }, [voters, search, wardFilter]);

  const activeVoter =
    voters.find((v) => v.id === selectedId) || filteredList[0] || null;

  const batchList = useMemo(() => {
    if (batchVoterIds.length > 0 && search === '' && wardFilter === 'all') {
      const matched = voters.filter((v) => batchVoterIds.includes(v.id));
      if (matched.length > 0) return matched.slice(0, 12);
    }
    return filteredList.slice(0, 8);
  }, [voters, batchVoterIds, filteredList, search, wardFilter]);

  const handlePrint58mm = async () => {
    if (!activeVoter) return;
    triggerBrowserPrint('58mm');
    if (!readOnly) {
      await onRecordPrint(
        [activeVoter],
        'pos58',
        `${activeVoter.name} · ${T[lang].serialNo} ${activeVoter.serialNo}`,
      );
    }
    onShowToast(T[lang].printedSuccess);
  };

  const handleDownload58mmPdf = async () => {
    if (!activeVoter || !singleSlipRef.current) return;
    setExporting(true);
    try {
      await exportElementTo58mmPdf(
        singleSlipRef.current,
        `voter-slip-${activeVoter.serialNo}-${activeVoter.voterNo}.pdf`,
      );
      if (!readOnly) {
        await onRecordPrint(
          [activeVoter],
          'pdf58',
          `58mm PDF · ${activeVoter.name}`,
        );
      }
      onShowToast(T[lang].exportSuccess);
    } finally {
      setExporting(false);
    }
  };

  const handlePrintBatchA4 = async () => {
    if (batchList.length === 0) return;
    triggerBrowserPrint('a4');
    if (!readOnly) {
      await onRecordPrint(
        batchList,
        'printA4',
        `A4 (${batchList.length} ${lang === 'bn' ? 'টি স্লিপ' : 'slips'})`,
      );
    }
    onShowToast(T[lang].printedSuccess);
  };

  const handleDownloadBatchA4Pdf = async () => {
    if (!batchGridRef.current || batchList.length === 0) return;
    setExporting(true);
    try {
      const cards = Array.from(
        batchGridRef.current.querySelectorAll('[data-slip-export="true"]'),
      ) as HTMLElement[];
      if (cards.length > 0) {
        await exportBatchContainerToA4Pdf(
          cards,
          `voter-slips-a4-batch-${batchList.length}.pdf`,
        );
        if (!readOnly) {
          await onRecordPrint(
            batchList,
            'pdfA4',
            `A4 PDF (${batchList.length} ${lang === 'bn' ? 'টি স্লিপ' : 'slips'})`,
          );
        }
        onShowToast(T[lang].exportSuccess);
      }
    } finally {
      setExporting(false);
    }
  };

  const printTargets = mode === 'single58' && activeVoter ? [activeVoter] : batchList;

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
        {/* Left: Compact Voter Selector */}
        <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden flex flex-col max-h-[calc(100vh-140px)] lg:sticky lg:top-20">
          <div className="p-3 border-b border-[#E4E7EC] space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'bn' ? 'নাম / ক্রমিক / ভোটার নং...' : 'Search voter...'}
                className="w-full h-9 pl-8 pr-2.5 text-xs bg-[#F9FAFB] border border-[#E4E7EC] rounded-lg"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={wardFilter}
                onChange={(e) => setWardFilter(e.target.value)}
                className="flex-1 h-8 px-2 text-xs bg-white border border-[#E4E7EC] rounded-lg"
              >
                <option value="all">{T[lang].allWards}</option>
                {wards.map((w) => (
                  <option key={w} value={w}>
                    {T[lang].wardLabel} {formatNum(w, lang)}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-[#6B7280] tabular-nums shrink-0">
                {formatCount(filteredList.length, lang)}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#F1F3F6]">
            {filteredList.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#6B7280]">
                {T[lang].noVotersTitle}
              </div>
            ) : (
              filteredList.map((v) => {
                const isActive = activeVoter?.id === v.id && mode === 'single58';
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(v.id);
                      setMode('single58');
                    }}
                    className={`w-full px-3.5 py-2.5 text-left hover:bg-[#F9FAFB] cursor-pointer ${
                      isActive ? 'brand-soft-bg' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111827] truncate">
                        {v.name}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#4B5563] shrink-0">
                        #{formatNum(v.serialNo, lang)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6B7280] font-mono tabular-nums truncate mt-0.5">
                      {formatNum(v.voterNo, lang)} · {T[lang].wardLabel} {formatNum(v.ward, lang)}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Design Gallery, Customizer & Live Preview */}
        <div className="space-y-4">
          {/* Interactive 8-Design Gallery & Customizer */}
          <SlipCustomizer
            candidate={candidate}
            brandPrimary={brand.primaryColor}
            lang={lang}
            onChange={onUpdateCandidateTemplate}
            onSave={() => onShowToast(T[lang].savedSuccess)}
          />

          {/* Action Toolbar */}
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center bg-[#F1F3F6] p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('single58')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    mode === 'single58'
                      ? 'bg-white text-[#111827] shadow-sm'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  58mm POS
                </button>
                <button
                  type="button"
                  onClick={() => setMode('batchA4')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    mode === 'batchA4'
                      ? 'bg-white text-[#111827] shadow-sm'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  A4 {lang === 'bn' ? 'ব্যাচ শিট' : 'Batch Sheet'} ({formatNum(batchList.length, lang)})
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={monochrome}
                  onChange={(e) => setMonochrome(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#111827]"
                />
                <span>{lang === 'bn' ? 'সাদা-কালো থার্মাল' : 'Thermal B&W'}</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {mode === 'single58' ? (
                <>
                  <button
                    type="button"
                    disabled={!activeVoter || exporting}
                    onClick={handleDownload58mmPdf}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    {exporting ? (lang === 'bn' ? 'তৈরি হচ্ছে...' : 'Creating...') : T[lang].downloadPdf}
                  </button>
                  <button
                    type="button"
                    disabled={!activeVoter}
                    onClick={handlePrint58mm}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg brand-btn cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    {T[lang].print58mm}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={batchList.length === 0 || exporting}
                    onClick={handleDownloadBatchA4Pdf}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    {exporting ? (lang === 'bn' ? 'তৈরি হচ্ছে...' : 'Creating...') : T[lang].downloadA4Pdf}
                  </button>
                  <button
                    type="button"
                    disabled={batchList.length === 0}
                    onClick={handlePrintBatchA4}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg brand-btn cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    {T[lang].printA4}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Preview Stage */}
          <div className="bg-[#EEF0F4] border border-[#E4E7EC] rounded-xl p-6 min-h-[420px] flex flex-col items-center justify-center">
            {mode === 'single58' ? (
              activeVoter ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="text-[11px] font-mono text-[#6B7280]">
                    58mm Thermal POS · 248px preview
                  </div>
                  <div ref={singleSlipRef} className="shadow-sm">
                    <VoterSlipCard
                      voter={activeVoter}
                      candidate={candidate}
                      brand={brand}
                      lang={lang}
                      variant="thermal58"
                      monochrome={monochrome}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#6B7280]">{T[lang].selectVoterPrompt}</p>
              )
            ) : batchList.length > 0 ? (
              <div
                ref={batchGridRef}
                className="w-full max-w-[780px] grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-5 border border-[#D1D5DB] rounded-lg"
              >
                {batchList.map((voter) => (
                  <div key={voter.id} data-slip-export="true">
                    <VoterSlipCard
                      voter={voter}
                      candidate={candidate}
                      brand={brand}
                      lang={lang}
                      variant="a4card"
                      monochrome={monochrome}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#6B7280]">{T[lang].noVotersTitle}</p>
            )}
          </div>

          {/* Recent Print Logs */}
          {printLogs.length > 0 && (
            <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E4E7EC] text-xs font-semibold text-[#374151]">
                {T[lang].recentPrintHistory}
              </div>
              <div className="divide-y divide-[#F1F3F6] text-xs">
                {printLogs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-4"
                  >
                    <span className="text-[#111827] font-medium truncate">
                      {log.summaryLabel}
                    </span>
                    <span className="text-[#6B7280] font-mono tabular-nums whitespace-nowrap shrink-0">
                      {log.mode.toUpperCase()} · {formatNum(log.voterCount, lang)} ·{' '}
                      {new Date(log.createdAt).toLocaleDateString(
                        lang === 'bn' ? 'bn-BD' : 'en-US',
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Hidden Print Container rendered ONLY for window.print() */}
      <div className="print-only-container">
        {mode === 'single58' ? (
          printTargets.map((v) => (
            <VoterSlipCard
              key={v.id}
              voter={v}
              candidate={candidate}
              brand={brand}
              lang={lang}
              variant="thermal58"
              monochrome={monochrome}
            />
          ))
        ) : (
          <div className="a4-slip-grid">
            {printTargets.map((v) => (
              <VoterSlipCard
                key={v.id}
                voter={v}
                candidate={candidate}
                brand={brand}
                lang={lang}
                variant="a4card"
                monochrome={monochrome}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
