import React from 'react';
import {
  CandidateProfile,
  Language,
  SlipDesignConfig,
  Voter,
  WorkspaceBrand,
} from '../types';
import { formatNum, getGenderLabel } from '../lib/i18n';
import { buildBarcodeBars, resolveSlipDesign } from '../lib/slipDesigns';
import { ElectionSymbolSvg } from '../lib/symbols';

interface VoterSlipCardProps {
  voter: Voter;
  candidate: CandidateProfile;
  brand: WorkspaceBrand;
  lang: Language;
  variant?: 'thermal58' | 'a4card';
  monochrome?: boolean;
  /** Optional live design override for instant studio preview */
  designOverride?: Partial<SlipDesignConfig>;
}

export const VoterSlipCard = React.forwardRef<HTMLDivElement, VoterSlipCardProps>(
  function VoterSlipCard(
    {
      voter,
      candidate,
      brand,
      lang,
      variant = 'thermal58',
      monochrome = false,
      designOverride,
    },
    ref,
  ) {
    const isThermal = variant === 'thermal58';
    const tpl = candidate.slipTemplate || 'classic';
    const design = resolveSlipDesign(tpl, {
      ...(candidate.slipDesign || {}),
      ...(designOverride || {}),
    });

    const primary = monochrome
      ? '#111827'
      : design.headerColor || brand.primaryColor || '#0f5c4d';
    const accent = monochrome
      ? '#111827'
      : design.accentColor || brand.accentColor || '#b45309';
    const cardBg = monochrome ? '#ffffff' : design.cardBg || '#ffffff';
    const textColor = monochrome ? '#111827' : design.textColor || '#111827';
    const mutedColor = monochrome ? '#374151' : '#4b5563';

    const L =
      lang === 'bn'
        ? {
            slipTitle: design.customTitle || 'ভোটার তথ্য স্লিপ',
            serial: 'ক্রমিক নং',
            voterNo: 'ভোটার নং',
            name: 'নাম',
            father: 'পিতা/স্বামী',
            mother: 'মাতা',
            gender: 'লিঙ্গ',
            dob: 'জন্ম তারিখ',
            profession: 'পেশা',
            ward: 'ওয়ার্ড',
            area: 'এলাকা',
            address: 'ঠিকানা',
            center: 'ভোটকেন্দ্র',
            booth: 'কক্ষ',
            symbol: 'মার্কা',
            voteDate: 'নির্বাচন',
            stubCut: 'কাট লাইন',
          }
        : {
            slipTitle: design.customTitle || 'Voter Information Slip',
            serial: 'Serial',
            voterNo: 'Voter No',
            name: 'Name',
            father: 'Father/Spouse',
            mother: 'Mother',
            gender: 'Gender',
            dob: 'DOB',
            profession: 'Profession',
            ward: 'Ward',
            area: 'Area',
            address: 'Address',
            center: 'Center',
            booth: 'Booth',
            symbol: 'Symbol',
            voteDate: 'Election',
            stubCut: 'Cut Here',
          };

    const radiusPx =
      design.borderRadius === 'none'
        ? 0
        : design.borderRadius === 'md'
        ? 12
        : 6;

    const borderCss =
      design.borderStyle === 'none'
        ? 'none'
        : `${design.borderWidth}px ${design.borderStyle} ${
            monochrome ? '#111827' : tpl === 'heritage' || tpl === 'ribbon' ? primary : '#cbd5e1'
          }`;

    const scaleClass =
      design.fontScale === 'sm'
        ? isThermal
          ? 'text-[9.5px]'
          : 'text-[11px]'
        : design.fontScale === 'lg'
        ? isThermal
          ? 'text-[11.5px]'
          : 'text-[13px]'
        : isThermal
        ? 'text-[10.5px]'
        : 'text-[12px]';

    const photoRadiusClass =
      design.photoShape === 'circle'
        ? 'rounded-full'
        : design.photoShape === 'square'
        ? 'rounded-none'
        : 'rounded-md';

    const photoDim = (() => {
      if (isThermal) {
        if (design.photoSize === 'sm') return 'w-9 h-9';
        if (design.photoSize === 'lg') return 'w-14 h-14';
        return 'w-11 h-11';
      }
      if (design.photoSize === 'sm') return 'w-11 h-11';
      if (design.photoSize === 'lg') return 'w-[72px] h-[72px]';
      return 'w-14 h-14';
    })();

    const symbolDim = isThermal
      ? design.photoSize === 'lg'
        ? 'w-13 h-13'
        : 'w-11 h-11'
      : design.photoSize === 'lg'
      ? 'w-16 h-16'
      : 'w-14 h-14';

    const renderPhoto = (extraClass = '') => {
      if (!candidate.showPhotoOnSlip || !candidate.photoUrl) return null;
      return (
        <div
          className={`${photoDim} ${photoRadiusClass} overflow-hidden border bg-[#F3F4F6] shrink-0 ${extraClass}`}
          style={{ borderColor: monochrome ? '#111827' : `${primary}44` }}
        >
          <img
            src={candidate.photoUrl}
            alt={candidate.name}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover object-top ${
              monochrome ? 'grayscale contrast-125' : ''
            }`}
          />
        </div>
      );
    };

    const renderSymbol = (inverted = false, extraClass = '') => {
      if (!candidate.showSymbolOnSlip) return null;
      return (
        <div
          className={`${symbolDim} rounded-md border flex flex-col items-center justify-center p-1 shrink-0 bg-white text-[#111827] ${extraClass}`}
          style={{ borderColor: inverted ? 'rgba(255,255,255,0.5)' : `${primary}55` }}
        >
          {candidate.customSymbolUrl ? (
            <img
              src={candidate.customSymbolUrl}
              alt={candidate.symbolName}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-contain ${
                monochrome ? 'grayscale contrast-150' : ''
              }`}
            />
          ) : (
            <ElectionSymbolSvg
              symbolKey={candidate.symbolKey}
              className={isThermal ? 'w-6 h-6 text-[#111827]' : 'w-8 h-8 text-[#111827]'}
            />
          )}
          <span className="text-[7.5px] font-bold leading-none mt-0.5 truncate max-w-full">
            {candidate.symbolName}
          </span>
        </div>
      );
    };

    const renderBarcode = () => {
      if (!design.showBarcode) return null;
      const bars = buildBarcodeBars(`${voter.serialNo}${voter.voterNo}`);
      return (
        <div className="mt-2 pt-1.5 flex flex-col items-center">
          <div className="flex items-stretch gap-[1.5px] h-6" aria-hidden="true">
            {bars.map((w, idx) => (
              <span
                key={idx}
                style={{
                  width: `${w}px`,
                  backgroundColor: idx % 2 === 0 ? textColor : 'transparent',
                }}
                className="block h-full"
              />
            ))}
          </div>
          <span className="font-mono tabular-nums text-[8px] tracking-widest mt-0.5 opacity-75">
            {voter.voterNo}
          </span>
        </div>
      );
    };

    const renderCenterBlock = (boxed = true) => {
      const centerName = voter.pollingCenter || candidate.pollingCenterDefault || '—';
      if (!design.showCenterBox) {
        return (
          <div className="mt-2 pt-1.5 border-t border-dashed border-[#9CA3AF] text-center">
            <span className="text-[9.5px] font-semibold">
              {L.center}: {centerName}
              {voter.boothNo ? ` (${formatNum(voter.boothNo, lang)})` : ''}
            </span>
          </div>
        );
      }

      return (
        <div
          className={`mt-2 text-center ${
            boxed ? 'px-2 py-1.5 border rounded' : 'pt-1.5 border-t border-dashed border-[#6B7280]'
          }`}
          style={
            boxed
              ? {
                  borderColor: monochrome ? '#111827' : `${primary}40`,
                  backgroundColor: monochrome ? '#f9fafb' : `${primary}0A`,
                }
              : undefined
          }
        >
          <div className={`${isThermal ? 'text-[8.5px]' : 'text-[10px]'}`} style={{ color: mutedColor }}>
            {L.center}
            {voter.boothNo ? ` · ${L.booth}: ${formatNum(voter.boothNo, lang)}` : ''}
          </div>
          <div className={`${isThermal ? 'text-[10.5px]' : 'text-[12px]'} font-bold leading-snug mt-0.5`}>
            {centerName}
          </div>
          {design.showElectionDate && candidate.electionDate && (
            <div className="text-[8.5px] mt-0.5" style={{ color: mutedColor }}>
              {L.voteDate}: {candidate.electionDate}
            </div>
          )}
        </div>
      );
    };

    const renderFooter = () => {
      const showNote = Boolean(design.customFooterNote);
      const showBrand = !brand.hidePoweredBy;
      if (!showNote && !showBrand && !design.showCutLine) return null;
      return (
        <>
          {candidate.showSloganOnSlip && candidate.slogan && (
            <div className="mt-2 pt-1.5 border-t border-[#E5E7EB] text-center">
              <p
                style={{ color: monochrome ? '#111827' : primary }}
                className={`${isThermal ? 'text-[9px]' : 'text-[10.5px]'} font-semibold leading-snug`}
              >
                {candidate.slogan}
              </p>
            </div>
          )}
          {showNote && (
            <div
              className="mt-1.5 text-center text-[8.5px] font-medium"
              style={{ color: accent }}
            >
              {design.customFooterNote}
            </div>
          )}
          {renderBarcode()}
          {showBrand && (
            <div
              className="mt-2 pt-1 border-t border-dashed border-[#CBD5E1] flex items-center justify-between text-[7.5px]"
              style={{ color: mutedColor }}
            >
              <span className="truncate">{brand.appName}</span>
              <span className="font-mono truncate ml-2">
                {brand.customDomain || brand.supportPhone}
              </span>
            </div>
          )}
          {design.showCutLine && isThermal && (
            <div className="mt-1.5 text-center text-[7px] font-mono tracking-widest opacity-45">
              - - - - {L.stubCut} - - - -
            </div>
          )}
        </>
      );
    };

    const detailRows: Array<{ label: string; value: string; bold?: boolean; mono?: boolean }> = [
      { label: L.name, value: voter.name, bold: true },
      ...(candidate.showParentsOnSlip && voter.fatherOrHusband
        ? [{ label: L.father, value: voter.fatherOrHusband }]
        : []),
      ...(candidate.showParentsOnSlip && voter.motherName && tpl !== 'compact'
        ? [{ label: L.mother, value: voter.motherName }]
        : []),
      {
        label: L.gender,
        value: `${getGenderLabel(voter.gender, lang)}${
          voter.age > 0 ? ` · ${formatNum(voter.age, lang)}` : ''
        }`,
      },
      ...(candidate.showDobOnSlip && voter.dob
        ? [{ label: L.dob, value: formatNum(voter.dob, lang), mono: true }]
        : []),
      ...(design.showProfession && voter.profession
        ? [{ label: L.profession, value: voter.profession }]
        : []),
      {
        label: `${L.ward} / ${L.area}`,
        value: `${L.ward} ${formatNum(voter.ward, lang)} · ${voter.area}`,
        bold: true,
      },
      ...(candidate.showAddressOnSlip && voter.holdingAddress
        ? [{ label: L.address, value: voter.holdingAddress }]
        : []),
    ];

    const renderKeyValueRows = () => (
      <div className={`space-y-1 leading-snug ${scaleClass}`}>
        {detailRows.map((row) => (
          <div key={row.label} className="flex justify-between gap-2">
            <span className="shrink-0" style={{ color: mutedColor }}>
              {row.label}:
            </span>
            <span
              className={`text-right ${row.bold ? 'font-bold' : 'font-medium'} ${
                row.mono ? 'font-mono tabular-nums text-[0.92em]' : ''
              }`}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>
    );

    const renderSerialBox = (inverted = false) => (
      <div
        style={{
          borderColor: monochrome ? '#111827' : `${primary}55`,
          backgroundColor: inverted
            ? primary
            : monochrome
            ? '#f9fafb'
            : `${primary}0D`,
          color: inverted ? '#ffffff' : textColor,
        }}
        className="grid grid-cols-[64px_1fr] gap-2 border rounded-md px-2 py-1.5 mb-2"
      >
        <div
          className="pr-1.5 border-r"
          style={{ borderColor: inverted ? 'rgba(255,255,255,0.35)' : '#9CA3AF' }}
        >
          <div className="text-[8.5px] opacity-80 leading-none">{L.serial}</div>
          <div className="font-mono tabular-nums text-[15px] font-bold leading-tight mt-0.5">
            {formatNum(voter.serialNo, lang)}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[8.5px] opacity-80 leading-none">{L.voterNo}</div>
          <div className="font-mono tabular-nums text-[12px] font-bold leading-tight mt-0.5 truncate">
            {formatNum(voter.voterNo, lang)}
          </div>
        </div>
      </div>
    );

    const renderCandidateHeader = (inverted = false) => {
      const align = design.headerAlign;
      if (align === 'center') {
        return (
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              {renderPhoto()}
              {renderSymbol(inverted)}
            </div>
            <p className={`${isThermal ? 'text-[9px]' : 'text-[10.5px]'} opacity-80 leading-tight`}>
              {candidate.areaTitle || brand.appName}
            </p>
            <h3 className={`${isThermal ? 'text-[13.5px]' : 'text-[16px]'} font-bold leading-snug mt-0.5`}>
              {candidate.name}
            </h3>
            <p
              className={`${isThermal ? 'text-[9.5px]' : 'text-[11.5px]'} font-semibold mt-0.5`}
              style={{ color: inverted ? '#f3f4f6' : primary }}
            >
              {candidate.designation}
            </p>
          </div>
        );
      }

      if (align === 'left') {
        return (
          <div className="flex items-center gap-2.5">
            {renderPhoto()}
            <div className="flex-1 min-w-0">
              <p className={`${isThermal ? 'text-[8.5px]' : 'text-[10px]'} opacity-80 truncate`}>
                {candidate.areaTitle || brand.appName}
              </p>
              <h3 className={`${isThermal ? 'text-[13px]' : 'text-[15.5px]'} font-bold leading-snug truncate`}>
                {candidate.name}
              </h3>
              <p
                className={`${isThermal ? 'text-[9.5px]' : 'text-[11px]'} font-semibold truncate`}
                style={{ color: inverted ? '#f3f4f6' : primary }}
              >
                {candidate.designation}
              </p>
            </div>
            {renderSymbol(inverted)}
          </div>
        );
      }

      return (
        <div className="flex items-center justify-between gap-2">
          {renderPhoto()}
          <div className="flex-1 min-w-0 text-center">
            <p className={`${isThermal ? 'text-[8.5px]' : 'text-[10.5px]'} opacity-80 leading-tight truncate`}>
              {candidate.areaTitle || brand.appName}
            </p>
            <h3 className={`${isThermal ? 'text-[13px]' : 'text-[15.5px]'} font-bold leading-snug mt-0.5`}>
              {candidate.name}
            </h3>
            <p
              className={`${isThermal ? 'text-[9.5px]' : 'text-[11.5px]'} font-semibold leading-tight mt-0.5`}
              style={{ color: inverted ? '#f3f4f6' : primary }}
            >
              {candidate.designation}
            </p>
          </div>
          {renderSymbol(inverted)}
        </div>
      );
    };

    const outerStyle: React.CSSProperties = {
      width: isThermal ? '252px' : '100%',
      backgroundColor: cardBg,
      color: textColor,
      border: borderCss,
      borderRadius: `${radiusPx}px`,
    };

    // === DESIGN 1: HERITAGE FRAME ===
    if (tpl === 'heritage') {
      return (
        <div
          ref={ref}
          style={outerStyle}
          className={`${isThermal ? 'pos-58mm-slip p-2.5' : 'a4-slip-card p-3.5'} select-none overflow-hidden`}
        >
          <div
            className="text-center py-1 mb-2.5 border-y"
            style={{
              borderColor: primary,
              color: primary,
            }}
          >
            <span className="text-[10px] font-bold tracking-wide">{L.slipTitle}</span>
          </div>
          {renderCandidateHeader(false)}
          <div className="my-2.5 h-[1px] w-full" style={{ backgroundColor: `${primary}55` }} />
          {renderSerialBox(false)}
          {renderKeyValueRows()}
          {renderCenterBlock(true)}
          {renderFooter()}
        </div>
      );
    }

    // === DESIGN 2: BALLOT TICKET (TWO-PART PERFORATED STUB) ===
    if (tpl === 'ticket') {
      return (
        <div
          ref={ref}
          style={outerStyle}
          className={`${isThermal ? 'pos-58mm-slip' : 'a4-slip-card'} select-none overflow-hidden`}
        >
          {/* Top Stub: Candidate & Giant Serial */}
          <div
            className={`${isThermal ? 'p-2.5' : 'p-3.5'} text-white`}
            style={{ backgroundColor: primary }}
          >
            <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-white/25">
              <span className="text-[9px] font-semibold tracking-wide uppercase">
                {L.slipTitle}
              </span>
              <span className="font-mono tabular-nums text-[12px] font-bold">
                #{formatNum(voter.serialNo, lang)}
              </span>
            </div>
            {renderCandidateHeader(true)}
          </div>

          {/* Perforated Tear Divider */}
          <div className="relative flex items-center py-0.5 bg-white/80">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EEF0F4] -ml-1.5 border border-[#CBD5E1] shrink-0" />
            <div className="flex-1 border-t-2 border-dashed border-[#9CA3AF] mx-1" />
            <span className="text-[7px] font-mono text-[#6B7280] uppercase px-1">
              {L.stubCut}
            </span>
            <div className="flex-1 border-t-2 border-dashed border-[#9CA3AF] mx-1" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#EEF0F4] -mr-1.5 border border-[#CBD5E1] shrink-0" />
          </div>

          {/* Bottom Stub: Voter Registry */}
          <div className={isThermal ? 'p-2.5 pt-1.5' : 'p-3.5 pt-2'}>
            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums pb-1.5 mb-1.5 border-b border-[#E5E7EB]">
              <span style={{ color: mutedColor }}>{L.voterNo}</span>
              <span className="font-bold">{formatNum(voter.voterNo, lang)}</span>
            </div>
            {renderKeyValueRows()}
            {renderCenterBlock(false)}
            {renderFooter()}
          </div>
        </div>
      );
    }

    // === DESIGN 3: PORTRAIT SPOTLIGHT ===
    if (tpl === 'spotlight') {
      return (
        <div
          ref={ref}
          style={outerStyle}
          className={`${isThermal ? 'pos-58mm-slip p-3' : 'a4-slip-card p-4'} select-none overflow-hidden`}
        >
          <div className="text-center mb-2">
            <span
              className="text-[9.5px] font-bold tracking-wide"
              style={{ color: accent }}
            >
              {L.slipTitle}
            </span>
          </div>
          <div className="flex flex-col items-center text-center pb-2.5 mb-2.5 border-b" style={{ borderColor: `${primary}35` }}>
            <div className="flex items-center justify-center gap-3 mb-2">
              {renderPhoto('ring-2 ring-offset-1 ring-[#111827]/15')}
              {renderSymbol(false)}
            </div>
            <h3 className={`${isThermal ? 'text-[14px]' : 'text-[17px]'} font-bold leading-snug`}>
              {candidate.name}
            </h3>
            <p className={`${isThermal ? 'text-[9.5px]' : 'text-[11.5px]'} font-semibold`} style={{ color: primary }}>
              {candidate.designation}
            </p>
            {candidate.areaTitle && (
              <p className="text-[9px] mt-0.5" style={{ color: mutedColor }}>
                {candidate.areaTitle}
              </p>
            )}
          </div>
          <div className="text-center mb-2 pb-1.5 border-b border-dashed border-[#CBD5E1]">
            <div className="text-[8.5px]" style={{ color: mutedColor }}>
              {L.serial} {formatNum(voter.serialNo, lang)} · {L.voterNo}
            </div>
            <div className="font-mono tabular-nums text-[13px] font-bold">
              {formatNum(voter.voterNo, lang)}
            </div>
          </div>
          {renderKeyValueRows()}
          {renderCenterBlock(true)}
          {renderFooter()}
        </div>
      );
    }

    // === DESIGN 4: MINIMAL LEDGER (SWISS HAIRLINE GRID) ===
    if (tpl === 'minimal') {
      const gridColor = monochrome ? '#111827' : '#cbd5e1';
      return (
        <div
          ref={ref}
          style={outerStyle}
          className={`${isThermal ? 'pos-58mm-slip p-2' : 'a4-slip-card p-3'} select-none overflow-hidden`}
        >
          <div className="pb-2 mb-2 border-b-2" style={{ borderColor: textColor }}>
            {renderCandidateHeader(false)}
          </div>

          <div
            className={`border ${scaleClass}`}
            style={{ borderColor: gridColor }}
          >
            <div className="grid grid-cols-2 border-b" style={{ borderColor: gridColor }}>
              <div className="px-2 py-1 border-r" style={{ borderColor: gridColor }}>
                <div className="text-[8px] uppercase" style={{ color: mutedColor }}>{L.serial}</div>
                <div className="font-mono tabular-nums font-bold text-[12px]">
                  {formatNum(voter.serialNo, lang)}
                </div>
              </div>
              <div className="px-2 py-1">
                <div className="text-[8px] uppercase" style={{ color: mutedColor }}>{L.voterNo}</div>
                <div className="font-mono tabular-nums font-bold text-[10.5px] truncate">
                  {formatNum(voter.voterNo, lang)}
                </div>
              </div>
            </div>

            {detailRows.map((row, idx) => (
              <div
                key={row.label}
                className={`grid grid-cols-[74px_1fr] ${
                  idx < detailRows.length - 1 ? 'border-b' : ''
                }`}
                style={{ borderColor: gridColor }}
              >
                <div
                  className="px-1.5 py-1 border-r text-[0.88em]"
                  style={{ borderColor: gridColor, color: mutedColor }}
                >
                  {row.label}
                </div>
                <div
                  className={`px-2 py-1 ${row.bold ? 'font-bold' : ''} ${
                    row.mono ? 'font-mono tabular-nums' : ''
                  }`}
                >
                  {row.value}
                </div>
              </div>
            ))}
          </div>

          {renderCenterBlock(true)}
          {renderFooter()}
        </div>
      );
    }

    // === DESIGN 5: RIBBON BANNER ===
    if (tpl === 'ribbon') {
      return (
        <div
          ref={ref}
          style={outerStyle}
          className={`${isThermal ? 'pos-58mm-slip' : 'a4-slip-card'} select-none overflow-hidden`}
        >
          {/* Top Accent Ribbon Strip */}
          <div
            className="flex items-center justify-between px-3 py-1.5 text-white text-[9.5px] font-bold"
            style={{ backgroundColor: accent }}
          >
            <span className="truncate">{L.slipTitle}</span>
            {candidate.showSymbolOnSlip && (
              <span className="shrink-0 ml-2">
                {L.symbol}: {candidate.symbolName}
              </span>
            )}
          </div>
          <div className={isThermal ? 'p-2.5' : 'p-3.5'}>
            <div className="pb-2.5 mb-2.5 border-b border-[#D1D5DB]">
              {renderCandidateHeader(false)}
            </div>
            {renderSerialBox(true)}
            {renderKeyValueRows()}
            {renderCenterBlock(true)}
            {renderFooter()}
          </div>
        </div>
      );
    }

    // === DESIGN 6: MODERN BAND ===
    if (tpl === 'modern') {
      return (
        <div
          ref={ref}
          style={outerStyle}
          className={`${isThermal ? 'pos-58mm-slip' : 'a4-slip-card'} select-none overflow-hidden`}
        >
          <div
            className={isThermal ? 'p-2.5 text-white' : 'px-3.5 py-3 text-white'}
            style={{ backgroundColor: primary }}
          >
            {renderCandidateHeader(true)}
          </div>
          <div className={isThermal ? 'p-2.5' : 'px-3.5 pb-3.5 pt-2.5'}>
            <div className="flex items-center justify-between text-[9.5px] font-semibold pb-1.5 mb-1.5 border-b border-dashed border-[#9CA3AF]">
              <span>{L.slipTitle}</span>
              {candidate.showSymbolOnSlip && (
                <span style={{ color: accent }}>
                  {L.symbol}: {candidate.symbolName}
                </span>
              )}
            </div>
            {renderSerialBox(false)}
            {renderKeyValueRows()}
            {renderCenterBlock(true)}
            {renderFooter()}
          </div>
        </div>
      );
    }

    // === DESIGN 7: COMPACT 58MM THERMAL ===
    if (tpl === 'compact') {
      return (
        <div
          ref={ref}
          style={outerStyle}
          className={`${isThermal ? 'pos-58mm-slip p-2' : 'a4-slip-card p-3'} select-none overflow-hidden`}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-dashed border-[#111827]">
            <div className="min-w-0">
              <div className="text-[12px] font-bold leading-tight truncate">{candidate.name}</div>
              <div className="text-[8.5px] leading-tight truncate" style={{ color: primary }}>
                {candidate.designation}
                {candidate.showSymbolOnSlip ? ` · ${candidate.symbolName}` : ''}
              </div>
            </div>
            {candidate.showSymbolOnSlip && (
              <div className="shrink-0 w-8 h-8 border border-[#111827]/40 rounded flex items-center justify-center bg-white">
                {candidate.customSymbolUrl ? (
                  <img src={candidate.customSymbolUrl} alt={candidate.symbolName} className="w-6 h-6 object-contain" />
                ) : (
                  <ElectionSymbolSvg symbolKey={candidate.symbolKey} className="w-5 h-5" />
                )}
              </div>
            )}
          </div>

          <div className="flex items-baseline justify-between font-mono tabular-nums pb-1 mb-1 border-b border-[#D1D5DB]">
            <span className="text-[11px] font-bold">
              #{formatNum(voter.serialNo, lang)}
            </span>
            <span className="text-[10.5px] font-bold">
              {formatNum(voter.voterNo, lang)}
            </span>
          </div>

          {renderKeyValueRows()}
          {renderCenterBlock(false)}
          {renderFooter()}
        </div>
      );
    }

    // === DESIGN 8: CLASSIC CIVIC (DEFAULT) ===
    return (
      <div
        ref={ref}
        style={outerStyle}
        className={`${isThermal ? 'pos-58mm-slip p-2.5' : 'a4-slip-card p-3.5'} select-none overflow-hidden`}
      >
        <div className="pb-2 mb-2 border-b-2" style={{ borderBottomColor: primary }}>
          {renderCandidateHeader(false)}
        </div>
        <div className="flex items-center justify-between text-[9.5px] font-semibold pb-1.5 mb-1.5 border-b border-dashed border-[#9CA3AF]">
          <span>{L.slipTitle}</span>
          {candidate.showSymbolOnSlip && (
            <span style={{ color: accent }}>
              {L.symbol}: {candidate.symbolName}
            </span>
          )}
        </div>
        {renderSerialBox(false)}
        {renderKeyValueRows()}
        {renderCenterBlock(false)}
        {renderFooter()}
      </div>
    );
  },
);
