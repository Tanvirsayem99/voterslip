export type Language = 'bn' | 'en';

export type ElectionType = 'chairman' | 'member' | 'reserved_member' | 'councilor';

export type Gender = 'male' | 'female' | 'other';

export type SlipTemplate =
  | 'classic'
  | 'compact'
  | 'modern'
  | 'heritage'
  | 'ticket'
  | 'spotlight'
  | 'minimal'
  | 'ribbon';

export type PrintMode = 'pos58' | 'pdf58' | 'pdfA4' | 'printA4';

export type NavSection =
  | 'overview'
  | 'voters'
  | 'slips'
  | 'candidate'
  | 'analytics'
  | 'branding'
  | 'users';

export interface SpreadsheetInfo {
  id: string;
  title: string;
  url: string;
}

export interface MasterSheetStatus {
  spreadsheet: SpreadsheetInfo | null;
  publicReadable: boolean;
  source: 'env' | 'runtime' | 'none';
  updatedAt: string | null;
}

export interface AppUser {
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

export interface PublicMetaResponse {
  configured: boolean;
  publicReadable: boolean;
  brandMeta: {
    appName: string;
    tagline: string;
    customDomain: string;
    primaryColor: string;
    accentColor: string;
    logoType: 'icon' | 'custom';
    logoIcon: string;
    logoUrl: string;
    footerText: string;
    defaultLanguage: Language;
  } | null;
}

export interface AuthSessionResponse {
  user: AppUser;
  isOwner: boolean;
  ownerHint: string;
}

export interface ViewerWorkspaceResponse {
  configured: boolean;
  publicReadable: boolean;
  me: AppUser;
  spreadsheet: SpreadsheetInfo | null;
  brand: WorkspaceBrand | null;
  candidates: CandidateProfile[];
  voters: Voter[];
  printLogs: PrintLog[];
  lastSyncedAt: string | null;
  message?: string;
}

export interface PublicWorkspaceResponse {
  configured: boolean;
  publicReadable: boolean;
  spreadsheet: SpreadsheetInfo | null;
  brand: WorkspaceBrand | null;
  candidates: CandidateProfile[];
  voters: Voter[];
  printLogs: PrintLog[];
  lastSyncedAt: string | null;
  message?: string;
}

export interface AuthMeResponse {
  email: string;
  displayName?: string;
  photoUrl?: string;
  emailVerified: boolean;
  isOwner: boolean;
  authType?: 'oauth_access_token' | 'firebase_id_token';
  ownerHint: string;
}

/** Limits synchronized with NestJS backend DTOs and Google Sheets cell limits */
export const FIELD_LIMITS = {
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  hexPattern: /^#[0-9a-fA-F]{6}$/,
  appNameMax: 80,
  taglineMax: 160,
  customDomainMax: 120,
  themePresetMax: 40,
  logoIconMax: 40,
  imageDataMax: 45000,
  supportPhoneMax: 40,
  supportEmailMax: 120,
  footerTextMax: 160,
  candidateNameMax: 100,
  designationMax: 100,
  areaTitleMax: 120,
  wardNoMax: 40,
  symbolKeyMax: 40,
  symbolNameMax: 60,
  electionDateMax: 60,
  pollingCenterDefaultMax: 160,
  sloganMax: 200,
  slipTitleMax: 80,
  slipFooterNoteMax: 120,
  voterNoMax: 40,
  voterNameMax: 120,
  fatherOrHusbandMax: 120,
  motherNameMax: 120,
  dobMax: 30,
  professionMax: 80,
  wardMax: 40,
  areaMax: 120,
  holdingAddressMax: 200,
  pollingCenterMax: 180,
  boothNoMax: 40,
  phoneMax: 30,
  notesMax: 300,
  summaryLabelMax: 160,
} as const;

export type SlipBorderStyle = 'solid' | 'dashed' | 'double' | 'none';
export type SlipPhotoShape = 'rounded' | 'circle' | 'square';
export type SlipSizeScale = 'sm' | 'md' | 'lg';
export type SlipHeaderAlign = 'split' | 'center' | 'left';
export type SlipRadius = 'none' | 'sm' | 'md';

export interface SlipDesignConfig {
  /** Empty string inherits brand.primaryColor */
  headerColor: string;
  /** Empty string inherits brand.accentColor */
  accentColor: string;
  cardBg: string;
  textColor: string;
  borderStyle: SlipBorderStyle;
  borderWidth: 1 | 2 | 3;
  borderRadius: SlipRadius;
  fontScale: SlipSizeScale;
  photoShape: SlipPhotoShape;
  photoSize: SlipSizeScale;
  headerAlign: SlipHeaderAlign;
  customTitle: string;
  customFooterNote: string;
  showBarcode: boolean;
  showCutLine: boolean;
  showElectionDate: boolean;
  showCenterBox: boolean;
  showProfession: boolean;
}

export interface WorkspaceBrand {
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
  defaultLanguage: Language;
  createdAt: string;
  updatedAt: string;
}

export interface CandidateProfile {
  id: string;
  ownerId: string;
  name: string;
  designation: string;
  electionType: ElectionType;
  areaTitle: string;
  wardNo: string;
  symbolKey: string;
  symbolName: string;
  customSymbolUrl: string;
  photoUrl: string;
  electionDate: string;
  pollingCenterDefault: string;
  slogan: string;
  slipTemplate: SlipTemplate;
  slipDesign?: SlipDesignConfig;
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

export interface Voter {
  id: string;
  ownerId: string;
  serialNo: number;
  voterNo: string;
  name: string;
  fatherOrHusband: string;
  motherName: string;
  gender: Gender;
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

export interface PrintLog {
  id: string;
  ownerId: string;
  candidateId: string;
  mode: PrintMode;
  voterCount: number;
  summaryLabel: string;
  createdAt: string;
}

export interface ThemePreset {
  id: string;
  nameBn: string;
  nameEn: string;
  primaryColor: string;
  accentColor: string;
  descriptionBn: string;
  descriptionEn: string;
}
