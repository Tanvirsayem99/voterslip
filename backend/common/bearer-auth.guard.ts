import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  googleAccessToken: string;
  authType: 'oauth_access_token' | 'firebase_id_token';
  userEmail: string;
  displayName: string;
  photoUrl: string;
  emailVerified: boolean;
  isOwner: boolean;
}

interface CachedTokenIdentity {
  email: string;
  displayName: string;
  photoUrl: string;
  emailVerified: boolean;
  expiresAt: number;
}

interface JwkKey {
  kid: string;
  kty: string;
  n: string;
  e: string;
  alg?: string;
  use?: string;
}

const DEFAULT_OWNER_EMAIL = 'haidersayem28@gmail.com';
const TOKEN_CACHE_TTL_MS = 5 * 60 * 1000;
const JWKS_CACHE_TTL_MS = 60 * 60 * 1000;
const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const tokenIdentityCache = new Map<string, CachedTokenIdentity>();
let cachedJwks: { keys: Map<string, crypto.KeyObject>; expiresAt: number } | null = null;
let cachedFirebaseProjectId: string | null = null;

function getFirebaseProjectId(): string {
  if (cachedFirebaseProjectId) return cachedFirebaseProjectId;
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
    if (raw.projectId) {
      cachedFirebaseProjectId = raw.projectId;
      return raw.projectId;
    }
  } catch {
    // Fallback below
  }
  return process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0940964988';
}

export function getConfiguredOwnerEmails(): string[] {
  const raw = process.env.ADMIN_OWNER_EMAIL || DEFAULT_OWNER_EMAIL;
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function getConfiguredOwnerEmail(): string {
  return getConfiguredOwnerEmails()[0] || DEFAULT_OWNER_EMAIL;
}

// Admins listed in the sheet's Users tab (role = admin), in addition to ADMIN_OWNER_EMAIL.
const sheetAdmins = new Set<string>();
let refreshSheetAdmins: () => Promise<unknown> = async () => {};

export function setSheetAdmins(emails: string[]): void {
  sheetAdmins.clear();
  emails.forEach((e) => sheetAdmins.add(e));
}

export function setSheetAdminLoader(loader: () => Promise<unknown>): void {
  refreshSheetAdmins = loader;
}

export function isOwnerEmail(email: string): boolean {
  const clean = (email || '').trim().toLowerCase();
  return Boolean(clean && (getConfiguredOwnerEmails().includes(clean) || sheetAdmins.has(clean)));
}

export function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const name = parts[0];
  const visible = name.slice(0, Math.min(2, name.length));
  return `${visible}***@${parts[1]}`;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function base64UrlToBuffer(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

async function getFirebasePublicKeys(): Promise<Map<string, crypto.KeyObject>> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.expiresAt > now) {
    return cachedJwks.keys;
  }

  const res = await fetch(FIREBASE_JWKS_URL);
  if (!res.ok) {
    throw new UnauthorizedException('Unable to verify sign-in certificate.');
  }

  const data = (await res.json()) as { keys?: JwkKey[] };
  const map = new Map<string, crypto.KeyObject>();
  for (const jwk of data.keys || []) {
    if (jwk.kid && jwk.kty === 'RSA' && jwk.n && jwk.e) {
      const keyObj = crypto.createPublicKey({
        key: { kty: 'RSA', n: jwk.n, e: jwk.e },
        format: 'jwk',
      });
      map.set(jwk.kid, keyObj);
    }
  }

  cachedJwks = { keys: map, expiresAt: now + JWKS_CACHE_TTL_MS };
  return map;
}

/**
 * Cryptographically verifies a Firebase Auth ID token (RS256 JWT) using
 * Google's official public JWKS. Requires zero secrets and zero extra scopes.
 */
async function resolveFirebaseIdTokenIdentity(idToken: string): Promise<CachedTokenIdentity> {
  const digest = `fb:${hashToken(idToken)}`;
  const now = Date.now();
  const cached = tokenIdentityCache.get(digest);
  if (cached && cached.expiresAt > now) {
    return cached;
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new UnauthorizedException('Invalid sign-in token format.');
  }

  let header: { alg?: string; kid?: string };
  let payload: {
    aud?: string;
    iss?: string;
    exp?: number;
    iat?: number;
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };
  try {
    header = JSON.parse(base64UrlToBuffer(parts[0]).toString('utf8'));
    payload = JSON.parse(base64UrlToBuffer(parts[1]).toString('utf8'));
  } catch {
    throw new UnauthorizedException('Malformed sign-in token.');
  }

  if (header.alg !== 'RS256' || !header.kid) {
    throw new UnauthorizedException('Unsupported sign-in token algorithm.');
  }

  const projectId = getFirebaseProjectId();
  const nowSec = Math.floor(now / 1000);
  if (
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec
  ) {
    throw new UnauthorizedException('Sign-in session expired or invalid. Please sign in again.');
  }

  const keys = await getFirebasePublicKeys();
  const pubKey = keys.get(header.kid);
  if (!pubKey) {
    cachedJwks = null;
    const freshKeys = await getFirebasePublicKeys();
    const retryKey = freshKeys.get(header.kid);
    if (!retryKey) {
      throw new UnauthorizedException('Unknown sign-in certificate.');
    }
    const validRetry = crypto.verify(
      'RSA-SHA256',
      Buffer.from(`${parts[0]}.${parts[1]}`),
      retryKey,
      base64UrlToBuffer(parts[2]),
    );
    if (!validRetry) {
      throw new UnauthorizedException('Invalid sign-in token signature.');
    }
  } else {
    const valid = crypto.verify(
      'RSA-SHA256',
      Buffer.from(`${parts[0]}.${parts[1]}`),
      pubKey,
      base64UrlToBuffer(parts[2]),
    );
    if (!valid) {
      throw new UnauthorizedException('Invalid sign-in token signature.');
    }
  }

  const email = (payload.email || '').trim().toLowerCase();
  const emailVerified = payload.email_verified === true;
  if (!email || !emailVerified) {
    throw new UnauthorizedException('A verified Google email address is required.');
  }

  const ttl = Math.min(TOKEN_CACHE_TTL_MS, Math.max(10_000, (payload.exp - nowSec) * 1000 - 15_000));
  const entry: CachedTokenIdentity = {
    email,
    displayName: (payload.name || '').trim().slice(0, 120),
    photoUrl: (payload.picture || '').trim().startsWith('https://')
      ? payload.picture!.trim().slice(0, 300)
      : '',
    emailVerified,
    expiresAt: now + ttl,
  };

  if (tokenIdentityCache.size > 300) {
    tokenIdentityCache.clear();
  }
  tokenIdentityCache.set(digest, entry);
  return entry;
}

async function resolveOAuthTokenIdentity(accessToken: string): Promise<CachedTokenIdentity> {
  // Hash token before caching so raw OAuth tokens are never retained in cache keys.
  const digest = `oa:${hashToken(accessToken)}`;
  const now = Date.now();
  const cached = tokenIdentityCache.get(digest);
  if (cached && cached.expiresAt > now) {
    return cached;
  }

  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
  );
  if (!res.ok) {
    tokenIdentityCache.delete(digest);
    throw new UnauthorizedException(
      'Your Google session expired or is invalid. Please sign in with Google again.',
    );
  }

  const info = (await res.json()) as {
    email?: string;
    email_verified?: string | boolean;
    expires_in?: string | number;
  };

  const email = (info.email || '').trim().toLowerCase();
  const emailVerified = info.email_verified === true || info.email_verified === 'true';
  const expiresInSec = Number(info.expires_in) || 300;
  const ttl = Math.min(TOKEN_CACHE_TTL_MS, Math.max(10_000, expiresInSec * 1000 - 15_000));

  const entry: CachedTokenIdentity = {
    email,
    displayName: '',
    photoUrl: '',
    emailVerified,
    expiresAt: now + ttl,
  };

  if (tokenIdentityCache.size > 300) {
    tokenIdentityCache.clear();
  }
  tokenIdentityCache.set(digest, entry);
  return entry;
}

function extractBearerToken(req: Request): string {
  const authHeader = req.headers?.authorization;
  if (!authHeader || typeof authHeader !== 'string') {
    throw new UnauthorizedException('Missing Authorization Bearer token.');
  }
  const match = authHeader.match(/^Bearer\s+([A-Za-z0-9\-._~+/]+=*)$/);
  if (!match || !match[1] || match[1].length < 16) {
    throw new UnauthorizedException('Invalid Authorization Bearer token format.');
  }
  return match[1];
}

/**
 * Accepts ANY verified Gmail sign-in via either a Firebase ID token (used by
 * normal users with zero Sheets/Drive scopes) or a Google OAuth access token
 * (used by the Admin).
 */
@Injectable()
export class ViewerAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(req);

    // Firebase ID tokens are standard 3-part RS256 JWTs; Google OAuth access tokens are opaque.
    const isJwt = token.split('.').length === 3;
    const identity = isJwt
      ? await resolveFirebaseIdTokenIdentity(token)
      : await resolveOAuthTokenIdentity(token);

    await refreshSheetAdmins();
    req.googleAccessToken = isJwt ? '' : token;
    req.authType = isJwt ? 'firebase_id_token' : 'oauth_access_token';
    req.userEmail = identity.email;
    req.displayName = identity.displayName;
    req.photoUrl = identity.photoUrl;
    req.emailVerified = identity.emailVerified;
    req.isOwner = Boolean(identity.emailVerified && isOwnerEmail(identity.email));
    return true;
  }
}

/**
 * Validates that incoming admin/write API requests supply a genuine Google OAuth
 * Bearer access token (required for Sheets/Drive API calls) and attaches identity.
 */
@Injectable()
export class BearerAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(req);
    const identity = await resolveOAuthTokenIdentity(token);

    await refreshSheetAdmins();
    req.googleAccessToken = token;
    req.authType = 'oauth_access_token';
    req.userEmail = identity.email;
    req.displayName = identity.displayName;
    req.photoUrl = identity.photoUrl;
    req.emailVerified = identity.emailVerified;
    req.isOwner = Boolean(identity.emailVerified && isOwnerEmail(identity.email));
    return true;
  }
}

/**
 * Restricts write, delete, user-control, and master-sheet management endpoints
 * strictly to the configured owner Google account.
 */
@Injectable()
export class OwnerAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!req.isOwner) {
      throw new ForbiddenException(
        'Only the administrator Google account can modify data or manage users.',
      );
    }
    return true;
  }
}