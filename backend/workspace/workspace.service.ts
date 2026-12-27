import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { isOwnerEmail, setSheetAdminLoader, setSheetAdmins } from '../common/bearer-auth.guard.ts';
import {
  AppUserRecord,
  assertEntityId,
  assertSpreadsheetId,
  BrandRecord,
  CandidateRecord,
  clampBool,
  clampHex,
  clampImageData,
  clampNum,
  clampStr,
  PrintLogRecord,
  safeJsonParse,
  SlipDesignRecord,
  SpreadsheetInfo,
  VoterRecord,
} from '../common/dto.ts';
import { SHEET_TABS, SheetsService, TAB_HEADERS } from '../sheets/sheets.service.ts';

const VALID_ELECTION_TYPES = new Set([
  'chairman',
  'member',
  'reserved_member',
  'councilor',
]);
const VALID_TEMPLATES = new Set([
  'classic',
  'compact',
  'modern',
  'heritage',
  'ticket',
  'spotlight',
  'minimal',
  'ribbon',
]);
const VALID_PRINT_MODES = new Set(['pos58', 'pdf58', 'pdfA4', 'printA4']);

const DEFAULT_SLIP_DESIGN: SlipDesignRecord = {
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

function createDefaultBrand(): BrandRecord {
  const now = new Date().toISOString();
  return {
    ownerId: 'sheets-owner',
    appName: 'ভোটার স্লিপ স্টুডিও',
    tagline: 'স্মার্ট ভোটার ব্যবস্থাপনা ও 58mm থার্মাল স্লিপ সফটওয়্যার',
    customDomain: 'app.voterslip.bd',
    primaryColor: '#0f5c4d',
    accentColor: '#b45309',
    themePreset: 'civic-green',
    logoType: 'icon',
    logoIcon: 'ballot',
    logoUrl: '',
    supportPhone: '',
    supportEmail: '',
    footerText: 'সকল অধিকার সংরক্ষিত · নির্বাচনী প্রচারণা ও ভোটার ব্যবস্থাপনা টিম',
    hidePoweredBy: false,
    defaultLanguage: 'bn',
    createdAt: now,
    updatedAt: now,
  };
}

function createInitialCandidate(): CandidateRecord {
  const now = new Date().toISOString();
  return {
    id: 'cand-default-1',
    ownerId: 'sheets-owner',
    name: 'প্রার্থীর নাম লিখুন',
    designation: 'চেয়ারম্যান পদপ্রার্থী',
    electionType: 'chairman',
    areaTitle: 'ইউনিয়ন / পৌরসভা / ওয়ার্ড',
    wardNo: '০১',
    symbolKey: 'pineapple',
    symbolName: 'আনারস',
    customSymbolUrl: '',
    photoUrl: '/src/assets/images/candidate_portrait_male_1798186043566.jpg',
    electionDate: '',
    pollingCenterDefault: '',
    slogan: 'উন্নয়ন, স্বচ্ছতা ও মানুষের সেবায় আপনার মূল্যবান ভোট ও দোয়া প্রার্থী',
    slipTemplate: 'classic',
    slipDesign: { ...DEFAULT_SLIP_DESIGN },
    showPhotoOnSlip: true,
    showSymbolOnSlip: true,
    showParentsOnSlip: true,
    showDobOnSlip: true,
    showAddressOnSlip: true,
    showSloganOnSlip: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
}

interface CachedPublicWorkspace {
  spreadsheetId: string;
  fetchedAt: number;
  data: {
    spreadsheet: SpreadsheetInfo;
    brand: BrandRecord;
    candidates: CandidateRecord[];
    voters: VoterRecord[];
    printLogs: PrintLogRecord[];
    sheetUsers: AppUserRecord[];
    lastSyncedAt: string;
  };
}

const PUBLIC_CACHE_TTL_MS = 15_000;

@Injectable()
export class WorkspaceService {
  private masterSpreadsheet: {
    spreadsheet: SpreadsheetInfo;
    publicReadable: boolean;
    source: 'env' | 'runtime';
    updatedAt: string;
  } | null = null;

  private publicCache: CachedPublicWorkspace | null = null;
  // Runtime registry holding latest Gmail logins (including logins before Admin next syncs to Sheet)
  private userRegistry = new Map<string, AppUserRecord>();
  private dirtyUserEmails = new Set<string>();

  constructor(@Inject(SheetsService) private readonly sheets: SheetsService) {
    setSheetAdminLoader(() => this.loadCachedMasterSheetData());
    const envId = (process.env.MASTER_SPREADSHEET_ID || '').trim();
    if (envId) {
      try {
        const safeId = assertSpreadsheetId(envId);
        this.masterSpreadsheet = {
          spreadsheet: {
            id: safeId,
            title: 'Shared VoterSlip Database',
            url: `https://docs.google.com/spreadsheets/d/${safeId}/edit`,
          },
          publicReadable: false,
          source: 'env',
          updatedAt: new Date().toISOString(),
        };
      } catch {
        // Ignore malformed env ID at boot
      }
    }
  }

  private invalidatePublicCache(spreadsheetId?: string) {
    if (!spreadsheetId || this.publicCache?.spreadsheetId === spreadsheetId) {
      this.publicCache = null;
    }
  }

  private normalizeTabsToWorkspace(
    info: SpreadsheetInfo,
    tabs: Record<keyof typeof SHEET_TABS, string[][]>,
  ) {
    const brand =
      tabs.brand.length >= 2 && tabs.brand[1]?.length
        ? this.rowToBrand(tabs.brand[1])
        : createDefaultBrand();

    const parsedCandidates = tabs.candidates
      .slice(1)
      .filter((r) => Boolean(r[0]) && r[0] !== 'id')
      .map((r) => this.rowToCandidate(r));

    const candidates =
      parsedCandidates.length > 0 ? parsedCandidates : [createInitialCandidate()];

    const voters = tabs.voters
      .slice(1)
      .filter((r) => Boolean(r[0]) && r[0] !== 'id')
      .map((r) => this.rowToVoter(r))
      .sort((a, b) => a.serialNo - b.serialNo);

    const printLogs = tabs.printLogs
      .slice(1)
      .filter((r) => Boolean(r[0]) && r[0] !== 'id')
      .map((r) => this.rowToPrintLog(r))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 30);

    const sheetUsers = this.parseUsersTabRows(tabs.users);

    return { spreadsheet: info, brand, candidates, voters, printLogs, sheetUsers };
  }

  private parseUsersTabRows(rows: string[][]): AppUserRecord[] {
    if (!rows || rows.length < 1) return [];
    const headerFirstCell = (rows[0]?.[0] || '').trim().toLowerCase();
    // Guard against gviz returning the first tab when older sheets don't yet have a Users tab.
    if (headerFirstCell !== 'email') return [];
    // Columns: A = email, D = role, E = status. A blocked admin gets no admin access.
    setSheetAdmins(
      rows
        .slice(1)
        .filter(
          (r) =>
            (r[3] || '').trim().toLowerCase() === 'admin' &&
            (r[4] || '').trim().toLowerCase() !== 'blocked',
        )
        .map((r) => (r[0] || '').trim().toLowerCase()),
    );
    return rows
      .slice(1)
      .filter((r) => Boolean(r[0]) && r[0].includes('@') && r[0].trim().toLowerCase() !== 'email')
      .map((r) => this.rowToUser(r));
  }

  private sanitizeBrand(input: Partial<BrandRecord>, existing?: BrandRecord): BrandRecord {
    const now = new Date().toISOString();
    const logoUrl = clampImageData(input.logoUrl);
    return {
      ownerId: clampStr(input.ownerId, 128, existing?.ownerId || 'sheets-owner'),
      appName: clampStr(input.appName, 80, existing?.appName || 'VoterSlip Studio') || 'VoterSlip Studio',
      tagline: clampStr(input.tagline, 160),
      customDomain: clampStr(input.customDomain, 120),
      primaryColor: clampHex(input.primaryColor, '#0f5c4d'),
      accentColor: clampHex(input.accentColor, '#b45309'),
      themePreset: clampStr(input.themePreset, 40, 'civic-green'),
      logoType: logoUrl ? 'custom' : 'icon',
      logoIcon: clampStr(input.logoIcon, 40, 'ballot'),
      logoUrl,
      supportPhone: clampStr(input.supportPhone, 40),
      supportEmail: clampStr(input.supportEmail, 120),
      footerText: clampStr(input.footerText, 160),
      hidePoweredBy: clampBool(input.hidePoweredBy, false),
      defaultLanguage: input.defaultLanguage === 'en' ? 'en' : 'bn',
      createdAt: existing?.createdAt || clampStr(input.createdAt, 60, now),
      updatedAt: now,
    };
  }

  private sanitizeSlipDesign(raw: Partial<SlipDesignRecord> | undefined): SlipDesignRecord {
    const d = { ...DEFAULT_SLIP_DESIGN, ...(raw || {}) };
    const safeOptHex = (v: unknown) =>
      typeof v === 'string' && v.trim() === '' ? '' : clampHex(v, '');
    return {
      headerColor: safeOptHex(d.headerColor),
      accentColor: safeOptHex(d.accentColor),
      cardBg: clampHex(d.cardBg, '#ffffff'),
      textColor: clampHex(d.textColor, '#111827'),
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
      customTitle: clampStr(d.customTitle, 80),
      customFooterNote: clampStr(d.customFooterNote, 120),
      showBarcode: clampBool(d.showBarcode, false),
      showCutLine: clampBool(d.showCutLine, true),
      showElectionDate: clampBool(d.showElectionDate, true),
      showCenterBox: clampBool(d.showCenterBox, true),
      showProfession: clampBool(d.showProfession, false),
    };
  }

  private sanitizeCandidate(
    id: string,
    input: Partial<CandidateRecord>,
    existing?: CandidateRecord,
  ): CandidateRecord {
    const now = new Date().toISOString();
    const eType = VALID_ELECTION_TYPES.has(String(input.electionType))
      ? (input.electionType as CandidateRecord['electionType'])
      : 'chairman';
    const tpl = VALID_TEMPLATES.has(String(input.slipTemplate))
      ? (input.slipTemplate as CandidateRecord['slipTemplate'])
      : 'classic';

    return {
      id: assertEntityId(id),
      ownerId: clampStr(input.ownerId, 128, existing?.ownerId || 'sheets-owner'),
      name: clampStr(input.name, 100, existing?.name || 'প্রার্থী') || 'প্রার্থী',
      designation: clampStr(input.designation, 100, 'চেয়ারম্যান পদপ্রার্থী'),
      electionType: eType,
      areaTitle: clampStr(input.areaTitle, 120),
      wardNo: clampStr(input.wardNo, 40),
      symbolKey: clampStr(input.symbolKey, 40, 'pineapple'),
      symbolName: clampStr(input.symbolName, 60, 'আনারস'),
      customSymbolUrl: clampImageData(input.customSymbolUrl),
      photoUrl: clampImageData(input.photoUrl),
      electionDate: clampStr(input.electionDate, 60),
      pollingCenterDefault: clampStr(input.pollingCenterDefault, 160),
      slogan: clampStr(input.slogan, 200),
      slipTemplate: tpl,
      slipDesign: this.sanitizeSlipDesign(input.slipDesign),
      showPhotoOnSlip: clampBool(input.showPhotoOnSlip, true),
      showSymbolOnSlip: clampBool(input.showSymbolOnSlip, true),
      showParentsOnSlip: clampBool(input.showParentsOnSlip, true),
      showDobOnSlip: clampBool(input.showDobOnSlip, true),
      showAddressOnSlip: clampBool(input.showAddressOnSlip, true),
      showSloganOnSlip: clampBool(input.showSloganOnSlip, true),
      isActive: clampBool(input.isActive, existing?.isActive ?? true),
      createdAt: existing?.createdAt || clampStr(input.createdAt, 60, now),
      updatedAt: now,
    };
  }

  private sanitizeVoter(
    id: string,
    input: Partial<VoterRecord>,
    existing?: VoterRecord,
  ): VoterRecord {
    const now = new Date().toISOString();
    const g =
      input.gender === 'female' || input.gender === 'other' ? input.gender : 'male';
    return {
      id: assertEntityId(id),
      ownerId: clampStr(input.ownerId, 128, existing?.ownerId || 'sheets-owner'),
      serialNo: clampNum(input.serialNo, 1, 9999999, existing?.serialNo || 1),
      voterNo: clampStr(input.voterNo, 40, existing?.voterNo || '000000000000'),
      name: clampStr(input.name, 120, existing?.name || 'ভোটার') || 'ভোটার',
      fatherOrHusband: clampStr(input.fatherOrHusband, 120),
      motherName: clampStr(input.motherName, 120),
      gender: g,
      dob: clampStr(input.dob, 30),
      age: clampNum(input.age, 0, 130, 0),
      profession: clampStr(input.profession, 80),
      ward: clampStr(input.ward, 40, '01'),
      area: clampStr(input.area, 120, 'সাধারণ এলাকা'),
      holdingAddress: clampStr(input.holdingAddress, 200),
      pollingCenter: clampStr(input.pollingCenter, 180),
      boothNo: clampStr(input.boothNo, 40),
      phone: clampStr(input.phone, 30),
      notes: clampStr(input.notes, 300),
      printCount: clampNum(input.printCount, 0, 100000, existing?.printCount || 0),
      lastPrintedAt: clampStr(input.lastPrintedAt, 60),
      createdAt: existing?.createdAt || clampStr(input.createdAt, 60, now),
      updatedAt: now,
    };
  }

  // --- Row Serialization / Deserialization ---
  private brandToRow(b: BrandRecord): Array<string | number | boolean> {
    return [
      b.ownerId,
      b.appName,
      b.tagline,
      b.customDomain,
      b.primaryColor,
      b.accentColor,
      b.themePreset,
      b.logoType,
      b.logoIcon,
      b.logoUrl,
      b.supportPhone,
      b.supportEmail,
      b.footerText,
      String(b.hidePoweredBy),
      b.defaultLanguage,
      b.createdAt,
      b.updatedAt,
    ];
  }

  private rowToBrand(row: string[]): BrandRecord {
    return {
      ownerId: row[0] || 'sheets-owner',
      appName: row[1] || 'VoterSlip Studio',
      tagline: row[2] || '',
      customDomain: row[3] || '',
      primaryColor: clampHex(row[4], '#0f5c4d'),
      accentColor: clampHex(row[5], '#b45309'),
      themePreset: row[6] || 'civic-green',
      logoType: row[7] === 'custom' && row[9] ? 'custom' : 'icon',
      logoIcon: row[8] || 'ballot',
      logoUrl: row[9] || '',
      supportPhone: row[10] || '',
      supportEmail: row[11] || '',
      footerText: row[12] || '',
      hidePoweredBy: row[13] === 'true',
      defaultLanguage: row[14] === 'en' ? 'en' : 'bn',
      createdAt: row[15] || new Date().toISOString(),
      updatedAt: row[16] || new Date().toISOString(),
    };
  }

  private candidateToRow(c: CandidateRecord): Array<string | number | boolean> {
    return [
      c.id,
      c.ownerId,
      c.name,
      c.designation,
      c.electionType,
      c.areaTitle,
      c.wardNo,
      c.symbolKey,
      c.symbolName,
      c.customSymbolUrl,
      c.photoUrl,
      c.electionDate,
      c.pollingCenterDefault,
      c.slogan,
      c.slipTemplate,
      JSON.stringify(c.slipDesign || DEFAULT_SLIP_DESIGN),
      String(c.showPhotoOnSlip),
      String(c.showSymbolOnSlip),
      String(c.showParentsOnSlip),
      String(c.showDobOnSlip),
      String(c.showAddressOnSlip),
      String(c.showSloganOnSlip),
      String(c.isActive),
      c.createdAt,
      c.updatedAt,
    ];
  }

  private rowToCandidate(row: string[]): CandidateRecord {
    const parsedDesign = safeJsonParse<Partial<SlipDesignRecord>>(row[15], {});
    return {
      id: row[0],
      ownerId: row[1] || 'sheets-owner',
      name: row[2] || 'প্রার্থী',
      designation: row[3] || 'চেয়ারম্যান পদপ্রার্থী',
      electionType: VALID_ELECTION_TYPES.has(row[4])
        ? (row[4] as CandidateRecord['electionType'])
        : 'chairman',
      areaTitle: row[5] || '',
      wardNo: row[6] || '',
      symbolKey: row[7] || 'pineapple',
      symbolName: row[8] || 'আনারস',
      customSymbolUrl: row[9] || '',
      photoUrl: row[10] || '',
      electionDate: row[11] || '',
      pollingCenterDefault: row[12] || '',
      slogan: row[13] || '',
      slipTemplate: VALID_TEMPLATES.has(row[14])
        ? (row[14] as CandidateRecord['slipTemplate'])
        : 'classic',
      slipDesign: this.sanitizeSlipDesign(parsedDesign),
      showPhotoOnSlip: row[16] !== 'false',
      showSymbolOnSlip: row[17] !== 'false',
      showParentsOnSlip: row[18] !== 'false',
      showDobOnSlip: row[19] !== 'false',
      showAddressOnSlip: row[20] !== 'false',
      showSloganOnSlip: row[21] !== 'false',
      isActive: row[22] === 'true',
      createdAt: row[23] || new Date().toISOString(),
      updatedAt: row[24] || new Date().toISOString(),
    };
  }

  private voterToRow(v: VoterRecord): Array<string | number | boolean> {
    return [
      v.id,
      v.ownerId,
      v.serialNo,
      v.voterNo,
      v.name,
      v.fatherOrHusband,
      v.motherName,
      v.gender,
      v.dob,
      v.age,
      v.profession,
      v.ward,
      v.area,
      v.holdingAddress,
      v.pollingCenter,
      v.boothNo,
      v.phone,
      v.notes,
      v.printCount,
      v.lastPrintedAt,
      v.createdAt,
      v.updatedAt,
    ];
  }

  private rowToVoter(row: string[]): VoterRecord {
    return {
      id: row[0],
      ownerId: row[1] || 'sheets-owner',
      serialNo: parseInt(row[2] || '1', 10) || 1,
      voterNo: row[3] || '',
      name: row[4] || '',
      fatherOrHusband: row[5] || '',
      motherName: row[6] || '',
      gender: row[7] === 'female' || row[7] === 'other' ? row[7] : 'male',
      dob: row[8] || '',
      age: parseInt(row[9] || '0', 10) || 0,
      profession: row[10] || '',
      ward: row[11] || '01',
      area: row[12] || '',
      holdingAddress: row[13] || '',
      pollingCenter: row[14] || '',
      boothNo: row[15] || '',
      phone: row[16] || '',
      notes: row[17] || '',
      printCount: parseInt(row[18] || '0', 10) || 0,
      lastPrintedAt: row[19] || '',
      createdAt: row[20] || new Date().toISOString(),
      updatedAt: row[21] || new Date().toISOString(),
    };
  }

  private printLogToRow(l: PrintLogRecord): Array<string | number | boolean> {
    return [
      l.id,
      l.ownerId,
      l.candidateId,
      l.mode,
      l.voterCount,
      l.summaryLabel,
      l.createdAt,
    ];
  }

  private rowToPrintLog(row: string[]): PrintLogRecord {
    return {
      id: row[0],
      ownerId: row[1] || 'sheets-owner',
      candidateId: row[2] || '',
      mode: VALID_PRINT_MODES.has(row[3])
        ? (row[3] as PrintLogRecord['mode'])
        : 'pos58',
      voterCount: parseInt(row[4] || '1', 10) || 1,
      summaryLabel: row[5] || '',
      createdAt: row[6] || new Date().toISOString(),
    };
  }

  private userToRow(u: AppUserRecord): Array<string | number | boolean> {
    return [
      u.email,
      u.displayName,
      u.photoUrl,
      u.role,
      u.status,
      u.firstLoginAt,
      u.lastLoginAt,
      u.loginCount,
      u.notes,
    ];
  }

  private rowToUser(row: string[]): AppUserRecord {
    const email = (row[0] || '').trim().toLowerCase();
    const role: 'admin' | 'user' =
      isOwnerEmail(email) || (row[3] || '').trim().toLowerCase() === 'admin' ? 'admin' : 'user';
    const rawStatus = (row[4] || '').trim().toLowerCase();
    const status: 'active' | 'blocked' =
      !isOwnerEmail(email) && rawStatus === 'blocked' ? 'blocked' : 'active';
    const now = new Date().toISOString();
    return {
      email,
      displayName: clampStr(row[1], 120),
      photoUrl: (row[2] || '').trim().startsWith('https://') ? (row[2] || '').trim().slice(0, 300) : '',
      role,
      status,
      firstLoginAt: clampStr(row[5], 60, now),
      lastLoginAt: clampStr(row[6], 60, now),
      loginCount: clampNum(row[7], 1, 1000000, 1),
      notes: clampStr(row[8], 240),
    };
  }

  private mergeUsers(sheetUsers: AppUserRecord[]): {
    merged: AppUserRecord[];
    changed: boolean;
  } {
    let changed = false;
    const byEmail = new Map<string, AppUserRecord>();

    // Start with the Google Sheet's Users tab as the authoritative source for status & notes.
    for (const su of sheetUsers) {
      if (!su.email || !su.email.includes('@')) continue;
      byEmail.set(su.email, {
        ...su,
        role: isOwnerEmail(su.email) ? 'admin' : 'user',
        status: isOwnerEmail(su.email) ? 'active' : su.status,
      });
    }

    // Merge any runtime logins recorded while the admin was offline.
    for (const [email, local] of this.userRegistry.entries()) {
      const existing = byEmail.get(email);
      if (!existing) {
        byEmail.set(email, {
          ...local,
          role: isOwnerEmail(email) ? 'admin' : 'user',
          status: isOwnerEmail(email) ? 'active' : local.status,
        });
        changed = true;
      } else {
        const mergedStatus: 'active' | 'blocked' = isOwnerEmail(email)
          ? 'active'
          : this.dirtyUserEmails.has(email)
          ? local.status
          : existing.status;
        const mergedNotes = this.dirtyUserEmails.has(email) ? local.notes : existing.notes;
        const mergedCount = Math.max(existing.loginCount, local.loginCount);
        const mergedLast =
          local.lastLoginAt.localeCompare(existing.lastLoginAt) > 0
            ? local.lastLoginAt
            : existing.lastLoginAt;
        const mergedFirst =
          local.firstLoginAt.localeCompare(existing.firstLoginAt) < 0
            ? local.firstLoginAt
            : existing.firstLoginAt;
        const mergedName = local.displayName || existing.displayName;
        const mergedPhoto = local.photoUrl || existing.photoUrl;

        const record: AppUserRecord = {
          email,
          displayName: mergedName,
          photoUrl: mergedPhoto,
          role: isOwnerEmail(email) ? 'admin' : 'user',
          status: mergedStatus,
          firstLoginAt: mergedFirst,
          lastLoginAt: mergedLast,
          loginCount: mergedCount,
          notes: mergedNotes,
        };
        if (
          record.status !== existing.status ||
          record.loginCount !== existing.loginCount ||
          record.lastLoginAt !== existing.lastLoginAt ||
          record.displayName !== existing.displayName ||
          record.notes !== existing.notes
        ) {
          changed = true;
        }
        byEmail.set(email, record);
      }
    }

    const merged = Array.from(byEmail.values()).sort((a, b) => {
      if (a.role !== b.role) return a.role === 'admin' ? -1 : 1;
      return b.lastLoginAt.localeCompare(a.lastLoginAt);
    });

    // Keep runtime registry aligned with merged state.
    this.userRegistry.clear();
    for (const u of merged) {
      this.userRegistry.set(u.email, u);
    }

    return { merged, changed };
  }

  private getTargetMasterSheet(): SpreadsheetInfo | null {
    if (this.masterSpreadsheet?.spreadsheet) {
      return this.masterSpreadsheet.spreadsheet;
    }
    const envId = (process.env.MASTER_SPREADSHEET_ID || '').trim();
    if (!envId) return null;
    try {
      const safeId = assertSpreadsheetId(envId);
      return {
        id: safeId,
        title: 'Shared VoterSlip Database',
        url: `https://docs.google.com/spreadsheets/d/${safeId}/edit`,
      };
    } catch {
      return null;
    }
  }

  private async loadCachedMasterSheetData(): Promise<
    | {
        configured: false;
        publicReadable: false;
        spreadsheet: null;
        data: null;
      }
    | {
        configured: true;
        publicReadable: false;
        spreadsheet: SpreadsheetInfo;
        data: null;
      }
    | {
        configured: true;
        publicReadable: true;
        spreadsheet: SpreadsheetInfo;
        data: CachedPublicWorkspace['data'];
      }
  > {
    const target = this.getTargetMasterSheet();
    if (!target) {
      return { configured: false, publicReadable: false, spreadsheet: null, data: null };
    }

    const now = Date.now();
    if (
      this.publicCache &&
      this.publicCache.spreadsheetId === target.id &&
      now - this.publicCache.fetchedAt < PUBLIC_CACHE_TTL_MS
    ) {
      return {
        configured: true,
        publicReadable: true,
        spreadsheet: target,
        data: this.publicCache.data,
      };
    }

    try {
      const tabs = await this.sheets.getAllPublicTabRows(target.id);
      const normalized = this.normalizeTabsToWorkspace(target, tabs);
      const lastSyncedAt = new Date().toISOString();
      const payload: CachedPublicWorkspace['data'] = { ...normalized, lastSyncedAt };
      this.publicCache = {
        spreadsheetId: target.id,
        fetchedAt: now,
        data: payload,
      };
      if (this.masterSpreadsheet && this.masterSpreadsheet.spreadsheet.id === target.id) {
        this.masterSpreadsheet.publicReadable = true;
      }
      return { configured: true, publicReadable: true, spreadsheet: target, data: payload };
    } catch {
      if (this.masterSpreadsheet && this.masterSpreadsheet.spreadsheet.id === target.id) {
        this.masterSpreadsheet.publicReadable = false;
      }
      return { configured: true, publicReadable: false, spreadsheet: target, data: null };
    }
  }

  // --- Public Shared Read-Only Operations (NO visitor Gmail needed) ---
  getMasterSheetStatus() {
    if (!this.masterSpreadsheet) {
      return {
        spreadsheet: null,
        publicReadable: false,
        source: 'none' as const,
        updatedAt: null,
      };
    }
    return { ...this.masterSpreadsheet };
  }

  async setMasterSpreadsheet(
    token: string,
    spreadsheetId: string,
    makePublic?: boolean,
  ) {
    const info = await this.sheets.ensureSchema(token, spreadsheetId);
    let publicReadable = await this.sheets.getPublicReadStatus(token, info.id);
    if (makePublic === true && !publicReadable) {
      publicReadable = await this.sheets.setPublicReadPermission(token, info.id, true);
    }
    this.masterSpreadsheet = {
      spreadsheet: info,
      publicReadable,
      source: 'runtime',
      updatedAt: new Date().toISOString(),
    };
    this.invalidatePublicCache();
    return this.getMasterSheetStatus();
  }

  async setMasterPublicAccess(
    token: string,
    spreadsheetId: string,
    enabled: boolean,
  ) {
    const info = await this.sheets.ensureSchema(token, spreadsheetId);
    const publicReadable = await this.sheets.setPublicReadPermission(token, info.id, enabled);
    this.masterSpreadsheet = {
      spreadsheet: info,
      publicReadable,
      source: this.masterSpreadsheet?.source === 'env' ? 'env' : 'runtime',
      updatedAt: new Date().toISOString(),
    };
    this.invalidatePublicCache();
    return this.getMasterSheetStatus();
  }

  /**
   * Public branding-only metadata for the Gmail login screen.
   * NEVER leaks voter records or the user list to unauthenticated callers.
   */
  async getPublicMeta() {
    const loaded = await this.loadCachedMasterSheetData();
    const b = loaded.data?.brand || null;
    return {
      configured: loaded.configured,
      publicReadable: loaded.publicReadable,
      brandMeta: b
        ? {
            appName: b.appName,
            tagline: b.tagline,
            customDomain: b.customDomain,
            primaryColor: b.primaryColor,
            accentColor: b.accentColor,
            logoType: b.logoType,
            logoIcon: b.logoIcon,
            logoUrl: b.logoUrl,
            footerText: b.footerText,
            defaultLanguage: b.defaultLanguage,
          }
        : null,
    };
  }

  /**
   * Checks whether a user email is blocked (combining live Sheet Users tab + admin overrides)
   * and records their Gmail login activity.
   */
  async verifyAndTrackUserLogin(identity: {
    email: string;
    displayName: string;
    photoUrl: string;
    isOwner: boolean;
    incrementCount?: boolean;
  }): Promise<AppUserRecord> {
    const email = (identity.email || '').trim().toLowerCase();
    const loaded = await this.loadCachedMasterSheetData();
    const sheetUsers = loaded.data?.sheetUsers || [];
    const sheetMatch = sheetUsers.find((u) => u.email === email);
    const localMatch = this.userRegistry.get(email);

    const effectiveStatus: 'active' | 'blocked' = identity.isOwner
      ? 'active'
      : this.dirtyUserEmails.has(email)
      ? localMatch?.status || 'active'
      : sheetMatch?.status || localMatch?.status || 'active';

    const now = new Date().toISOString();
    const baseCount = Math.max(sheetMatch?.loginCount || 0, localMatch?.loginCount || 0);
    const record: AppUserRecord = {
      email,
      displayName: identity.displayName || localMatch?.displayName || sheetMatch?.displayName || '',
      photoUrl: identity.photoUrl || localMatch?.photoUrl || sheetMatch?.photoUrl || '',
      role: identity.isOwner ? 'admin' : 'user',
      status: effectiveStatus,
      firstLoginAt: localMatch?.firstLoginAt || sheetMatch?.firstLoginAt || now,
      lastLoginAt: identity.incrementCount ? now : localMatch?.lastLoginAt || sheetMatch?.lastLoginAt || now,
      loginCount: identity.incrementCount ? baseCount + 1 : Math.max(1, baseCount),
      notes: this.dirtyUserEmails.has(email)
        ? localMatch?.notes || ''
        : sheetMatch?.notes || localMatch?.notes || '',
    };

    this.userRegistry.set(email, record);
    if (identity.incrementCount || !sheetMatch) {
      this.dirtyUserEmails.add(email);
    }

    if (record.status === 'blocked' && !identity.isOwner) {
      throw new ForbiddenException({
        code: 'USER_BLOCKED',
        message: 'Your account has been blocked by the administrator.',
      });
    }

    return record;
  }

  /**
   * Read-only workspace for any verified, non-blocked Gmail user.
   * NEVER exposes the Users tab list to non-admins.
   */
  async getViewerWorkspace(identity: {
    email: string;
    displayName: string;
    photoUrl: string;
    isOwner: boolean;
  }) {
    const me = await this.verifyAndTrackUserLogin({
      ...identity,
      incrementCount: false,
    });

    const loaded = await this.loadCachedMasterSheetData();
    if (!loaded.configured) {
      return {
        configured: false,
        publicReadable: false,
        me,
        spreadsheet: null,
        brand: null,
        candidates: [],
        voters: [],
        printLogs: [],
        lastSyncedAt: null,
        message: 'Master Google Sheet has not been configured by the administrator yet.',
      };
    }

    if (!loaded.publicReadable || !loaded.data) {
      return {
        configured: true,
        publicReadable: false,
        me,
        spreadsheet: loaded.spreadsheet,
        brand: null,
        candidates: [],
        voters: [],
        printLogs: [],
        lastSyncedAt: null,
        message:
          'The connected Master Google Sheet is currently private. Admin must enable Public View once.',
      };
    }

    return {
      configured: true,
      publicReadable: true,
      me,
      spreadsheet: loaded.data.spreadsheet,
      brand: loaded.data.brand,
      candidates: loaded.data.candidates,
      voters: loaded.data.voters,
      printLogs: loaded.data.printLogs,
      lastSyncedAt: loaded.data.lastSyncedAt,
    };
  }

  /** Admin: sync & list all users from the Master Google Sheet Users tab + pending logins */
  async syncAndListUsers(
    token: string,
    spreadsheetId: string,
  ): Promise<{ users: AppUserRecord[]; syncedToSheet: boolean }> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    await this.sheets.ensureSchema(token, safeId);
    const rows = await this.sheets.getTabRows(token, safeId, 'users');
    const sheetUsers = this.parseUsersTabRows(rows);
    const { merged, changed } = this.mergeUsers(sheetUsers);

    const hasHeader = (rows[0]?.[0] || '').trim().toLowerCase() === 'email';
    if (changed || !hasHeader || this.dirtyUserEmails.size > 0) {
      await this.sheets.overwriteTab(
        token,
        safeId,
        'users',
        merged.map((u) => this.userToRow(u)),
      );
      this.dirtyUserEmails.clear();
      this.invalidatePublicCache(safeId);
    }

    return { users: merged, syncedToSheet: changed || !hasHeader };
  }

  /** Admin: block/unblock a normal user or edit their notes directly inside the Users tab */
  async updateUserAccess(
    token: string,
    spreadsheetId: string,
    targetEmail: string,
    updates: { status?: 'active' | 'blocked'; notes?: string },
  ): Promise<AppUserRecord[]> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const cleanEmail = (targetEmail || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new ForbiddenException('Invalid user email.');
    }
    if (isOwnerEmail(cleanEmail) && updates.status === 'blocked') {
      throw new ForbiddenException('The administrator account cannot be blocked.');
    }

    await this.sheets.ensureSchema(token, safeId);
    const rows = await this.sheets.getTabRows(token, safeId, 'users');
    const sheetUsers = this.parseUsersTabRows(rows);
    const { merged } = this.mergeUsers(sheetUsers);

    const now = new Date().toISOString();
    let found = false;
    const nextList: AppUserRecord[] = merged.map((u) => {
      if (u.email !== cleanEmail) return u;
      found = true;
      const role: AppUserRecord['role'] = isOwnerEmail(cleanEmail) ? 'admin' : 'user';
      const status: AppUserRecord['status'] = isOwnerEmail(cleanEmail)
        ? 'active'
        : updates.status === 'blocked'
        ? 'blocked'
        : updates.status === 'active'
        ? 'active'
        : u.status;
      return {
        ...u,
        role,
        status,
        notes: typeof updates.notes === 'string' ? clampStr(updates.notes, 240) : u.notes,
      };
    });

    if (!found) {
      const role: AppUserRecord['role'] = isOwnerEmail(cleanEmail) ? 'admin' : 'user';
      const status: AppUserRecord['status'] = isOwnerEmail(cleanEmail)
        ? 'active'
        : updates.status === 'blocked'
        ? 'blocked'
        : 'active';
      nextList.push({
        email: cleanEmail,
        displayName: '',
        photoUrl: '',
        role,
        status,
        firstLoginAt: now,
        lastLoginAt: now,
        loginCount: 0,
        notes: typeof updates.notes === 'string' ? clampStr(updates.notes, 240) : '',
      });
    }

    await this.sheets.overwriteTab(
      token,
      safeId,
      'users',
      nextList.map((u) => this.userToRow(u)),
    );

    this.dirtyUserEmails.clear();
    this.userRegistry.clear();
    for (const u of nextList) this.userRegistry.set(u.email, u);
    this.invalidatePublicCache(safeId);

    return nextList.sort((a, b) => {
      if (a.role !== b.role) return a.role === 'admin' ? -1 : 1;
      return b.lastLoginAt.localeCompare(a.lastLoginAt);
    });
  }

  /** Admin: remove a user row from the Users tab */
  async deleteUserRecord(
    token: string,
    spreadsheetId: string,
    targetEmail: string,
  ): Promise<AppUserRecord[]> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const cleanEmail = (targetEmail || '').trim().toLowerCase();
    if (isOwnerEmail(cleanEmail)) {
      throw new ForbiddenException('The administrator account cannot be removed.');
    }

    await this.sheets.ensureSchema(token, safeId);
    const rows = await this.sheets.getTabRows(token, safeId, 'users');
    const sheetUsers = this.parseUsersTabRows(rows);
    const { merged } = this.mergeUsers(sheetUsers);
    const filtered = merged.filter((u) => u.email !== cleanEmail);

    await this.sheets.overwriteTab(
      token,
      safeId,
      'users',
      filtered.map((u) => this.userToRow(u)),
    );

    this.dirtyUserEmails.delete(cleanEmail);
    this.userRegistry.delete(cleanEmail);
    this.invalidatePublicCache(safeId);

    return filtered;
  }

  // --- Public Workspace Operations (Owner authenticated) ---
  async listSpreadsheets(token: string): Promise<SpreadsheetInfo[]> {
    return this.sheets.listAppSpreadsheets(token);
  }

  async createSpreadsheet(token: string, title?: string): Promise<SpreadsheetInfo> {
    const info = await this.sheets.createDatabaseSpreadsheet(token, title);
    const defaultBrand = createDefaultBrand();
    const defaultCand = createInitialCandidate();
    await this.sheets.writeRange(token, info.id, `${SHEET_TABS.brand}!A1`, [
      TAB_HEADERS.brand,
      this.brandToRow(defaultBrand),
    ]);
    await this.sheets.writeRange(token, info.id, `${SHEET_TABS.candidates}!A1`, [
      TAB_HEADERS.candidates,
      this.candidateToRow(defaultCand),
    ]);
    this.masterSpreadsheet = {
      spreadsheet: info,
      publicReadable: false,
      source: 'runtime',
      updatedAt: new Date().toISOString(),
    };
    this.invalidatePublicCache();
    return info;
  }

  async bootstrap(
    token: string,
    requestedSpreadsheetId?: string,
  ): Promise<{
    spreadsheet: SpreadsheetInfo;
    masterStatus: ReturnType<WorkspaceService['getMasterSheetStatus']>;
    brand: BrandRecord;
    candidates: CandidateRecord[];
    voters: VoterRecord[];
    printLogs: PrintLogRecord[];
    users: AppUserRecord[];
  }> {
    let info: SpreadsheetInfo | null = null;

    if (requestedSpreadsheetId && requestedSpreadsheetId.trim()) {
      info = await this.sheets.ensureSchema(token, requestedSpreadsheetId.trim());
    } else if (this.masterSpreadsheet?.spreadsheet.id) {
      info = await this.sheets.ensureSchema(token, this.masterSpreadsheet.spreadsheet.id);
    } else {
      info = await this.sheets.findAppSpreadsheet(token);
      if (info) {
        info = await this.sheets.ensureSchema(token, info.id);
      } else {
        info = await this.createSpreadsheet(token);
      }
    }

    const publicReadable = await this.sheets.getPublicReadStatus(token, info.id);
    this.masterSpreadsheet = {
      spreadsheet: info,
      publicReadable,
      source:
        this.masterSpreadsheet?.spreadsheet.id === info.id
          ? this.masterSpreadsheet.source
          : 'runtime',
      updatedAt: new Date().toISOString(),
    };

    const tabs = await this.sheets.getAllTabRows(token, info.id);

    let brand: BrandRecord;
    if (tabs.brand.length >= 2 && tabs.brand[1]?.length) {
      brand = this.rowToBrand(tabs.brand[1]);
    } else {
      brand = createDefaultBrand();
      await this.sheets.writeRange(token, info.id, `${SHEET_TABS.brand}!A1`, [
        TAB_HEADERS.brand,
        this.brandToRow(brand),
      ]);
    }

    let candidates = tabs.candidates
      .slice(1)
      .filter((r) => Boolean(r[0]))
      .map((r) => this.rowToCandidate(r));

    if (candidates.length === 0) {
      const firstCand = createInitialCandidate();
      candidates = [firstCand];
      await this.sheets.writeRange(token, info.id, `${SHEET_TABS.candidates}!A1`, [
        TAB_HEADERS.candidates,
        this.candidateToRow(firstCand),
      ]);
    }

    const voters = tabs.voters
      .slice(1)
      .filter((r) => Boolean(r[0]))
      .map((r) => this.rowToVoter(r))
      .sort((a, b) => a.serialNo - b.serialNo);

    const printLogs = tabs.printLogs
      .slice(1)
      .filter((r) => Boolean(r[0]))
      .map((r) => this.rowToPrintLog(r))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 30);

    const sheetUsers = this.parseUsersTabRows(tabs.users);
    const { merged: users, changed: usersChanged } = this.mergeUsers(sheetUsers);
    const hasUsersHeader = (tabs.users[0]?.[0] || '').trim().toLowerCase() === 'email';
    if (usersChanged || !hasUsersHeader || this.dirtyUserEmails.size > 0) {
      await this.sheets.overwriteTab(
        token,
        info.id,
        'users',
        users.map((u) => this.userToRow(u)),
      );
      this.dirtyUserEmails.clear();
    }

    return {
      spreadsheet: info,
      masterStatus: this.getMasterSheetStatus(),
      brand,
      candidates,
      voters,
      printLogs,
      users,
    };
  }

  async saveBrand(
    token: string,
    spreadsheetId: string,
    body: Partial<BrandRecord>,
  ): Promise<BrandRecord> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const rows = await this.sheets.getTabRows(token, safeId, 'brand');
    const existing = rows.length >= 2 && rows[1]?.length ? this.rowToBrand(rows[1]) : undefined;
    const clean = this.sanitizeBrand(body, existing);
    await this.sheets.writeRange(token, safeId, `${SHEET_TABS.brand}!A1`, [
      TAB_HEADERS.brand,
      this.brandToRow(clean),
    ]);
    this.invalidatePublicCache(safeId);
    return clean;
  }

  async upsertCandidate(
    token: string,
    spreadsheetId: string,
    candidateId: string,
    body: Partial<CandidateRecord>,
  ): Promise<CandidateRecord> {
    const safeSheetId = assertSpreadsheetId(spreadsheetId);
    const safeCandId = assertEntityId(candidateId);
    const rows = await this.sheets.getTabRows(token, safeSheetId, 'candidates');
    const list = rows
      .slice(1)
      .filter((r) => Boolean(r[0]))
      .map((r) => this.rowToCandidate(r));

    const idx = list.findIndex((c) => c.id === safeCandId);
    const clean = this.sanitizeCandidate(safeCandId, body, idx >= 0 ? list[idx] : undefined);

    if (clean.isActive) {
      for (const c of list) c.isActive = false;
    }

    if (idx >= 0) {
      list[idx] = clean;
    } else {
      list.push(clean);
    }

    await this.sheets.overwriteTab(
      token,
      safeSheetId,
      'candidates',
      list.map((c) => this.candidateToRow(c)),
    );
    this.invalidatePublicCache(safeSheetId);
    return clean;
  }

  async activateCandidate(
    token: string,
    spreadsheetId: string,
    candidateId: string,
  ): Promise<CandidateRecord[]> {
    const safeSheetId = assertSpreadsheetId(spreadsheetId);
    const safeCandId = assertEntityId(candidateId);
    const rows = await this.sheets.getTabRows(token, safeSheetId, 'candidates');
    const now = new Date().toISOString();
    const list = rows
      .slice(1)
      .filter((r) => Boolean(r[0]))
      .map((r) => {
        const c = this.rowToCandidate(r);
        c.isActive = c.id === safeCandId;
        c.updatedAt = now;
        return c;
      });
    await this.sheets.overwriteTab(
      token,
      safeSheetId,
      'candidates',
      list.map((c) => this.candidateToRow(c)),
    );
    this.invalidatePublicCache(safeSheetId);
    return list;
  }

  async deleteCandidate(
    token: string,
    spreadsheetId: string,
    candidateId: string,
  ): Promise<void> {
    const safeSheetId = assertSpreadsheetId(spreadsheetId);
    const safeCandId = assertEntityId(candidateId);
    const rows = await this.sheets.getTabRows(token, safeSheetId, 'candidates');
    const list = rows
      .slice(1)
      .filter((r) => Boolean(r[0]) && r[0] !== safeCandId)
      .map((r) => this.rowToCandidate(r));
    if (list.length > 0 && !list.some((c) => c.isActive)) {
      list[0].isActive = true;
    }
    await this.sheets.overwriteTab(
      token,
      safeSheetId,
      'candidates',
      list.map((c) => this.candidateToRow(c)),
    );
    this.invalidatePublicCache(safeSheetId);
  }

  async upsertVoter(
    token: string,
    spreadsheetId: string,
    voterId: string,
    body: Partial<VoterRecord>,
  ): Promise<VoterRecord> {
    const safeSheetId = assertSpreadsheetId(spreadsheetId);
    const safeVoterId = assertEntityId(voterId);
    const rows = await this.sheets.getTabRows(token, safeSheetId, 'voters');
    const list = rows
      .slice(1)
      .filter((r) => Boolean(r[0]))
      .map((r) => this.rowToVoter(r));

    const idx = list.findIndex((v) => v.id === safeVoterId);
    const clean = this.sanitizeVoter(safeVoterId, body, idx >= 0 ? list[idx] : undefined);

    if (idx >= 0) {
      // Targeted single-row update keeps large sheets fast!
      const rowNum = idx + 2;
      await this.sheets.writeRange(
        token,
        safeSheetId,
        `${SHEET_TABS.voters}!A${rowNum}`,
        [this.voterToRow(clean)],
      );
    } else {
      await this.sheets.appendRows(token, safeSheetId, 'voters', [
        this.voterToRow(clean),
      ]);
    }

    this.invalidatePublicCache(safeSheetId);
    return clean;
  }

  async batchUpsertVoters(
    token: string,
    spreadsheetId: string,
    incomingVoters: Array<Partial<VoterRecord>>,
  ): Promise<VoterRecord[]> {
    const safeSheetId = assertSpreadsheetId(spreadsheetId);
    const capped = incomingVoters.slice(0, 500);
    const rows = await this.sheets.getTabRows(token, safeSheetId, 'voters');
    const existingList = rows
      .slice(1)
      .filter((r) => Boolean(r[0]))
      .map((r) => this.rowToVoter(r));

    const byId = new Map(existingList.map((v) => [v.id, v]));
    const saved: VoterRecord[] = [];
    for (let i = 0; i < capped.length; i++) {
      const raw = capped[i];
      const id =
        raw.id && typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(raw.id)
          ? raw.id
          : `voter-${Date.now()}-${i}`;
      const clean = this.sanitizeVoter(id, raw, byId.get(id));
      byId.set(clean.id, clean);
      saved.push(clean);
    }

    const merged = Array.from(byId.values()).sort((a, b) => a.serialNo - b.serialNo);
    await this.sheets.overwriteTab(
      token,
      safeSheetId,
      'voters',
      merged.map((v) => this.voterToRow(v)),
    );
    this.invalidatePublicCache(safeSheetId);
    return merged;
  }

  async deleteVoter(
    token: string,
    spreadsheetId: string,
    voterId: string,
  ): Promise<void> {
    const safeSheetId = assertSpreadsheetId(spreadsheetId);
    const safeVoterId = assertEntityId(voterId);
    const rows = await this.sheets.getTabRows(token, safeSheetId, 'voters');
    const filtered = rows
      .slice(1)
      .filter((r) => Boolean(r[0]) && r[0] !== safeVoterId)
      .map((r) => this.rowToVoter(r));

    await this.sheets.overwriteTab(
      token,
      safeSheetId,
      'voters',
      filtered.map((v) => this.voterToRow(v)),
    );
    this.invalidatePublicCache(safeSheetId);
  }

  async recordPrintLog(
    token: string,
    spreadsheetId: string,
    body: {
      voterIds: string[];
      candidateId: string;
      mode: string;
      summaryLabel: string;
    },
  ): Promise<{ log: PrintLogRecord; updatedVoterIds: string[] }> {
    const safeSheetId = assertSpreadsheetId(spreadsheetId);
    const now = new Date().toISOString();
    const idSet = new Set(
      (Array.isArray(body.voterIds) ? body.voterIds : [])
        .slice(0, 100)
        .filter((id) => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(id)),
    );

    if (idSet.size > 0) {
      const rows = await this.sheets.getTabRows(token, safeSheetId, 'voters');
      const list = rows
        .slice(1)
        .filter((r) => Boolean(r[0]))
        .map((r) => {
          const v = this.rowToVoter(r);
          if (idSet.has(v.id)) {
            v.printCount = (v.printCount || 0) + 1;
            v.lastPrintedAt = now;
            v.updatedAt = now;
          }
          return v;
        });
      await this.sheets.overwriteTab(
        token,
        safeSheetId,
        'voters',
        list.map((v) => this.voterToRow(v)),
      );
    }

    const mode = VALID_PRINT_MODES.has(body.mode)
      ? (body.mode as PrintLogRecord['mode'])
      : 'pos58';
    const log: PrintLogRecord = {
      id: `log-${Date.now()}`,
      ownerId: 'sheets-owner',
      candidateId: clampStr(body.candidateId, 128),
      mode,
      voterCount: Math.max(1, idSet.size || 1),
      summaryLabel: clampStr(body.summaryLabel, 160, 'Printed voter slip'),
      createdAt: now,
    };

    await this.sheets.appendRows(token, safeSheetId, 'printLogs', [
      this.printLogToRow(log),
    ]);
    this.invalidatePublicCache(safeSheetId);

    return { log, updatedVoterIds: Array.from(idSet) };
  }
}