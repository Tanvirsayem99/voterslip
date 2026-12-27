import {
  BadGatewayException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { assertSpreadsheetId, SpreadsheetInfo } from '../common/dto.ts';

export const DEFAULT_SHEET_TITLE = 'VoterSlip Studio Database';

export const SHEET_TABS = {
  brand: 'Brand',
  candidates: 'Candidates',
  voters: 'Voters',
  printLogs: 'PrintLogs',
  users: 'Users',
} as const;

export const TAB_HEADERS: Record<keyof typeof SHEET_TABS, string[]> = {
  brand: [
    'ownerId',
    'appName',
    'tagline',
    'customDomain',
    'primaryColor',
    'accentColor',
    'themePreset',
    'logoType',
    'logoIcon',
    'logoUrl',
    'supportPhone',
    'supportEmail',
    'footerText',
    'hidePoweredBy',
    'defaultLanguage',
    'createdAt',
    'updatedAt',
  ],
  candidates: [
    'id',
    'ownerId',
    'name',
    'designation',
    'electionType',
    'areaTitle',
    'wardNo',
    'symbolKey',
    'symbolName',
    'customSymbolUrl',
    'photoUrl',
    'electionDate',
    'pollingCenterDefault',
    'slogan',
    'slipTemplate',
    'slipDesignJson',
    'showPhotoOnSlip',
    'showSymbolOnSlip',
    'showParentsOnSlip',
    'showDobOnSlip',
    'showAddressOnSlip',
    'showSloganOnSlip',
    'isActive',
    'createdAt',
    'updatedAt',
  ],
  voters: [
    'id',
    'ownerId',
    'serialNo',
    'voterNo',
    'name',
    'fatherOrHusband',
    'motherName',
    'gender',
    'dob',
    'age',
    'profession',
    'ward',
    'area',
    'holdingAddress',
    'pollingCenter',
    'boothNo',
    'phone',
    'notes',
    'printCount',
    'lastPrintedAt',
    'createdAt',
    'updatedAt',
  ],
  printLogs: [
    'id',
    'ownerId',
    'candidateId',
    'mode',
    'voterCount',
    'summaryLabel',
    'createdAt',
  ],
  users: [
    'email',
    'displayName',
    'photoUrl',
    'role',
    'status',
    'firstLoginAt',
    'lastLoginAt',
    'loginCount',
    'notes',
  ],
};

interface SheetMetadataResponse {
  spreadsheetId: string;
  properties?: { title?: string };
  sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
}

/**
 * Low-level Google Sheets API v4 & Drive API v3 client.
 * Always executes with the end-user's OAuth Bearer token and RAW cell input
 * (preserving leading zeros on ward/phone/voter IDs and blocking formula injection).
 */
@Injectable()
export class SheetsService {
  private readonly sheetsBase = 'https://sheets.googleapis.com/v4/spreadsheets';
  private readonly driveBase = 'https://www.googleapis.com/drive/v3/files';

  private async googleFetch<T>(
    url: string,
    token: string,
    init: RequestInit = {},
  ): Promise<T> {
    const res = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...(init.headers || {}),
      },
    });

    if (res.status === 401) {
      throw new UnauthorizedException(
        'Your Google Sheets session expired. Please sign in with Google again.',
      );
    }
    if (res.status === 403) {
      const detail = await res.text().catch(() => '');
      throw new ForbiddenException(
        `Google Sheets access denied. Confirm Sheets & Drive permissions are enabled. ${detail.slice(0, 200)}`,
      );
    }
    if (res.status === 404) {
      throw new NotFoundException('Requested Google Spreadsheet was not found.');
    }
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new BadGatewayException(
        `Google API request failed (${res.status}): ${detail.slice(0, 240)}`,
      );
    }

    if (res.status === 204) {
      return {} as T;
    }
    return (await res.json()) as T;
  }

  private toInfo(meta: SheetMetadataResponse): SpreadsheetInfo {
    return {
      id: meta.spreadsheetId,
      title: meta.properties?.title || DEFAULT_SHEET_TITLE,
      url: `https://docs.google.com/spreadsheets/d/${meta.spreadsheetId}/edit`,
    };
  }

  /** Search Google Drive (scoped to drive.file) for an existing VoterSlip spreadsheet */
  async findAppSpreadsheet(token: string): Promise<SpreadsheetInfo | null> {
    const query = encodeURIComponent(
      `mimeType='application/vnd.google-apps.spreadsheet' and name='${DEFAULT_SHEET_TITLE}' and trashed=false`,
    );
    const data = await this.googleFetch<{
      files?: Array<{ id: string; name: string }>;
    }>(
      `${this.driveBase}?q=${query}&pageSize=5&fields=files(id,name)&orderBy=modifiedTime%20desc`,
      token,
    );
    const first = data.files?.[0];
    if (!first?.id) return null;
    return {
      id: first.id,
      title: first.name || DEFAULT_SHEET_TITLE,
      url: `https://docs.google.com/spreadsheets/d/${first.id}/edit`,
    };
  }

  /** List spreadsheets created/opened with this app */
  async listAppSpreadsheets(token: string): Promise<SpreadsheetInfo[]> {
    const query = encodeURIComponent(
      `mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`,
    );
    const data = await this.googleFetch<{
      files?: Array<{ id: string; name: string }>;
    }>(
      `${this.driveBase}?q=${query}&pageSize=20&fields=files(id,name)&orderBy=modifiedTime%20desc`,
      token,
    );
    return (data.files || []).map((f) => ({
      id: f.id,
      title: f.name || DEFAULT_SHEET_TITLE,
      url: `https://docs.google.com/spreadsheets/d/${f.id}/edit`,
    }));
  }

  async createDatabaseSpreadsheet(
    token: string,
    title?: string,
  ): Promise<SpreadsheetInfo> {
    const safeTitle = (title || DEFAULT_SHEET_TITLE).trim().slice(0, 100) || DEFAULT_SHEET_TITLE;
    const body = {
      properties: { title: safeTitle },
      sheets: Object.values(SHEET_TABS).map((tabTitle, idx) => ({
        properties: {
          title: tabTitle,
          index: idx,
          gridProperties: { frozenRowCount: 1 },
        },
      })),
    };

    const meta = await this.googleFetch<SheetMetadataResponse>(this.sheetsBase, token, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    await this.googleFetch(
      `${this.sheetsBase}/${meta.spreadsheetId}/values:batchUpdate`,
      token,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'RAW',
          data: (Object.keys(SHEET_TABS) as Array<keyof typeof SHEET_TABS>).map((k) => ({
            range: `${SHEET_TABS[k]}!A1`,
            values: [TAB_HEADERS[k]],
          })),
        }),
      },
    );

    return this.toInfo(meta);
  }

  /** Fetch spreadsheet metadata and ensure all 4 database tabs + header rows exist */
  async ensureSchema(token: string, spreadsheetId: string): Promise<SpreadsheetInfo> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const meta = await this.googleFetch<SheetMetadataResponse>(
      `${this.sheetsBase}/${safeId}?fields=spreadsheetId,properties.title,sheets.properties(sheetId,title)`,
      token,
    );

    const existingTitles = new Set(
      (meta.sheets || []).map((s) => s.properties?.title || ''),
    );

    const missingKeys = (Object.keys(SHEET_TABS) as Array<keyof typeof SHEET_TABS>).filter(
      (k) => !existingTitles.has(SHEET_TABS[k]),
    );

    if (missingKeys.length > 0) {
      await this.googleFetch(`${this.sheetsBase}/${safeId}:batchUpdate`, token, {
        method: 'POST',
        body: JSON.stringify({
          requests: missingKeys.map((k) => ({
            addSheet: {
              properties: {
                title: SHEET_TABS[k],
                gridProperties: { frozenRowCount: 1 },
              },
            },
          })),
        }),
      });

      await this.googleFetch(`${this.sheetsBase}/${safeId}/values:batchUpdate`, token, {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'RAW',
          data: missingKeys.map((k) => ({
            range: `${SHEET_TABS[k]}!A1`,
            values: [TAB_HEADERS[k]],
          })),
        }),
      });
    }

    return this.toInfo(meta);
  }

  async getAllTabRows(
    token: string,
    spreadsheetId: string,
  ): Promise<Record<keyof typeof SHEET_TABS, string[][]>> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const keys = Object.keys(SHEET_TABS) as Array<keyof typeof SHEET_TABS>;
    const params = keys
      .map((k) => `ranges=${encodeURIComponent(`${SHEET_TABS[k]}!A1:Z5000`)}`)
      .join('&');

    const res = await this.googleFetch<{
      valueRanges?: Array<{ range?: string; values?: string[][] }>;
    }>(`${this.sheetsBase}/${safeId}/values:batchGet?${params}`, token);

    const result = {} as Record<keyof typeof SHEET_TABS, string[][]>;
    keys.forEach((k, i) => {
      result[k] = res.valueRanges?.[i]?.values || [];
    });
    return result;
  }

  async getTabRows(
    token: string,
    spreadsheetId: string,
    tabKey: keyof typeof SHEET_TABS,
  ): Promise<string[][]> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const range = encodeURIComponent(`${SHEET_TABS[tabKey]}!A1:Z5000`);
    const res = await this.googleFetch<{ values?: string[][] }>(
      `${this.sheetsBase}/${safeId}/values/${range}`,
      token,
    );
    return res.values || [];
  }

  async writeRange(
    token: string,
    spreadsheetId: string,
    range: string,
    values: Array<Array<string | number | boolean>>,
  ): Promise<void> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const encodedRange = encodeURIComponent(range);
    await this.googleFetch(
      `${this.sheetsBase}/${safeId}/values/${encodedRange}?valueInputOption=RAW`,
      token,
      {
        method: 'PUT',
        body: JSON.stringify({ range, values }),
      },
    );
  }

  async appendRows(
    token: string,
    spreadsheetId: string,
    tabKey: keyof typeof SHEET_TABS,
    values: Array<Array<string | number | boolean>>,
  ): Promise<void> {
    if (values.length === 0) return;
    const safeId = assertSpreadsheetId(spreadsheetId);
    const range = encodeURIComponent(`${SHEET_TABS[tabKey]}!A1`);
    await this.googleFetch(
      `${this.sheetsBase}/${safeId}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      token,
      {
        method: 'POST',
        body: JSON.stringify({ values }),
      },
    );
  }

  async overwriteTab(
    token: string,
    spreadsheetId: string,
    tabKey: keyof typeof SHEET_TABS,
    rows: Array<Array<string | number | boolean>>,
  ): Promise<void> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const tab = SHEET_TABS[tabKey];
    const clearRange = encodeURIComponent(`${tab}!A2:Z5000`);
    await this.googleFetch(
      `${this.sheetsBase}/${safeId}/values/${clearRange}:clear`,
      token,
      { method: 'POST', body: JSON.stringify({}) },
    );

    const payload = [TAB_HEADERS[tabKey], ...rows];
    await this.writeRange(token, safeId, `${tab}!A1`, payload);
  }

  /**
   * Read a single tab from a link-shared ("Anyone with the link -> Viewer")
   * Google Sheet WITHOUT requiring end-user Gmail authentication.
   * Uses Google Sheets' read-only gviz JSON feed and strict JSON.parse (no eval).
   */
  private parseGvizJson(rawText: string): string[][] {
    const start = rawText.indexOf('{');
    const end = rawText.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
      throw new ForbiddenException('SHEET_NOT_PUBLIC');
    }

    let parsed: {
      status?: string;
      table?: {
        rows?: Array<{
          c?: Array<{ v?: string | number | boolean | null; f?: string } | null>;
        }>;
      };
    };
    try {
      parsed = JSON.parse(rawText.slice(start, end + 1));
    } catch {
      throw new ForbiddenException('SHEET_NOT_PUBLIC');
    }

    if (parsed.status === 'error' || !parsed.table) {
      throw new ForbiddenException('SHEET_NOT_PUBLIC');
    }

    return (parsed.table.rows || []).map((row) =>
      (row.c || []).map((cell) => {
        if (!cell) return '';
        if (typeof cell.f === 'string') return cell.f;
        if (cell.v === null || cell.v === undefined) return '';
        return String(cell.v);
      }),
    );
  }

  async getAllPublicTabRows(
    spreadsheetId: string,
  ): Promise<Record<keyof typeof SHEET_TABS, string[][]>> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    const keys = Object.keys(SHEET_TABS) as Array<keyof typeof SHEET_TABS>;
    const apiKey = (process.env.GOOGLE_SHEETS_API_KEY || '').trim();

    if (apiKey) {
      const params = keys
        .map((k) => `ranges=${encodeURIComponent(`${SHEET_TABS[k]}!A1:Z5000`)}`)
        .join('&');
      const res = await fetch(
        `${this.sheetsBase}/${safeId}/values:batchGet?${params}&key=${encodeURIComponent(apiKey)}`,
      );
      if (res.ok) {
        const data = (await res.json()) as {
          valueRanges?: Array<{ values?: string[][] }>;
        };
        const out = {} as Record<keyof typeof SHEET_TABS, string[][]>;
        keys.forEach((k, i) => {
          out[k] = data.valueRanges?.[i]?.values || [];
        });
        return out;
      }
      if (res.status === 403 || res.status === 401) {
        throw new ForbiddenException('SHEET_NOT_PUBLIC');
      }
    }

    const result = {} as Record<keyof typeof SHEET_TABS, string[][]>;
    await Promise.all(
      keys.map(async (k) => {
        const url = `https://docs.google.com/spreadsheets/d/${safeId}/gviz/tq?tqx=out:json&headers=0&sheet=${encodeURIComponent(SHEET_TABS[k])}`;
        try {
          const res = await fetch(url, { redirect: 'follow' });
          if (!res.ok) {
            if (res.status === 401 || res.status === 403) {
              throw new ForbiddenException('SHEET_NOT_PUBLIC');
            }
            if (res.status === 404) {
              if (k === 'users') {
                result[k] = [];
                return;
              }
              throw new NotFoundException('Requested Google Spreadsheet was not found.');
            }
            if (k === 'users') {
              result[k] = [];
              return;
            }
            throw new BadGatewayException(`Failed to read public sheet (${res.status}).`);
          }
          const contentType = res.headers.get('content-type') || '';
          const text = await res.text();
          // When a sheet is private, Google returns an HTML sign-in page instead of JSON.
          if (
            contentType.includes('text/html') ||
            text.trimStart().startsWith('<!DOCTYPE') ||
            text.trimStart().startsWith('<html')
          ) {
            throw new ForbiddenException('SHEET_NOT_PUBLIC');
          }
          result[k] = this.parseGvizJson(text);
        } catch (err) {
          // Existing sheets created before the Users tab was introduced may not have it yet.
          if (k === 'users' && !(err instanceof ForbiddenException && err.message === 'SHEET_NOT_PUBLIC')) {
            result[k] = [];
            return;
          }
          throw err;
        }
      }),
    );

    return result;
  }

  /** Check whether the owner's spreadsheet already allows "Anyone with the link" to view */
  async getPublicReadStatus(token: string, spreadsheetId: string): Promise<boolean> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    try {
      const data = await this.googleFetch<{
        permissions?: Array<{ id?: string; type?: string; role?: string }>;
      }>(`${this.driveBase}/${safeId}/permissions?fields=permissions(id,type,role)`, token);
      return Boolean(
        (data.permissions || []).some(
          (p) => p.type === 'anyone' && (p.role === 'reader' || p.role === 'commenter' || p.role === 'writer'),
        ),
      );
    } catch {
      return false;
    }
  }

  /** Toggle "Anyone with the link -> Viewer" permission on the owner's master Google Sheet */
  async setPublicReadPermission(
    token: string,
    spreadsheetId: string,
    enabled: boolean,
  ): Promise<boolean> {
    const safeId = assertSpreadsheetId(spreadsheetId);
    if (enabled) {
      await this.googleFetch(`${this.driveBase}/${safeId}/permissions`, token, {
        method: 'POST',
        body: JSON.stringify({ role: 'reader', type: 'anyone' }),
      });
      return true;
    }

    const data = await this.googleFetch<{
      permissions?: Array<{ id?: string; type?: string }>;
    }>(`${this.driveBase}/${safeId}/permissions?fields=permissions(id,type)`, token);

    const anyonePerms = (data.permissions || []).filter((p) => p.type === 'anyone' && p.id);
    for (const perm of anyonePerms) {
      await this.googleFetch(`${this.driveBase}/${safeId}/permissions/${perm.id}`, token, {
        method: 'DELETE',
      });
    }
    return false;
  }
}
