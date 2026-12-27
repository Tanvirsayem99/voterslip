import {
  AppUser,
  AuthMeResponse,
  AuthSessionResponse,
  CandidateProfile,
  MasterSheetStatus,
  PrintLog,
  PrintMode,
  PublicMetaResponse,
  SpreadsheetInfo,
  ViewerWorkspaceResponse,
  Voter,
  WorkspaceBrand,
} from '../types';
import { getAccessToken, getCurrentViewerToken } from './firebase';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function parseError(res: Response): Promise<never> {
  let message = `Request failed (${res.status})`;
  let code: string | undefined;
  try {
    const data = (await res.json()) as {
      message?: string | string[] | { code?: string; message?: string };
      error?: string;
      code?: string;
    };
    if (typeof data.code === 'string') code = data.code;
    if (Array.isArray(data.message)) {
      message = data.message.join(', ');
    } else if (typeof data.message === 'object' && data.message !== null) {
      if (data.message.code) code = data.message.code;
      if (data.message.message) message = data.message.message;
    } else if (typeof data.message === 'string') {
      message = data.message;
    } else if (data.error) {
      message = data.error;
    }
  } catch {
    // keep default message
  }
  throw new ApiError(message, res.status, code);
}

async function publicRequest<T>(path: string): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) await parseError(res);
  return (await res.json()) as T;
}

async function viewerRequest<T>(
  path: string,
  options: RequestInit = {},
  explicitToken?: string,
): Promise<T> {
  const token = explicitToken || (await getCurrentViewerToken());
  if (!token) {
    throw new ApiError('Please sign in with Google to continue.', 401);
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) await parseError(res);
  return (await res.json()) as T;
}

async function adminRequest<T>(
  path: string,
  options: RequestInit = {},
  explicitToken?: string,
): Promise<T> {
  const token = explicitToken || getAccessToken();
  if (!token) {
    throw new ApiError('Admin Google Sheets session required. Please sign in as Admin.', 401);
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) await parseError(res);
  return (await res.json()) as T;
}

export interface BootstrapResponse {
  spreadsheet: SpreadsheetInfo;
  masterStatus: MasterSheetStatus;
  brand: WorkspaceBrand;
  candidates: CandidateProfile[];
  voters: Voter[];
  printLogs: PrintLog[];
  users: AppUser[];
}

export const apiClient = {
  /** Branding-only public metadata for the sign-in screen (no voter/user records) */
  getPublicMeta() {
    return publicRequest<PublicMetaResponse>('/public/meta');
  },

  /** Records Gmail login & checks if blocked (accepts Firebase ID token or OAuth access token) */
  createSession(token?: string) {
    return viewerRequest<AuthSessionResponse>(
      '/auth/session',
      { method: 'POST', body: JSON.stringify({}) },
      token,
    );
  },

  /** Read-only workspace for ANY verified, non-blocked Gmail user */
  getViewerWorkspace(token?: string) {
    return viewerRequest<ViewerWorkspaceResponse>('/viewer/workspace', {}, token);
  },

  getAuthMe(token?: string) {
    return viewerRequest<AuthMeResponse>('/auth/me', {}, token);
  },

  // --- Admin User Access Management (Google Sheet `Users` tab) ---
  listAdminUsers(spreadsheetId: string) {
    return adminRequest<{ users: AppUser[]; syncedToSheet: boolean }>(
      `/admin/users?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
    );
  },

  syncAdminUsers(spreadsheetId: string) {
    return adminRequest<{ users: AppUser[]; syncedToSheet: boolean }>(
      `/admin/users/sync?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'POST', body: JSON.stringify({}) },
    );
  },

  updateAdminUser(
    spreadsheetId: string,
    email: string,
    payload: { status?: 'active' | 'blocked'; notes?: string },
  ) {
    return adminRequest<{ users: AppUser[] }>(
      `/admin/users/${encodeURIComponent(email)}?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
    );
  },

  deleteAdminUser(spreadsheetId: string, email: string) {
    return adminRequest<{ users: AppUser[] }>(
      `/admin/users/${encodeURIComponent(email)}?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'DELETE' },
    );
  },

  // --- Admin Master Sheet & CRUD Routes ---
  setMasterSheet(spreadsheetId: string, makePublic?: boolean) {
    return adminRequest<MasterSheetStatus>('/admin/master-sheet', {
      method: 'POST',
      body: JSON.stringify({ spreadsheetId, makePublic }),
    });
  },

  setMasterPublicAccess(spreadsheetId: string, enabled: boolean) {
    return adminRequest<MasterSheetStatus>('/admin/master-sheet/public-access', {
      method: 'POST',
      body: JSON.stringify({ spreadsheetId, enabled }),
    });
  },

  listSpreadsheets(token?: string) {
    return adminRequest<{ spreadsheets: SpreadsheetInfo[] }>('/spreadsheets', {}, token);
  },

  createSpreadsheet(title: string, token?: string) {
    return adminRequest<{ spreadsheet: SpreadsheetInfo }>(
      '/spreadsheets',
      { method: 'POST', body: JSON.stringify({ title }) },
      token,
    );
  },

  bootstrap(spreadsheetId?: string, token?: string) {
    const qs = spreadsheetId
      ? `?spreadsheetId=${encodeURIComponent(spreadsheetId)}`
      : '';
    return adminRequest<BootstrapResponse>(`/workspace/bootstrap${qs}`, {}, token);
  },

  saveBrand(spreadsheetId: string, brand: WorkspaceBrand) {
    return adminRequest<{ brand: WorkspaceBrand }>(
      `/workspace/brand?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'PUT', body: JSON.stringify(brand) },
    );
  },

  saveCandidate(spreadsheetId: string, candidate: CandidateProfile) {
    return adminRequest<{ candidate: CandidateProfile }>(
      `/workspace/candidates/${encodeURIComponent(candidate.id)}?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'PUT', body: JSON.stringify(candidate) },
    );
  },

  activateCandidate(spreadsheetId: string, candidateId: string) {
    return adminRequest<{ candidates: CandidateProfile[] }>(
      `/workspace/candidates/${encodeURIComponent(candidateId)}/activate?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'POST', body: JSON.stringify({}) },
    );
  },

  deleteCandidate(spreadsheetId: string, candidateId: string) {
    return adminRequest<{ deleted: boolean }>(
      `/workspace/candidates/${encodeURIComponent(candidateId)}?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'DELETE' },
    );
  },

  saveVoter(spreadsheetId: string, voter: Voter) {
    return adminRequest<{ voter: Voter }>(
      `/workspace/voters/${encodeURIComponent(voter.id)}?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'PUT', body: JSON.stringify(voter) },
    );
  },

  batchUpsertVoters(spreadsheetId: string, voters: Voter[]) {
    return adminRequest<{ voters: Voter[] }>(
      `/workspace/voters/batch?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'POST', body: JSON.stringify({ voters }) },
    );
  },

  deleteVoter(spreadsheetId: string, voterId: string) {
    return adminRequest<{ deleted: boolean }>(
      `/workspace/voters/${encodeURIComponent(voterId)}?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'DELETE' },
    );
  },

  recordPrintLog(
    spreadsheetId: string,
    payload: {
      voterIds: string[];
      candidateId: string;
      mode: PrintMode;
      summaryLabel: string;
    },
  ) {
    return adminRequest<{ log: PrintLog; updatedVoterIds: string[] }>(
      `/workspace/print-logs?spreadsheetId=${encodeURIComponent(spreadsheetId)}`,
      { method: 'POST', body: JSON.stringify(payload) },
    );
  },
};
