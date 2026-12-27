import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  Lock,
  Plus,
  X,
} from 'lucide-react';
import { Language, MasterSheetStatus, SpreadsheetInfo } from '../types';

interface SpreadsheetModalProps {
  open: boolean;
  current: SpreadsheetInfo | null;
  masterStatus: MasterSheetStatus | null;
  available: SpreadsheetInfo[];
  lang: Language;
  loading: boolean;
  onSelectSheet: (spreadsheetId: string) => void;
  onCreateSheet: (title: string) => void;
  onTogglePublicAccess: (spreadsheetId: string, enabled: boolean) => void;
  onClose: () => void;
}

export function SpreadsheetModal({
  open,
  current,
  masterStatus,
  available,
  lang,
  loading,
  onSelectSheet,
  onCreateSheet,
  onTogglePublicAccess,
  onClose,
}: SpreadsheetModalProps) {
  const [newTitle, setNewTitle] = useState('VoterSlip Studio Database');
  const [manualId, setManualId] = useState('');
  const [copiedEnv, setCopiedEnv] = useState(false);

  if (!open) return null;

  const extractSheetId = (raw: string) => {
    const trimmed = raw.trim();
    const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    return match ? match[1] : trimmed;
  };

  const isPublic = Boolean(
    masterStatus?.spreadsheet?.id === current?.id && masterStatus?.publicReadable,
  );

  const handleCopyEnv = () => {
    if (!current) return;
    navigator.clipboard?.writeText(`MASTER_SPREADSHEET_ID=${current.id}`).catch(() => {});
    setCopiedEnv(true);
    window.setTimeout(() => setCopiedEnv(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/45 flex items-center justify-center p-4"
      onClick={loading ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg bg-white border border-[#E4E7EC] rounded-xl overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 brand-text" />
            <h3 className="text-base font-semibold text-[#111827]">
              {lang === 'bn'
                ? 'একক মাস্টার Google Sheet ডাটাবেস'
                : 'Shared Master Google Sheet'}
            </h3>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[#F3F4F6] text-[#4B5563] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[78vh] overflow-y-auto">
          {current && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E4E7EC] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] text-[#6B7280]">
                    {lang === 'bn' ? 'সক্রিয় মাস্টার শিট' : 'Active Master Spreadsheet'}
                  </div>
                  <div className="text-sm font-semibold text-[#111827] truncate">
                    {current.title}
                  </div>
                  <div className="text-[11px] font-mono text-[#6B7280] truncate">
                    {current.id}
                  </div>
                </div>
                <a
                  href={current.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] rounded-lg whitespace-nowrap shrink-0"
                >
                  {lang === 'bn' ? 'শিট খুলুন' : 'Open'}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Public Read Toggle — lets everyone view without Gmail login */}
              <div
                className={`p-3.5 rounded-lg border space-y-2.5 ${
                  isPublic
                    ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                    : 'bg-[#FFFBEB] border-[#FDE68A]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    {isPublic ? (
                      <Globe className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold ${
                          isPublic ? 'text-[#166534]' : 'text-[#92400E]'
                        }`}
                      >
                        {isPublic
                          ? lang === 'bn'
                            ? 'পাবলিক ভিউ চালু আছে (সবার জন্য উন্মুক্ত)'
                            : 'Public View Enabled (No Gmail Required)'
                          : lang === 'bn'
                          ? 'এখনো প্রাইভেট আছে (শুধু আপনি দেখতে পারবেন)'
                          : 'Private Sheet (Owner Only Right Now)'}
                      </div>
                      <p
                        className={`text-[11px] leading-relaxed mt-0.5 ${
                          isPublic ? 'text-[#15803D]' : 'text-[#A16207]'
                        }`}
                      >
                        {lang === 'bn'
                          ? isPublic
                            ? 'যেকোনো ভিজিটর জিমেইল লগইন ছাড়াই এই একক শিট থেকে ভোটার তথ্য ও স্লিপ দেখতে ও প্রিন্ট করতে পারবেন। এডিট করতে পারবেন শুধু আপনি।'
                            : 'একবার পাবলিক ভিউ চালু করলে অন্য সবার জিমেইল এক্সেস ছাড়াই সবাই এই শিট থেকে ডাটা দেখতে পারবেন।'
                          : isPublic
                          ? 'Anyone can view and print voter slips from this single sheet without signing in. Only your admin Gmail can edit.'
                          : 'Enable read-only sharing once so everyone can view data from this single sheet without granting their Gmail.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => onTogglePublicAccess(current.id, !isPublic)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50 ${
                      isPublic
                        ? 'bg-white border border-[#D1D5DB] text-[#374151] hover:bg-[#F3F4F6]'
                        : 'brand-btn'
                    }`}
                  >
                    {isPublic ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'প্রাইভেট করুন' : 'Make Private'}
                      </>
                    ) : (
                      <>
                        <Globe className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'সবার জন্য ভিউ চালু করুন' : 'Enable Public View'}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyEnv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#D1D5DB] text-[#374151] hover:bg-[#F3F4F6] rounded-lg cursor-pointer"
                  >
                    {copiedEnv ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedEnv
                      ? lang === 'bn'
                        ? 'কপি হয়েছে'
                        : 'Copied'
                      : 'MASTER_SPREADSHEET_ID'}
                  </button>
                </div>

                <p className="text-[10.5px] text-[#4B5563]">
                  {lang === 'bn'
                    ? 'সার্ভার রিস্টার্টের পরও স্থায়ীভাবে সংযুক্ত রাখতে উপরের MASTER_SPREADSHEET_ID মানটি Settings → Secrets-এ সেভ করে রাখুন।'
                    : 'To keep this sheet linked permanently across restarts, save the copied MASTER_SPREADSHEET_ID in Settings → Secrets.'}
                </p>
              </div>
            </div>
          )}

          {/* Create New Spreadsheet */}
          <div className="space-y-2 pt-2 border-t border-[#F1F3F6]">
            <label className="block text-xs font-semibold text-[#374151]">
              {lang === 'bn'
                ? 'নতুন Google Sheet ডাটাবেস তৈরি করুন'
                : 'Create New Database Sheet'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                maxLength={100}
                className="flex-1 h-9 px-3 text-sm border border-[#D1D5DB] rounded-lg"
              />
              <button
                type="button"
                disabled={loading || !newTitle.trim()}
                onClick={() => onCreateSheet(newTitle.trim())}
                className="inline-flex items-center gap-1 px-3.5 h-9 text-xs font-semibold rounded-lg brand-btn cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'তৈরি' : 'Create'}
              </button>
            </div>
          </div>

          {/* Connect by ID / URL */}
          <div className="space-y-2 pt-3 border-t border-[#F1F3F6]">
            <label className="block text-xs font-semibold text-[#374151]">
              {lang === 'bn'
                ? 'বিদ্যমান Google Sheet লিংক বা ID যুক্ত করুন'
                : 'Connect Existing Sheet by URL or ID'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="flex-1 h-9 px-3 font-mono text-xs border border-[#D1D5DB] rounded-lg"
              />
              <button
                type="button"
                disabled={loading || extractSheetId(manualId).length < 10}
                onClick={() => onSelectSheet(extractSheetId(manualId))}
                className="px-3.5 h-9 text-xs font-medium border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] rounded-lg cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {lang === 'bn' ? 'যুক্ত করুন' : 'Connect'}
              </button>
            </div>
          </div>

          {/* Recent Sheets */}
          {available.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-[#F1F3F6]">
              <div className="text-xs font-semibold text-[#374151]">
                {lang === 'bn' ? 'আপনার Google Drive শিটসমূহ' : 'Your Connected Sheets'}
              </div>
              <div className="divide-y divide-[#F1F3F6] border border-[#E4E7EC] rounded-lg overflow-hidden">
                {available.map((sheet) => {
                  const active = current?.id === sheet.id;
                  return (
                    <button
                      key={sheet.id}
                      type="button"
                      disabled={loading}
                      onClick={() => onSelectSheet(sheet.id)}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F9FAFB] cursor-pointer ${
                        active ? 'brand-soft-bg' : 'bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#111827] truncate">
                          {sheet.title}
                        </div>
                        <div className="text-[10.5px] font-mono text-[#6B7280] truncate">
                          {sheet.id}
                        </div>
                      </div>
                      {active && <Check className="w-4 h-4 brand-text shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
