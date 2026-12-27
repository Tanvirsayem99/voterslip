import { BadRequestException } from '@nestjs/common';

export const SPREADSHEET_ID_REGEX = /^[a-zA-Z0-9_-]{10,120}$/;
export const ENTITY_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

/** Google Sheets enforces a 50,000-character limit per cell */
export const SHEET_CELL_MAX = 45000;

export function assertSpreadsheetId(id: string | undefined): string {
  const clean = (id ?? '').trim();
  if (!SPREADSHEET_ID_REGEX.test(clean)) {
    throw new BadRequestException('Invalid Google Spreadsheet ID format.');
  }
  return clean;
}

export function assertEntityId(id: string | undefined): string {
  const clean = (id ?? '').trim();
  if (!ENTITY_ID_REGEX.test(clean)) {
    throw new BadRequestException('Invalid record ID format.');
  }
  return clean;
}

export function clampStr(val: unknown, max: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, max);
}

export function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function clampBool(val: unknown, fallback = false): boolean {
  if (typeof val === 'boolean') return val;
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  return fallback;
}

export function clampHex(val: unknown, fallback: string): string {
  if (typeof val === 'string' && HEX_COLOR_REGEX.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

export function clampImageData(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (trimmed.length > SHEET_CELL_MAX) {
    throw new BadRequestException('Image data exceeds Google Sheets cell size limit (45 KB).');
  }
  if (
    trimmed.startsWith('data:image/jpeg;base64,') ||
    trimmed.startsWith('data:image/png;base64,') ||
    trimmed.startsWith('data:image/webp;base64,') ||
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }
  return '';
}

export function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface SpreadsheetInfo {
  id: string;
  title: string;
  url: string;
}

export interface BrandRecord {
  ownerId: string;
  appName: string;
  tagline: string;
  customDomain: string;
  primaryColor: string;
  accentColor: string;
  themePreset: string;
  logoType: 'icon' | 'custom';
  logoIcon: string;
  logoUrl: string;
  supportPhone: string;
  supportEmail: string;
  footerText: string;
  hidePoweredBy: boolean;
  defaultLanguage: 'bn' | 'en';
  createdAt: string;
  updatedAt: string;
}

export interface SlipDesignRecord {
  headerColor: string;
  accentColor: string;
  cardBg: string;
  textColor: string;
  borderStyle: 'solid' | 'dashed' | 'double' | 'none';
  borderWidth: 1 | 2 | 3;
  borderRadius: 'none' | 'sm' | 'md';
  fontScale: 'sm' | 'md' | 'lg';
  photoShape: 'rounded' | 'circle' | 'square';
  photoSize: 'sm' | 'md' | 'lg';
  headerAlign: 'split' | 'center' | 'left';
  customTitle: string;
  customFooterNote: string;
  showBarcode: boolean;
  showCutLine: boolean;
  showElectionDate: boolean;
  showCenterBox: boolean;
  showProfession: boolean;
}

export interface CandidateRecord {
  id: string;
  ownerId: string;
  name: string;
  designation: string;
  electionType: 'chairman' | 'member' | 'reserved_member' | 'councilor';
  areaTitle: string;
  wardNo: string;
  symbolKey: string;
  symbolName: string;
  customSymbolUrl: string;
  photoUrl: string;
  electionDate: string;
  pollingCenterDefault: string;
  slogan: string;
  slipTemplate:
    | 'classic'
    | 'compact'
    | 'modern'
    | 'heritage'
    | 'ticket'
    | 'spotlight'
    | 'minimal'
    | 'ribbon';
  slipDesign: SlipDesignRecord;
  showPhotoOnSlip: boolean;
  showSymbolOnSlip: boolean;
  showParentsOnSlip: boolean;
  showDobOnSlip: boolean;
  showAddressOnSlip: boolean;
  showSloganOnSlip: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VoterRecord {
  id: string;
  ownerId: string;
  serialNo: number;
  voterNo: string;
  name: string;
  fatherOrHusband: string;
  motherName: string;
  gender: 'male' | 'female' | 'other';
  dob: string;
  age: number;
  profession: string;
  ward: string;
  area: string;
  holdingAddress: string;
  pollingCenter: string;
  boothNo: string;
  phone: string;
  notes: string;
  printCount: number;
  lastPrintedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrintLogRecord {
  id: string;
  ownerId: string;
  candidateId: string;
  mode: 'pos58' | 'pdf58' | 'pdfA4' | 'printA4';
  voterCount: number;
  summaryLabel: string;
  createdAt: string;
}

export interface AppUserRecord {
  email: string;
  displayName: string;
  photoUrl: string;
  role: 'admin' | 'user';
  status: 'active' | 'blocked';
  firstLoginAt: string;
  lastLoginAt: string;
  loginCount: number;
  notes: string;
}

