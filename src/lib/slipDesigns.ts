import { FIELD_LIMITS, SlipDesignConfig, SlipTemplate } from '../types';

export interface SlipTemplateMeta {
  id: SlipTemplate;
  nameBn: string;
  nameEn: string;
  descBn: string;
  descEn: string;
  defaults: Partial<SlipDesignConfig>;
}

export const SLIP_BG_PRESETS = [
  { id: 'white', labelBn: 'সাদা', labelEn: 'Pure White', color: '#ffffff' },
  { id: 'cream', labelBn: 'ক্রিম', labelEn: 'Warm Ivory', color: '#fffdf5' },
  { id: 'mint', labelBn: 'হালকা সবুজ', labelEn: 'Soft Mint', color: '#f4faf7' },
  { id: 'sky', labelBn: 'হালকা নীল', labelEn: 'Soft Sky', color: '#f4f8fc' },
  { id: 'sand', labelBn: 'হালকা বালু', labelEn: 'Parchment', color: '#faf8f5' },
] as const;

export const SLIP_HEADER_PRESETS = [
  { id: 'brand', labelBn: 'ব্র্যান্ড কালার', labelEn: 'Brand', color: '' },
  { id: 'ink', labelBn: 'কালো', labelEn: 'Ink', color: '#111827' },
  { id: 'forest', labelBn: 'সবুজ', labelEn: 'Forest', color: '#0f5c4d' },
  { id: 'navy', labelBn: 'নেভি', labelEn: 'Navy', color: '#1e3a8a' },
  { id: 'crimson', labelBn: 'ক্রিমসন', labelEn: 'Crimson', color: '#9f1239' },
  { id: 'teal', labelBn: 'টিল', labelEn: 'Teal', color: '#0e7490' },
] as const;

export const SLIP_TEMPLATES: SlipTemplateMeta[] = [
  {
    id: 'classic',
    nameBn: 'ক্লাসিক সিভিক',
    nameEn: 'Classic Civic',
    descBn: 'ভারসাম্যপূর্ণ ঐতিহ্যবাহী স্লিপ',
    descEn: 'Balanced official civic layout',
    defaults: {
      borderStyle: 'solid',
      borderWidth: 1,
      borderRadius: 'sm',
      fontScale: 'md',
      photoShape: 'rounded',
      photoSize: 'md',
      headerAlign: 'split',
      cardBg: '#ffffff',
      showBarcode: false,
      showCutLine: true,
      showElectionDate: true,
      showCenterBox: true,
    },
  },
  {
    id: 'compact',
    nameBn: 'কমপ্যাক্ট 58mm',
    nameEn: 'Compact 58mm',
    descBn: 'কাগজ সাশ্রয়ী থার্মাল রিসিট',
    descEn: 'Paper-saving thermal roll layout',
    defaults: {
      borderStyle: 'dashed',
      borderWidth: 1,
      borderRadius: 'none',
      fontScale: 'sm',
      photoShape: 'square',
      photoSize: 'sm',
      headerAlign: 'split',
      cardBg: '#ffffff',
      showBarcode: true,
      showCutLine: true,
      showElectionDate: true,
      showCenterBox: true,
    },
  },
  {
    id: 'modern',
    nameBn: 'মডার্ন ব্যান্ড',
    nameEn: 'Modern Band',
    descBn: 'পূর্ণ রঙিন হেডার ব্যানার কার্ড',
    descEn: 'Bold colored header banner card',
    defaults: {
      borderStyle: 'solid',
      borderWidth: 1,
      borderRadius: 'md',
      fontScale: 'md',
      photoShape: 'rounded',
      photoSize: 'md',
      headerAlign: 'split',
      cardBg: '#ffffff',
      showBarcode: false,
      showCutLine: false,
      showElectionDate: true,
      showCenterBox: true,
    },
  },
  {
    id: 'heritage',
    nameBn: 'হেরিটেজ ফ্রেম',
    nameEn: 'Heritage Frame',
    descBn: 'ডাবল-লাইন আনুষ্ঠানিক নির্বাচনী ফ্রেম',
    descEn: 'Double-border formal ballot card',
    defaults: {
      borderStyle: 'double',
      borderWidth: 3,
      borderRadius: 'none',
      fontScale: 'md',
      photoShape: 'square',
      photoSize: 'md',
      headerAlign: 'center',
      cardBg: '#fffdf5',
      showBarcode: false,
      showCutLine: false,
      showElectionDate: true,
      showCenterBox: true,
    },
  },
  {
    id: 'ticket',
    nameBn: 'ব্যালট টিকেট',
    nameEn: 'Ballot Ticket',
    descBn: 'কাট-লাইনযুক্ত দুই অংশের স্টাব টিকেট',
    descEn: 'Perforated two-part tear-off ticket',
    defaults: {
      borderStyle: 'dashed',
      borderWidth: 2,
      borderRadius: 'sm',
      fontScale: 'md',
      photoShape: 'circle',
      photoSize: 'sm',
      headerAlign: 'split',
      cardBg: '#ffffff',
      showBarcode: true,
      showCutLine: true,
      showElectionDate: true,
      showCenterBox: true,
    },
  },
  {
    id: 'spotlight',
    nameBn: 'পোর্ট্রেট স্পটলাইট',
    nameEn: 'Portrait Spotlight',
    descBn: 'বড় প্রার্থীর ছবি ও প্রতীক কেন্দ্রিক',
    descEn: 'Candidate photo & emblem focused',
    defaults: {
      borderStyle: 'solid',
      borderWidth: 1,
      borderRadius: 'md',
      fontScale: 'md',
      photoShape: 'circle',
      photoSize: 'lg',
      headerAlign: 'center',
      cardBg: '#ffffff',
      showBarcode: false,
      showCutLine: false,
      showElectionDate: true,
      showCenterBox: true,
    },
  },
  {
    id: 'minimal',
    nameBn: 'মিনিমাল লেজার',
    nameEn: 'Minimal Ledger',
    descBn: 'ছকবদ্ধ গ্রিড টেবিল ও স্পষ্ট তথ্য',
    descEn: 'Crisp hairline grid registry slip',
    defaults: {
      borderStyle: 'solid',
      borderWidth: 1,
      borderRadius: 'none',
      fontScale: 'sm',
      photoShape: 'square',
      photoSize: 'sm',
      headerAlign: 'left',
      cardBg: '#ffffff',
      showBarcode: true,
      showCutLine: true,
      showElectionDate: true,
      showCenterBox: true,
    },
  },
  {
    id: 'ribbon',
    nameBn: 'রিবন কার্ড',
    nameEn: 'Ribbon Banner',
    descBn: 'উপরে কর্নার ব্যাজ ও উজ্জ্বল সিরিয়াল বক্স',
    descEn: 'Editorial banner with highlight serial',
    defaults: {
      borderStyle: 'solid',
      borderWidth: 2,
      borderRadius: 'md',
      fontScale: 'md',
      photoShape: 'circle',
      photoSize: 'md',
      headerAlign: 'split',
      cardBg: '#f4faf7',
      showBarcode: false,
      showCutLine: false,
      showElectionDate: true,
      showCenterBox: true,
    },
  },
];

export const DEFAULT_SLIP_DESIGN: SlipDesignConfig = {
  headerColor: '',
  accentColor: '',
  cardBg: '#ffffff',
  textColor: '#111827',
  borderStyle: 'solid',
  borderWidth: 1,
  borderRadius: 'sm',
  fontScale: 'md',
  photoShape: 'rounded',
  photoSize: 'md',
  headerAlign: 'split',
  customTitle: '',
  customFooterNote: '',
  showBarcode: false,
  showCutLine: true,
  showElectionDate: true,
  showCenterBox: true,
  showProfession: false,
};

export function resolveSlipDesign(
  template: SlipTemplate,
  override?: Partial<SlipDesignConfig>,
): SlipDesignConfig {
  const meta = SLIP_TEMPLATES.find((t) => t.id === template) || SLIP_TEMPLATES[0];
  return {
    ...DEFAULT_SLIP_DESIGN,
    ...meta.defaults,
    ...(override || {}),
  };
}

export function sanitizeSlipDesign(
  design?: Partial<SlipDesignConfig>,
): SlipDesignConfig {
  const d = { ...DEFAULT_SLIP_DESIGN, ...(design || {}) };
  const safeHexOrEmpty = (val: string) =>
    val && FIELD_LIMITS.hexPattern.test(val) ? val : '';
  const safeHex = (val: string, fallback: string) =>
    val && FIELD_LIMITS.hexPattern.test(val) ? val : fallback;

  return {
    headerColor: safeHexOrEmpty(d.headerColor),
    accentColor: safeHexOrEmpty(d.accentColor),
    cardBg: safeHex(d.cardBg, '#ffffff'),
    textColor: safeHex(d.textColor, '#111827'),
    borderStyle:
      d.borderStyle === 'dashed' || d.borderStyle === 'double' || d.borderStyle === 'none'
        ? d.borderStyle
        : 'solid',
    borderWidth: d.borderWidth === 2 || d.borderWidth === 3 ? d.borderWidth : 1,
    borderRadius: d.borderRadius === 'none' || d.borderRadius === 'md' ? d.borderRadius : 'sm',
    fontScale: d.fontScale === 'sm' || d.fontScale === 'lg' ? d.fontScale : 'md',
    photoShape:
      d.photoShape === 'circle' || d.photoShape === 'square' ? d.photoShape : 'rounded',
    photoSize: d.photoSize === 'sm' || d.photoSize === 'lg' ? d.photoSize : 'md',
    headerAlign:
      d.headerAlign === 'center' || d.headerAlign === 'left' ? d.headerAlign : 'split',
    customTitle: (d.customTitle || '').trim().slice(0, FIELD_LIMITS.slipTitleMax),
    customFooterNote: (d.customFooterNote || '').trim().slice(0, FIELD_LIMITS.slipFooterNoteMax),
    showBarcode: Boolean(d.showBarcode),
    showCutLine: Boolean(d.showCutLine),
    showElectionDate: Boolean(d.showElectionDate),
    showCenterBox: Boolean(d.showCenterBox),
    showProfession: Boolean(d.showProfession),
  };
}

/** Deterministic crisp barcode bars derived from voter number & serial for thermal receipts */
export function buildBarcodeBars(seed: string): number[] {
  const input = seed || '1001';
  const bars: number[] = [2, 1, 2];
  for (let i = 0; i < 26; i++) {
    const code = input.charCodeAt(i % input.length) + i * 7;
    bars.push((code % 3) + 1);
  }
  bars.push(2, 1, 2);
  return bars;
}
