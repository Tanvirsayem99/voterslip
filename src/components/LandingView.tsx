import React from 'react';
import {
  BarChart3,
  FileSpreadsheet,
  Globe,
  Palette,
  Printer,
  Users,
} from 'lucide-react';
import { CIVIC_HERO_BANNER } from '../lib/defaults';
import { Language, WorkspaceBrand } from '../types';
import { BrandLogoMark } from '../lib/symbols';

interface LandingViewProps {
  brand: WorkspaceBrand;
  lang: Language;
  signingIn: boolean;
  notice?: string | null;
  blockedMessage?: string | null;
  onToggleLang: (lang: Language) => void;
  onSignIn: () => void;
}

function GoogleIcon() {
  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="w-[18px] h-[18px] shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
      <path fill="none" d="M0 0h48v48H0z" />
    </svg>
  );
}

export function LandingView({
  brand,
  lang,
  signingIn,
  notice,
  blockedMessage,
  onToggleLang,
  onSignIn,
}: LandingViewProps) {
  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#111827] flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="w-full border-b border-[#E4E7EC] bg-white">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <BrandLogoMark
              logoType={brand.logoType}
              logoIcon={brand.logoIcon}
              logoUrl={brand.logoUrl}
              appName={brand.appName}
              size={30}
            />
            <span className="font-display font-bold text-base tracking-tight text-[#111827] whitespace-nowrap shrink-0">
              {brand.appName}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]">
            <a href="#features" className="hover:text-[#111827] whitespace-nowrap shrink-0">
              {lang === 'bn' ? 'ফিচারসমূহ' : 'Features'}
            </a>
            <a href="#whitelabel" className="hover:text-[#111827] whitespace-nowrap shrink-0">
              {lang === 'bn' ? 'হোয়াইট-লেবেল' : 'White-Label'}
            </a>
            <a href="#sheets-db" className="hover:text-[#111827] whitespace-nowrap shrink-0">
              {lang === 'bn' ? 'Google Sheets' : 'Google Sheets'}
            </a>
            <button
              type="button"
              onClick={() => onToggleLang(lang === 'bn' ? 'en' : 'bn')}
              className="hover:text-[#111827] cursor-pointer whitespace-nowrap shrink-0"
            >
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
          </nav>

          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#747775] hover:bg-[#F8FAFC] text-[#1F1F1F] rounded-md cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <GoogleIcon />
            <span>
              {signingIn
                ? lang === 'bn'
                  ? 'লগইন হচ্ছে...'
                  : 'Signing in...'
                : lang === 'bn'
                ? 'Gmail লগইন'
                : 'Sign in with Gmail'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Connect Hero Split */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
            <div className="flex flex-col justify-center">
              <p className="text-xs font-semibold brand-text mb-3">
                {lang === 'bn'
                  ? 'NestJS ব্যাকএন্ড · Google Sheets ডাটাবেস · রোল-বেসড অ্যাক্সেস'
                  : 'NestJS Backend · Google Sheets Database · Role-Based Access'}
              </p>
              <h1
                style={{ textWrap: 'balance' }}
                className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.18] tracking-tight text-[#111827]"
              >
                {lang === 'bn'
                  ? 'যেকোনো জিমেইল দিয়ে লগইন করুন—ভোটার তালিকা ও স্লিপ দেখুন সহজে'
                  : 'Sign in with any Gmail to view, search, and print voter slips'}
              </h1>
              <p className="text-base text-[#4B5563] leading-relaxed mt-4 max-w-xl">
                {lang === 'bn'
                  ? 'যেকোনো জিমেইল দিয়ে লগইন করলেই ভোটার তালিকা সার্চ, পরিসংখ্যান ও 58mm/A4 স্লিপ প্রিন্ট করতে পারবেন। এডমিন জিমেইল দিয়ে লগইন করলে স্বয়ংক্রিয়ভাবে ইডিট, ডিলিট ও ইউজার নিয়ন্ত্রণের পূর্ণ এক্সেস চালু হয়ে যাবে।'
                  : 'Sign in with any Gmail to search voters, view analytics, and print 58mm/A4 slips. Signing in with the Admin Gmail automatically unlocks edit, delete, and user management access.'}
              </p>

              <div className="mt-7 space-y-3">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center justify-center gap-3 h-11 px-5 bg-white border border-[#747775] hover:bg-[#F8FAFC] hover:shadow-sm text-[#1F1F1F] text-sm font-medium rounded-md cursor-pointer disabled:opacity-60"
                >
                  <GoogleIcon />
                  <span>
                    {signingIn
                      ? lang === 'bn'
                        ? 'যাচাই হচ্ছে...'
                        : 'Signing in...'
                      : lang === 'bn'
                      ? 'Google (Gmail) দিয়ে লগইন করুন'
                      : 'Sign in with Google'}
                  </span>
                </button>

                {blockedMessage && (
                  <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] max-w-md">
                    {blockedMessage}
                  </div>
                )}

                {notice && !blockedMessage && (
                  <p className="text-xs text-[#B91C1C] max-w-md">{notice}</p>
                )}

                <p className="text-xs text-[#6B7280] max-w-md">
                  {lang === 'bn'
                    ? 'সকল লগইন তথ্য Google Sheet-এর Users ট্যাবে এডমিনের নিয়ন্ত্রণে থাকে; এডমিন চাইলে যেকোনো সাধারণ ইউজারকে ব্লক বা আনব্লক করতে পারবেন।'
                    : 'All Gmail logins are recorded in the Users tab of the Master Google Sheet where the Admin can monitor, block, or unblock any user.'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#E4E7EC] bg-white min-h-[280px] lg:min-h-full">
              <img
                src={CIVIC_HERO_BANNER}
                alt="Organized civic desk with voter slips, thermal printer, and analytics tablet"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* 4-Column Feature Row Below Hero */}
          <div
            id="features"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12 pt-10 border-t border-[#E4E7EC]"
          >
            {[
              {
                icon: FileSpreadsheet,
                id: 'sheets-db',
                title: lang === 'bn' ? 'Google Sheets ডাটাবেস' : 'Google Sheets DB',
                desc:
                  lang === 'bn'
                    ? 'Brand, Candidates, Voters, PrintLogs ও Users নামে ৫টি সাজানো ট্যাবে লাইভ ডাটা।'
                    : 'Structured Brand, Candidates, Voters, PrintLogs, and Users tabs in one Sheet.',
              },
              {
                icon: Palette,
                id: 'whitelabel',
                title: lang === 'bn' ? 'হোয়াইট-লেবেল ও ৮টি ডিজাইন' : 'White-Label & 8 Designs',
                desc:
                  lang === 'bn'
                    ? 'নিজস্ব লোগো, কালার, ডোমেইন এবং সম্পূর্ণ কাস্টমাইজযোগ্য ৮টি ভোটার স্লিপ টেমপ্লেট।'
                    : 'Custom logo, colors, domain setup, and 8 deeply customizable slip templates.',
              },
              {
                icon: Users,
                id: 'search',
                title: lang === 'bn' ? 'ইউজার অ্যাক্সেস ও ব্লক' : 'User Access & Block',
                desc:
                  lang === 'bn'
                    ? 'যেকোনো Gmail ইউজার ভিউ ও প্রিন্ট করতে পারবেন; এডমিন শিট থেকেই ইউজার ব্লক করতে পারবেন।'
                    : 'Any Gmail can view & print; Admin monitors logins and blocks users from the Sheet.',
              },
              {
                icon: Printer,
                id: 'printing',
                title: lang === 'bn' ? '58mm POS ও বাংলা PDF' : '58mm POS & PDF',
                desc:
                  lang === 'bn'
                    ? 'সরাসরি থার্মাল প্রিন্টার প্রিন্ট, A4 ব্যাচ শিট এবং নির্ভুল বাংলা PDF ডাউনলোড।'
                    : 'Direct thermal printing, A4 batch sheets, and crisp Bengali PDF exports.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  id={item.id}
                  className="bg-white border border-[#E4E7EC] rounded-xl p-5"
                >
                  <div className="w-9 h-9 rounded-lg brand-soft-bg flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-semibold text-[#111827] mb-1">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#6B7280] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E4E7EC] bg-white py-5">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B7280]">
          <span>{brand.footerText}</span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Globe className="w-3.5 h-3.5" />
            {brand.customDomain || 'app.voterslip.bd'}
            <span aria-hidden="true">·</span>
            <BarChart3 className="w-3.5 h-3.5" />
            NestJS + Google Sheets
          </span>
        </div>
      </footer>
    </div>
  );
}
