import React, { useMemo } from 'react';
import { ArrowRight, Database, Palette, Plus, Printer, Users } from 'lucide-react';
import {
  CandidateProfile,
  Language,
  NavSection,
  PrintLog,
  Voter,
  WorkspaceBrand,
} from '../types';
import { formatCount, formatNum, T } from '../lib/i18n';
import { VoterSlipCard } from './VoterSlipCard';

interface OverviewPanelProps {
  brand: WorkspaceBrand;
  candidate: CandidateProfile;
  voters: Voter[];
  printLogs: PrintLog[];
  lang: Language;
  onNavigate: (section: NavSection) => void;
  onAddVoter: () => void;
  onLoadSampleVoters: () => Promise<void>;
  onQuickPrintSlip: (voter: Voter) => void;
  readOnly?: boolean;
}

export function OverviewPanel({
  brand,
  candidate,
  voters,
  printLogs,
  lang,
  onNavigate,
  onAddVoter,
  onLoadSampleVoters,
  onQuickPrintSlip,
  readOnly = false,
}: OverviewPanelProps) {
  const summary = useMemo(() => {
    const male = voters.filter((v) => v.gender === 'male').length;
    const female = voters.filter((v) => v.gender === 'female').length;
    const printed = voters.filter((v) => v.printCount > 0).length;
    const wardMap = new Map<string, { ward: string; total: number; printed: number }>();
    for (const v of voters) {
      const cur = wardMap.get(v.ward) || { ward: v.ward, total: 0, printed: 0 };
      cur.total += 1;
      if (v.printCount > 0) cur.printed += 1;
      wardMap.set(v.ward, cur);
    }
    const wards = Array.from(wardMap.values()).sort((a, b) => a.ward.localeCompare(b.ward));
    return { male, female, printed, wards };
  }, [voters]);

  const featuredVoter = voters[0] || null;
  const pct = voters.length > 0 ? Math.round((summary.printed / voters.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: T[lang].totalVoters,
            value: voters.length,
            detail: `${formatNum(summary.wards.length, lang)} ${lang === 'bn' ? 'টি ওয়ার্ড' : 'wards'}`,
          },
          {
            label: T[lang].maleVoters,
            value: summary.male,
            detail: voters.length
              ? `${formatNum(Math.round((summary.male / voters.length) * 100), lang)}%`
              : '0%',
          },
          {
            label: T[lang].femaleVoters,
            value: summary.female,
            detail: voters.length
              ? `${formatNum(Math.round((summary.female / voters.length) * 100), lang)}%`
              : '0%',
          },
          {
            label: T[lang].printedSlips,
            value: summary.printed,
            detail: `${formatNum(pct, lang)}% ${lang === 'bn' ? 'সম্পন্ন' : 'complete'}`,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#E4E7EC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#6B7280]">{kpi.label}</div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#111827] mt-1.5">
              {formatCount(kpi.value, lang)}
            </div>
            <div className="text-xs text-[#4B5563] mt-1">{kpi.detail}</div>
          </div>
        ))}
      </div>

      {/* Main Split: Campaign Controls & Slip Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_360px] gap-6 items-start">
        <div className="space-y-6">
          {/* Active Candidate & Quick Actions */}
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4E7EC]">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#E4E7EC] bg-[#F3F4F6] shrink-0">
                  {candidate.photoUrl ? (
                    <img
                      src={candidate.photoUrl}
                      alt={candidate.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-[#6B7280]">{candidate.areaTitle}</div>
                  <h2 className="text-lg font-bold text-[#111827] truncate mt-0.5">
                    {candidate.name}
                  </h2>
                  <div className="text-xs font-medium brand-text mt-0.5">
                    {candidate.designation} · {lang === 'bn' ? 'মার্কা' : 'Symbol'}:{' '}
                    {candidate.symbolName}
                  </div>
                </div>
              </div>

              {!readOnly && (
                <button
                  type="button"
                  onClick={() => onNavigate('candidate')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  {lang === 'bn' ? 'প্রোফাইল বদলান' : 'Edit Profile'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {!readOnly ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                <button
                  type="button"
                  onClick={onAddVoter}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold rounded-lg brand-btn cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  {T[lang].addVoter}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('slips')}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  {T[lang].print58mm}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('branding')}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Palette className="w-4 h-4" />
                  {lang === 'bn' ? 'হোয়াইট-লেবেল সেটিংস' : 'White-Label Brand'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => onNavigate('voters')}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold rounded-lg brand-btn cursor-pointer whitespace-nowrap"
                >
                  <Users className="w-4 h-4" />
                  {lang === 'bn' ? 'ভোটার তালিকা দেখুন ও খুঁজুন' : 'Browse & Search Voters'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('slips')}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  {T[lang].print58mm}
                </button>
              </div>
            )}
          </div>

          {/* Ward Progress Breakdown */}
          <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#111827]">
                {lang === 'bn' ? 'ওয়ার্ডভিত্তিক স্লিপ বিতরণের অগ্রগতি' : 'Ward-wise Slip Distribution'}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-xs font-medium brand-text hover:underline cursor-pointer"
              >
                {lang === 'bn' ? 'সম্পূর্ণ পরিসংখ্যান' : 'Full Analytics'}
              </button>
            </div>

            {summary.wards.length === 0 ? (
              <div className="p-8 text-center">
                <Users className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2" />
                <p className="text-sm text-[#4B5563] mb-4">{T[lang].noVotersDesc}</p>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={onLoadSampleVoters}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg brand-btn cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" />
                    {T[lang].loadDemoData}
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#F1F3F6]">
                {summary.wards.map((w) => {
                  const ratio = w.total ? Math.round((w.printed / w.total) * 100) : 0;
                  return (
                    <div key={w.ward} className="px-6 py-3.5 flex items-center gap-4">
                      <div className="w-24 text-sm font-semibold text-[#111827] shrink-0">
                        {T[lang].wardLabel} {formatNum(w.ward, lang)}
                      </div>
                      <div className="flex-1 h-2 bg-[#F1F3F6] rounded-full overflow-hidden">
                        <div
                          style={{
                            width: `${ratio}%`,
                            backgroundColor: brand.primaryColor,
                          }}
                          className="h-full rounded-full"
                        />
                      </div>
                      <div className="w-28 text-right text-xs font-mono tabular-nums text-[#4B5563] shrink-0">
                        {formatCount(w.printed, lang)} / {formatCount(w.total, lang)} ({formatNum(ratio, lang)}%)
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Print Logs */}
          {printLogs.length > 0 && (
            <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
              <div className="px-6 py-3.5 border-b border-[#E4E7EC] text-sm font-semibold text-[#111827]">
                {T[lang].recentPrintHistory}
              </div>
              <div className="divide-y divide-[#F1F3F6] text-xs">
                {printLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="px-6 py-2.5 flex items-center justify-between gap-4">
                    <span className="font-medium text-[#111827] truncate">{log.summaryLabel}</span>
                    <span className="font-mono tabular-nums text-[#6B7280] whitespace-nowrap shrink-0">
                      {log.mode.toUpperCase()} · {formatNum(log.voterCount, lang)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Quick 58mm Slip Preview */}
        <aside className="bg-white border border-[#E4E7EC] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-[#4B5563]">
              {lang === 'bn' ? '58mm স্লিপ প্রিভিউ' : '58mm Slip Preview'}
            </h3>
            {featuredVoter && (
              <button
                type="button"
                onClick={() => onQuickPrintSlip(featuredVoter)}
                className="text-xs font-medium brand-text hover:underline cursor-pointer"
              >
                {lang === 'bn' ? 'প্রিন্ট স্টুডিও →' : 'Open Studio →'}
              </button>
            )}
          </div>
          <div className="bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg p-4 flex justify-center">
            {featuredVoter ? (
              <VoterSlipCard
                voter={featuredVoter}
                candidate={candidate}
                brand={brand}
                lang={lang}
                variant="thermal58"
                monochrome={false}
              />
            ) : (
              <div className="py-16 text-center text-xs text-[#6B7280]">
                {T[lang].noVotersTitle}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
