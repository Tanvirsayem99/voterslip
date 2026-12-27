import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

/** Exact Google Workspace OAuth scopes requested ONLY when Admin signs in */
export const ADMIN_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
];

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Standard Google sign-in for ALL normal users (NO Sheets/Drive scopes!)
export const userGoogleProvider = new GoogleAuthProvider();
userGoogleProvider.setCustomParameters({ prompt: 'select_account' });

// Elevated Google sign-in for Admin ONLY (grants Sheets + Drive access to manage the master sheet)
export const adminGoogleProvider = new GoogleAuthProvider();
ADMIN_SCOPES.forEach((scope) => adminGoogleProvider.addScope(scope));
adminGoogleProvider.setCustomParameters({ prompt: 'select_account' });

// Strict in-memory OAuth access token cache for Admin only (never in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

export const initAuth = (
  onAuthUser?: (user: User, adminAccessToken: string | null) => void,
  onAuthSignedOut?: () => void,
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (!isSigningIn) {
        onAuthUser?.(user, cachedAccessToken);
      }
    } else {
      cachedAccessToken = null;
      onAuthSignedOut?.();
    }
  });
};

/**
 * Standard Gmail sign-in for ANY user (view/search/print only).
 * Does NOT request Google Sheets or Drive permissions, so every Gmail user can sign in cleanly.
 */
export const userGoogleSignIn = async (): Promise<{
  user: User;
  idToken: string;
}> => {
  try {
    isSigningIn = true;
    cachedAccessToken = null;
    const result = await signInWithPopup(auth, userGoogleProvider);
    const idToken = await result.user.getIdToken(true);
    return { user: result.user, idToken };
  } finally {
    isSigningIn = false;
  }
};

/**
 * Admin Google sign-in (owner account only) that requests Sheets + Drive access
 * so the Admin can edit records, sync the Users tab, and manage public access.
 */
export const adminGoogleSignIn = async (
  loginHint?: string,
): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const provider = new GoogleAuthProvider();
    ADMIN_SCOPES.forEach((scope) => provider.addScope(scope));
    if (loginHint) {
      provider.setCustomParameters({ login_hint: loginHint });
    } else {
      provider.setCustomParameters({ prompt: 'select_account' });
    }
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Sheets access token from sign-in.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const getCurrentViewerToken = async (): Promise<string | null> => {
  if (cachedAccessToken) return cachedAccessToken;
  const current = auth.currentUser;
  if (!current) return null;
  try {
    return await current.getIdToken();
  } catch {
    return null;
  }
};

export const clearAccessToken = () => {
  cachedAccessToken = null;
};

export const logout = async () => {
  cachedAccessToken = null;
  await auth.signOut();
};
