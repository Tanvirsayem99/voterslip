import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BarChart3,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Palette,
  Plus,
  Printer,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import {
  AppUser,
  CandidateProfile,
  Language,
  MasterSheetStatus,
  NavSection,
  PrintLog,
  PrintMode,
  SpreadsheetInfo,
  Voter,
  WorkspaceBrand,
} from './types';
import {
  createDefaultBrand,
  createDefaultCandidates,
  createSampleVoters,
} from './lib/defaults';
import {
  adminGoogleSignIn,
  clearAccessToken,
  getCurrentViewerToken,
  initAuth,
  logout,
  userGoogleSignIn,
} from './lib/firebase';
import { apiClient, ApiError } from './lib/apiClient';
import { applyBrandThemeToDom, T } from './lib/i18n';
import { BrandLogoMark } from './lib/symbols';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { CandidatePanel } from './components/CandidatePanel';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { OverviewPanel } from './components/OverviewPanel';
import { SlipStudioPanel } from './components/SlipStudioPanel';
import { SpreadsheetModal } from './components/SpreadsheetModal';
import { UsersPanel } from './components/UsersPanel';
import { VotersPanel } from './components/VotersPanel';
import { WhiteLabelPanel } from './components/WhiteLabelPanel';

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  action: () => Promise<void>;
}

function WorkspaceApp() {
  const [isCheckingBoot, setIsCheckingBoot] = useState(true);
  const [viewerReady, setViewerReady] = useState(false);
  const [publicNotice, setPublicNotice] = useState<string | null>(null);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwnerSession, setIsOwnerSession] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [spreadsheet, setSpreadsheet] = useState<SpreadsheetInfo | null>(null);
  const [masterStatus, setMasterStatus] = useState<MasterSheetStatus | null>(null);
  const [availableSheets, setAvailableSheets] = useState<SpreadsheetInfo[]>([]);
  const [sheetModalOpen, setSheetModalOpen] = useState(false);
  const [sheetBusy, setSheetBusy] = useState(false);

  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [nav, setNav] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lang, setLang] = useState<Language>('bn');

  const [brand, setBrand] = useState<WorkspaceBrand>(() => createDefaultBrand('sheets-owner'));
  const [candidates, setCandidates] = useState<CandidateProfile[]>(() =>
    createDefaultCandidates('sheets-owner'),
  );
  const [voters, setVoters] = useState<Voter[]>([]);
  const [printLogs, setPrintLogs] = useState<PrintLog[]>([]);
  const [appUsers, setAppUsers] = useState<AppUser[]>([]);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [slipTargetId, setSlipTargetId] = useState<string | null>(null);
  const [batchSlipIds, setBatchSlipIds] = useState<string[]>([]);
  const [newVoterSignal, setNewVoterSignal] = useState(0);

  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const templateSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (templateSaveTimerRef.current) {
        window.clearTimeout(templateSaveTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    applyBrandThemeToDom(brand.primaryColor, brand.accentColor, brand.appName);
  }, [brand.primaryColor, brand.accentColor, brand.appName]);

  const handleBlockedLockout = async () => {
    await logout().catch(() => {});
    setUser(null);
    setIsAdmin(false);
    setIsOwnerSession(false);
    setViewerReady(false);
    setAppUsers([]);
    setVoters([]);
    setBlockedMessage(
      lang === 'bn'
        ? 'আপনার জিমেইল অ্যাকাউন্টটি এডমিন কর্তৃক ব্লক করা হয়েছে। অ্যাক্সেসের জন্য এডমিনের সাথে যোগাযোগ করুন।'
        : 'Your Gmail account has been blocked by the administrator. Please contact the admin for access.',
    );
  };

  const handleApiFailure = (err: unknown) => {
    if (err instanceof ApiError && err.code === 'USER_BLOCKED') {
      void handleBlockedLockout();
      return true;
    }
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      if (err.status === 401) {
        clearAccessToken();
        setIsAdmin(false);
      }
      const msg =
        err.status === 401
          ? lang === 'bn'
            ? 'সেশনের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার সাইন ইন করুন।'
            : 'Your Google session expired. Please sign in again.'
          : err.message;
      setAuthNotice(msg);
      showToast(msg);
      return true;
    }
    const msg = err instanceof Error ? err.message : 'Request failed.';
    setLoadError(msg);
    showToast(msg);
    return false;
  };

  /** Loads branding-only metadata for the login screen (no voter or user data leak) */
  const loadPublicMeta = async () => {
    try {
      const meta = await apiClient.getPublicMeta();
      if (meta.brandMeta) {
        setBrand((prev) => ({
          ...prev,
          appName: meta.brandMeta!.appName,
          tagline: meta.brandMeta!.tagline,
          customDomain: meta.brandMeta!.customDomain,
          primaryColor: meta.brandMeta!.primaryColor,
          accentColor: meta.brandMeta!.accentColor,
          logoType: meta.brandMeta!.logoType,
          logoIcon: meta.brandMeta!.logoIcon,
          logoUrl: meta.brandMeta!.logoUrl,
          footerText: meta.brandMeta!.footerText,
          defaultLanguage: meta.brandMeta!.defaultLanguage,
        }));
        setLang(meta.brandMeta.defaultLanguage || 'bn');
      }
    } catch {
      // Keep default branding if meta isn't reachable yet
    }
  };

  /** Authenticated read-only load for ANY non-blocked Gmail user */
  const loadViewerWorkspace = async (explicitToken?: string) => {
    setLoadingWorkspace(true);
    setLoadError(null);
    try {
      const data = await apiClient.getViewerWorkspace(explicitToken);
      setBlockedMessage(null);
      setIsOwnerSession(data.me?.role === 'admin');
      if (data.configured && data.publicReadable && data.spreadsheet && data.brand) {
        setSpreadsheet(data.spreadsheet);
        setBrand(data.brand);
        setLang(data.brand.defaultLanguage || 'bn');
        setCandidates(
          data.candidates.length > 0
            ? data.candidates
            : createDefaultCandidates('sheets-owner'),
        );
        setVoters(data.voters);
        setPrintLogs(data.printLogs);
        setViewerReady(true);
        setPublicNotice(null);
      } else {
        setViewerReady(false);
        setSpreadsheet(data.spreadsheet);
        setPublicNotice(
          data.configured && !data.publicReadable
            ? lang === 'bn'
              ? 'মাস্টার Google Sheet যুক্ত আছে কিন্তু এখনো প্রাইভেট। এডমিন একবার সাইন ইন করে পাবলিক ভিউ চালু করলেই সকল লগইন করা ইউজার দেখতে পারবেন।'
              : 'The Master Google Sheet is linked but still private. Admin needs to enable Public View once.'
            : lang === 'bn'
            ? 'এডমিন এখনো কোনো একক মাস্টার Google Sheet সংযুক্ত করেননি।'
            : 'Admin has not connected a shared Master Google Sheet yet.',
        );
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'USER_BLOCKED') {
        await handleBlockedLockout();
      } else {
        const msg = err instanceof Error ? err.message : 'Could not load shared Google Sheet.';
        setLoadError(msg);
      }
    } finally {
      setLoadingWorkspace(false);
      setIsCheckingBoot(false);
    }
  };

  /** Authenticated owner load directly via Google Sheets API v4 (includes Users tab sync) */
  const loadAdminWorkspaceFromSheets = async (targetSheetId?: string, explicitToken?: string) => {
    setLoadingWorkspace(true);
    setLoadError(null);
    try {
      const data = await apiClient.bootstrap(targetSheetId, explicitToken);
      setSpreadsheet(data.spreadsheet);
      setMasterStatus(data.masterStatus);
      setBrand(data.brand);
      setLang(data.brand.defaultLanguage || 'bn');
      setCandidates(
        data.candidates.length > 0
          ? data.candidates
          : createDefaultCandidates('sheets-owner'),
      );
      setVoters(data.voters);
      setPrintLogs(data.printLogs);
      setAppUsers(data.users || []);
      setIsAdmin(true);
      setIsOwnerSession(true);
      setViewerReady(true);
      setPublicNotice(null);
      setBlockedMessage(null);
    } catch (err) {
      handleApiFailure(err);
    } finally {
      setLoadingWorkspace(false);
      setIsCheckingBoot(false);
    }
  };

  useEffect(() => {
    void loadPublicMeta();

    const unsubscribe = initAuth(
      async (signedInUser, adminToken) => {
        setUser(signedInUser);
        if (adminToken) {
          try {
            const me = await apiClient.getAuthMe(adminToken);
            if (me.isOwner) {
              await loadAdminWorkspaceFromSheets(undefined, adminToken);
              return;
            }
          } catch {
            clearAccessToken();
          }
        }
        // Restored normal Gmail session (Firebase ID token)
        const idToken = await getCurrentViewerToken();
        if (idToken) {
          await loadViewerWorkspace(idToken);
        } else {
          setIsCheckingBoot(false);
        }
      },
      () => {
        setUser(null);
        setIsAdmin(false);
        setIsOwnerSession(false);
        setViewerReady(false);
        setIsCheckingBoot(false);
      },
    );
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Activates Google Sheets write access strictly for the verified Admin Gmail */
  const handleEnableAdminSheets = async (hintEmail?: string, fallbackIdToken?: string) => {
    setSigningIn(true);
    setAuthNotice(null);
    try {
      const adminRes = await adminGoogleSignIn(hintEmail);
      setUser(adminRes.user);
      const me = await apiClient.getAuthMe(adminRes.accessToken);
      if (!me.isOwner) {
        clearAccessToken();
        setIsAdmin(false);
        setIsOwnerSession(false);
        const idToken = await adminRes.user.getIdToken();
        await loadViewerWorkspace(idToken);
        return;
      }
      await apiClient.createSession(adminRes.accessToken);
      await loadAdminWorkspaceFromSheets(undefined, adminRes.accessToken);
      showToast(lang === 'bn' ? 'স্বয়ংক্রিয়ভাবে এডমিন মোড চালু হয়েছে' : 'Admin access unlocked automatically');
    } catch (err) {
      console.warn('Admin Sheets authorization skipped/blocked:', err);
      // Graceful fallback so the verified Admin still sees data immediately and can click once to connect Sheets.
      if (fallbackIdToken) {
        await loadViewerWorkspace(fallbackIdToken);
      }
      setAuthNotice(
        lang === 'bn'
          ? 'এডমিন হিসেবে শনাক্ত করা হয়েছে! ইডিট ও ইউজার নিয়ন্ত্রণের জন্য উপরের বাটনে ক্লিক করে Google Sheets অনুমতি দিন।'
          : 'Recognized as Admin! Click the button above to grant Google Sheets edit permission.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  /**
   * SINGLE unified Gmail login button:
   * - Normal Gmail users get instant read-only access with ZERO Sheets/Drive scopes.
   * - Admin Gmail automatically detects ownership and unlocks full Admin edit access.
   */
  const handleUnifiedSignIn = async () => {
    setSigningIn(true);
    setAuthNotice(null);
    setBlockedMessage(null);
    try {
      const res = await userGoogleSignIn();
      setUser(res.user);
      setIsAdmin(false);
      const session = await apiClient.createSession(res.idToken);
      setIsOwnerSession(session.isOwner);

      if (session.isOwner) {
        await handleEnableAdminSheets(res.user.email || undefined, res.idToken);
        return;
      }

      await loadViewerWorkspace(res.idToken);
      showToast(
        lang === 'bn'
          ? 'সফলভাবে জিমেইল দিয়ে লগইন হয়েছে'
          : 'Signed in with Gmail',
      );
    } catch (err) {
      if (err instanceof ApiError && err.code === 'USER_BLOCKED') {
        await handleBlockedLockout();
      } else {
        console.error('Gmail Sign-In failed:', err);
        setAuthNotice(
          lang === 'bn'
            ? 'জিমেইল লগইন বাতিল বা ব্লক হয়েছে। অনুগ্রহ করে পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।'
            : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.',
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setIsAdmin(false);
    setIsOwnerSession(false);
    setViewerReady(false);
    setUser(null);
    setMasterStatus(null);
    setAvailableSheets([]);
    setAppUsers([]);
    setVoters([]);
    setNav('overview');
    setAuthNotice(null);
    setPublicNotice(null);
    setBlockedMessage(null);
  };

  const handleSyncUsers = async () => {
    if (!spreadsheet || !isAdmin) return;
    setLoadingUsers(true);
    try {
      const res = await apiClient.syncAdminUsers(spreadsheet.id);
      setAppUsers(res.users);
      showToast(
        lang === 'bn'
          ? 'Users ট্যাব সফলভাবে সিঙ্ক হয়েছে'
          : 'Synced with Google Sheet Users tab',
      );
    } catch (err) {
      handleApiFailure(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleToggleUserBlock = (target: AppUser) => {
    if (!spreadsheet || !isAdmin || target.role === 'admin') return;
    const nextStatus: 'active' | 'blocked' =
      target.status === 'blocked' ? 'active' : 'blocked';
    requestConfirm({
      title:
        nextStatus === 'blocked'
          ? lang === 'bn'
            ? 'ইউজারকে ব্লক করবেন?'
            : 'Block This User?'
          : lang === 'bn'
          ? 'ইউজারকে আনব্লক করবেন?'
          : 'Unblock This User?',
      description:
        nextStatus === 'blocked'
          ? lang === 'bn'
            ? `${target.email} অ্যাকাউন্টটি ব্লক করলে তিনি আর ভোটার তথ্য দেখতে পারবেন না। Google Sheet-এর Users ট্যাবেও status "blocked" হিসেবে আপডেট হবে।`
            : `Blocking ${target.email} prevents them from viewing voter data. This updates the Users tab in Google Sheets.`
          : lang === 'bn'
          ? `${target.email} অ্যাকাউন্টটিকে পুনরায় অ্যাক্সেস দেওয়া হবে এবং Users ট্যাবে status "active" হিসেবে আপডেট হবে।`
          : `Unblocking ${target.email} restores read-only access and sets status to "active" in the Users tab.`,
      confirmLabel:
        nextStatus === 'blocked'
          ? lang === 'bn'
            ? 'ব্লক করুন'
            : 'Block User'
          : lang === 'bn'
          ? 'আনব্লক করুন'
          : 'Unblock User',
      destructive: nextStatus === 'blocked',
      action: async () => {
        const res = await apiClient.updateAdminUser(spreadsheet.id, target.email, {
          status: nextStatus,
        });
        setAppUsers(res.users);
        showToast(
          nextStatus === 'blocked'
            ? lang === 'bn'
              ? 'ইউজার ব্লক করা হয়েছে'
              : 'User blocked'
            : lang === 'bn'
            ? 'ইউজার আনব্লক করা হয়েছে'
            : 'User unblocked',
        );
      },
    });
  };

  const handleSaveUserNotes = async (email: string, notes: string) => {
    if (!spreadsheet || !isAdmin) return;
    try {
      const res = await apiClient.updateAdminUser(spreadsheet.id, email, { notes });
      setAppUsers(res.users);
      showToast(lang === 'bn' ? 'নোট সংরক্ষিত হয়েছে' : 'Note saved to Users tab');
    } catch (err) {
      handleApiFailure(err);
    }
  };

  const handleAddPreBlockUser = async (email: string, notes: string) => {
    if (!spreadsheet || !isAdmin) return;
    try {
      const res = await apiClient.updateAdminUser(spreadsheet.id, email, {
        status: 'blocked',
        notes,
      });
      setAppUsers(res.users);
      showToast(
        lang === 'bn'
          ? `${email} ব্লক তালিকায় যোগ হয়েছে`
          : `${email} added as blocked`,
      );
    } catch (err) {
      handleApiFailure(err);
    }
  };

  const handleDeleteUserRecord = (target: AppUser) => {
    if (!spreadsheet || !isAdmin || target.role === 'admin') return;
    requestConfirm({
      title: lang === 'bn' ? 'ইউজার রেকর্ড মুছে ফেলবেন?' : 'Remove User Record?',
      description:
        lang === 'bn'
          ? `${target.email} রেকর্ডটি Google Sheet-এর Users ট্যাব থেকে মুছে ফেলা হবে।`
          : `Remove ${target.email} from the Users tab in Google Sheets?`,
      confirmLabel: T[lang].delete,
      destructive: true,
      action: async () => {
        const res = await apiClient.deleteAdminUser(spreadsheet.id, target.email);
        setAppUsers(res.users);
        showToast(lang === 'bn' ? 'ইউজার রেকর্ড মুছে ফেলা হয়েছে' : 'User record removed');
      },
    });
  };

  const openSpreadsheetModal = async () => {
    if (!isAdmin) return;
    setSheetModalOpen(true);
    try {
      const res = await apiClient.listSpreadsheets();
      setAvailableSheets(res.spreadsheets);
    } catch (err) {
      handleApiFailure(err);
    }
  };

  const handleSwitchSpreadsheet = async (sheetId: string) => {
    setSheetBusy(true);
    try {
      const status = await apiClient.setMasterSheet(sheetId, false);
      setMasterStatus(status);
      await loadAdminWorkspaceFromSheets(sheetId);
      setSheetModalOpen(false);
      showToast(lang === 'bn' ? 'মাস্টার Google Sheet সংযুক্ত হয়েছে' : 'Master sheet connected');
    } catch (err) {
      handleApiFailure(err);
    } finally {
      setSheetBusy(false);
    }
  };

  const handleCreateSpreadsheet = async (title: string) => {
    setSheetBusy(true);
    try {
      const res = await apiClient.createSpreadsheet(title);
      await loadAdminWorkspaceFromSheets(res.spreadsheet.id);
      setSheetModalOpen(false);
      showToast(lang === 'bn' ? 'নতুন Google Sheet তৈরি হয়েছে' : 'New spreadsheet created');
    } catch (err) {
      handleApiFailure(err);
    } finally {
      setSheetBusy(false);
    }
  };

  const requestConfirm = (state: ConfirmState) => setConfirmState(state);

  const handleTogglePublicAccess = (sheetId: string, enabled: boolean) => {
    requestConfirm({
      title: enabled
        ? lang === 'bn'
          ? 'সব লগইন ইউজারের জন্য শিট রিড-এক্সেস চালু করবেন?'
          : 'Enable Viewer Access via Master Sheet?'
        : lang === 'bn'
        ? 'শিটের রিড-এক্সেস বন্ধ করবেন?'
        : 'Disable Sheet Read Access?',
      description: enabled
        ? lang === 'bn'
          ? 'Google Drive-এ এই একক মাস্টার শিটটি "Anyone with the link → Viewer" হিসেবে সেট হবে যাতে ব্যাকএন্ড যেকোনো লগইন করা (এবং আনব্লকড) জিমেইল ইউজারকে ডাটা দেখাতে পারে। নরমাল ইউজারদের কখনো Google Sheets অনুমতি দিতে হবে না এবং কেউ এডিট করতে পারবে না।'
          : 'This sets "Anyone with the link can view" so the server can serve read-only voter data to every verified, non-blocked Gmail user without asking them for Sheets permissions. Only Admin can edit.'
        : lang === 'bn'
        ? 'পাবলিক রিড বন্ধ করলে নরমাল জিমেইল ইউজাররা আর ডাটা দেখতে পারবেন না।'
        : 'Disabling this restricts read access to your Admin Google account only.',
      confirmLabel: enabled
        ? lang === 'bn'
          ? 'পাবলিক ভিউ চালু করুন'
          : 'Enable Public View'
        : lang === 'bn'
        ? 'প্রাইভেট করুন'
        : 'Make Private',
      destructive: !enabled,
      action: async () => {
        setSheetBusy(true);
        try {
          const status = await apiClient.setMasterPublicAccess(sheetId, enabled);
          setMasterStatus(status);
          showToast(
            enabled
              ? lang === 'bn'
                ? 'সকল লগইন ইউজারের জন্য ভিউ চালু হয়েছে!'
                : 'Viewer access enabled!'
              : lang === 'bn'
              ? 'শিটটি প্রাইভেট করা হয়েছে'
              : 'Spreadsheet is now private',
          );
        } finally {
          setSheetBusy(false);
        }
      },
    });
  };

  const runConfirmed = async () => {
    if (!confirmState) return;
    setConfirmLoading(true);
    try {
      await confirmState.action();
    } catch (err) {
      handleApiFailure(err);
    } finally {
      setConfirmLoading(false);
      setConfirmState(null);
    }
  };

  const activeCandidate =
    candidates.find((c) => c.isActive) ||
    candidates[0] ||
    createDefaultCandidates('sheets-owner')[0];

  const handleSaveBrand = async (next: WorkspaceBrand) => {
    if (!spreadsheet || !isAdmin) return;
    requestConfirm({
      title: lang === 'bn' ? 'ব্র্যান্ডিং সেটিংস আপডেট করবেন?' : 'Update Brand Settings?',
      description:
        lang === 'bn'
          ? `"${spreadsheet.title}" শিটের Brand ট্যাবে নতুন লোগো, রঙ ও ডোমেইন তথ্য সংরক্ষণ করা হবে।`
          : `Update the Brand tab inside "${spreadsheet.title}" with your new logo, color scheme, and domain configuration.`,
      confirmLabel: T[lang].save,
      action: async () => {
        setSaving(true);
        try {
          const res = await apiClient.saveBrand(spreadsheet.id, next);
          setBrand(res.brand);
          setLang(res.brand.defaultLanguage);
          showToast(T[lang].savedSuccess);
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const handleResetBrand = () => {
    const def = createDefaultBrand('sheets-owner');
    setBrand(def);
    setLang(def.defaultLanguage);
  };

  const handleSelectActiveCandidate = async (id: string) => {
    if (!spreadsheet || !isAdmin) return;
    setCandidates((prev) => prev.map((c) => ({ ...c, isActive: c.id === id })));
    try {
      const res = await apiClient.activateCandidate(spreadsheet.id, id);
      setCandidates(res.candidates);
    } catch (err) {
      handleApiFailure(err);
    }
  };

  const handleSaveCandidate = async (candidate: CandidateProfile) => {
    if (!spreadsheet || !isAdmin) return;
    setSaving(true);
    try {
      const res = await apiClient.saveCandidate(spreadsheet.id, {
        ...candidate,
        isActive: true,
      });
      setCandidates((prev) => {
        const exists = prev.some((c) => c.id === res.candidate.id);
        const mapped = prev.map((c) => ({
          ...c,
          isActive: c.id === res.candidate.id,
        }));
        return exists
          ? mapped.map((c) => (c.id === res.candidate.id ? res.candidate : c))
          : [...mapped, res.candidate];
      });
      showToast(T[lang].savedSuccess);
    } catch (err) {
      handleApiFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCandidate = async (id: string) => {
    if (!spreadsheet || !isAdmin || candidates.length <= 1) return;
    const target = candidates.find((c) => c.id === id);
    requestConfirm({
      title: lang === 'bn' ? 'প্রার্থী প্রোফাইল মুছে ফেলবেন?' : 'Delete Candidate Profile?',
      description:
        lang === 'bn'
          ? `"${target?.name || ''}" প্রোফাইলটি Google Sheet-এর Candidates ট্যাব থেকে স্থায়ীভাবে মুছে ফেলা হবে।`
          : `Permanently delete "${target?.name || ''}" from the Candidates tab in "${spreadsheet.title}"?`,
      confirmLabel: T[lang].delete,
      destructive: true,
      action: async () => {
        await apiClient.deleteCandidate(spreadsheet.id, id);
        setCandidates((prev) => {
          const next = prev.filter((c) => c.id !== id);
          if (next.length > 0 && !next.some((c) => c.isActive)) {
            next[0] = { ...next[0], isActive: true };
          }
          return next;
        });
        showToast(lang === 'bn' ? 'প্রার্থী মুছে ফেলা হয়েছে' : 'Candidate removed');
      },
    });
  };

  const handleUpdateCandidateTemplate = (partial: Partial<CandidateProfile>) => {
    const next = { ...activeCandidate, ...partial };
    setCandidates((prev) => prev.map((c) => (c.id === activeCandidate.id ? next : c)));
    if (spreadsheet && isAdmin) {
      if (templateSaveTimerRef.current) {
        window.clearTimeout(templateSaveTimerRef.current);
      }
      templateSaveTimerRef.current = window.setTimeout(() => {
        apiClient.saveCandidate(spreadsheet.id, next).catch((err) => handleApiFailure(err));
      }, 1200);
    }
  };

  const handleSaveVoter = async (voter: Voter) => {
    if (!spreadsheet || !isAdmin) return;
    try {
      const res = await apiClient.saveVoter(spreadsheet.id, voter);
      setVoters((prev) => {
        const exists = prev.some((v) => v.id === res.voter.id);
        const list = exists
          ? prev.map((v) => (v.id === res.voter.id ? res.voter : v))
          : [...prev, res.voter];
        return list.sort((a, b) => a.serialNo - b.serialNo);
      });
      showToast(T[lang].savedSuccess);
    } catch (err) {
      handleApiFailure(err);
    }
  };

  const handleDeleteVoter = async (voterId: string) => {
    if (!spreadsheet || !isAdmin) return;
    const target = voters.find((v) => v.id === voterId);
    requestConfirm({
      title: lang === 'bn' ? 'ভোটার তথ্য মুছে ফেলবেন?' : 'Delete Voter from Sheet?',
      description:
        lang === 'bn'
          ? `"${target?.name || ''}" (ক্রমিক ${target?.serialNo || ''}) রেকর্ডটি "${spreadsheet.title}" শিটের Voters ট্যাব থেকে স্থায়ীভাবে মুছে ফেলা হবে।`
          : `Permanently delete "${target?.name || ''}" (Serial ${target?.serialNo || ''}) from the Voters tab in "${spreadsheet.title}"?`,
      confirmLabel: T[lang].delete,
      destructive: true,
      action: async () => {
        await apiClient.deleteVoter(spreadsheet.id, voterId);
        setVoters((prev) => prev.filter((v) => v.id !== voterId));
        showToast(lang === 'bn' ? 'ভোটার মুছে ফেলা হয়েছে' : 'Voter removed');
      },
    });
  };

  const handleImportVoters = async (imported: Voter[]) => {
    if (!spreadsheet || !isAdmin) return;
    requestConfirm({
      title: lang === 'bn' ? 'Google Sheet-এ ভোটার তালিকা যোগ করবেন?' : 'Import Voters to Google Sheet?',
      description:
        lang === 'bn'
          ? `${imported.length} টি ভোটার রেকর্ড "${spreadsheet.title}" শিটের Voters ট্যাবে সংরক্ষণ করা হবে।`
          : `Add/update ${imported.length} voter row(s) inside the Voters tab of "${spreadsheet.title}"?`,
      confirmLabel: lang === 'bn' ? 'ইমপোর্ট করুন' : 'Import Now',
      action: async () => {
        const res = await apiClient.batchUpsertVoters(spreadsheet.id, imported);
        setVoters(res.voters);
        showToast(
          lang === 'bn'
            ? `${imported.length} জন ভোটার সংরক্ষিত হয়েছে`
            : `${imported.length} voters saved to Google Sheet`,
        );
      },
    });
  };

  const handleLoadSampleVoters = async () => {
    if (!spreadsheet || !isAdmin) return;
    const samples = createSampleVoters('sheets-owner');
    requestConfirm({
      title: lang === 'bn' ? 'নমুনা ভোটার তালিকা যোগ করবেন?' : 'Add Sample Voters to Sheet?',
      description:
        lang === 'bn'
          ? `আপনার "${spreadsheet.title}" শিটের Voters ট্যাবে ২৪টি নমুনা ভোটার রেকর্ড যোগ করা হবে।`
          : `Append 24 sample voter records to the Voters tab inside "${spreadsheet.title}"?`,
      confirmLabel: lang === 'bn' ? 'যোগ করুন' : 'Add Samples',
      action: async () => {
        const res = await apiClient.batchUpsertVoters(spreadsheet.id, samples);
        setVoters(res.voters);
        showToast(
          lang === 'bn' ? '২৪টি নমুনা ভোটার সংরক্ষিত হয়েছে' : '24 sample voters added',
        );
      },
    });
  };

  const handleRecordPrint = async (
    printedVoters: Voter[],
    mode: PrintMode,
    summaryLabel: string,
  ) => {
    if (!spreadsheet || !isAdmin) return;
    try {
      const res = await apiClient.recordPrintLog(spreadsheet.id, {
        voterIds: printedVoters.map((v) => v.id),
        candidateId: activeCandidate.id,
        mode,
        summaryLabel,
      });
      const now = res.log.createdAt;
      const printedSet = new Set(res.updatedVoterIds);
      setVoters((prev) =>
        prev.map((v) =>
          printedSet.has(v.id)
            ? { ...v, printCount: (v.printCount || 0) + 1, lastPrintedAt: now }
            : v,
        ),
      );
      setPrintLogs((prev) => [res.log, ...prev].slice(0, 30));
    } catch (err) {
      handleApiFailure(err);
    }
  };

  const openQuickPrintSlip = (voter: Voter) => {
    setSlipTargetId(voter.id);
    setBatchSlipIds([]);
    setNav('slips');
  };

  const openBatchPrintSlips = (selectedVoters: Voter[]) => {
    setBatchSlipIds(selectedVoters.map((v) => v.id));
    setNav('slips');
  };

  const openAddVoterGlobal = () => {
    if (!isAdmin) return;
    setNav('voters');
    setNewVoterSignal((n) => n + 1);
  };

  if (isCheckingBoot) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9]">
        <div className="text-sm font-medium text-[#4B5563]">
          {lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'}
        </div>
      </div>
    );
  }

  // Require verified, non-blocked Gmail login to access workspace data
  if (!viewerReady && !isAdmin) {
    return (
      <LandingView
        brand={brand}
        lang={lang}
        signingIn={signingIn}
        notice={authNotice || publicNotice}
        blockedMessage={blockedMessage}
        onToggleLang={setLang}
        onSignIn={handleUnifiedSignIn}
      />
    );
  }

  const allNavItems: Array<{
    id: NavSection;
    label: string;
    icon: React.ElementType;
    adminOnly?: boolean;
  }> = [
    { id: 'overview', label: T[lang].overview, icon: LayoutDashboard },
    { id: 'voters', label: T[lang].voters, icon: Users },
    { id: 'slips', label: T[lang].slips, icon: Printer },
    { id: 'candidate', label: T[lang].candidate, icon: UserCheck, adminOnly: true },
    { id: 'analytics', label: T[lang].analytics, icon: BarChart3 },
    {
      id: 'users',
      label: lang === 'bn' ? 'ইউজার ও ব্লক' : 'Users & Access',
      icon: UserCog,
      adminOnly: true,
    },
    { id: 'branding', label: T[lang].branding, icon: Palette, adminOnly: true },
  ];

  const navItems = allNavItems.filter((item) => !item.adminOnly || isAdmin);
  const currentNav =
    !isAdmin && (nav === 'candidate' || nav === 'branding' || nav === 'users')
      ? 'overview'
      : nav;
  const activeNavLabel = navItems.find((i) => i.id === currentNav)?.label || T[lang].overview;

  const isMasterPublic = Boolean(masterStatus?.publicReadable);

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] text-[#111827] no-print">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[256px] shrink-0 bg-white border-r border-[#E4E7EC] flex-col sticky top-0 h-screen">
        <div className="px-5 h-16 border-b border-[#E4E7EC] flex items-center gap-3 shrink-0">
          <BrandLogoMark
            logoType={brand.logoType}
            logoIcon={brand.logoIcon}
            logoUrl={brand.logoUrl}
            appName={brand.appName}
            size={34}
          />
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-[#111827] truncate">
              {brand.appName}
            </div>
            <div className="text-[11px] font-mono text-[#6B7280] truncate">
              {brand.customDomain || 'app.voterslip.bd'}
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setNav(item.id);
                  if (item.id === 'users' && isAdmin) {
                    void handleSyncUsers();
                  }
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer whitespace-nowrap ${
                  active
                    ? 'brand-soft-bg font-semibold'
                    : 'text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Sheet / User Status */}
        <div className="p-3 border-t border-[#E4E7EC] space-y-2 shrink-0">
          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={openSpreadsheetModal}
                className="w-full p-2.5 rounded-lg border border-[#E4E7EC] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-left cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                      isMasterPublic ? 'text-[#15803D]' : 'text-[#B45309]'
                    }`}
                  >
                    {isMasterPublic ? (
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                    )}
                    {isMasterPublic
                      ? lang === 'bn'
                        ? 'সবার ভিউ চালু'
                        : 'Viewer Read ON'
                      : lang === 'bn'
                      ? 'প্রাইভেট (শুধু এডমিন)'
                      : 'Private (Admin)'}
                  </span>
                  {spreadsheet && (
                    <a
                      href={spreadsheet.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#6B7280] hover:text-[#111827]"
                      title={lang === 'bn' ? 'শিট খুলুন' : 'Open Sheet'}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <div className="text-[11px] text-[#374151] truncate mt-1">
                  {spreadsheet?.title || 'Master Google Sheet'}
                </div>
              </button>

              {user && (
                <div className="flex items-center justify-between gap-2 px-2 py-1">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111827] truncate flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                      <span className="truncate">{user.displayName || user.email}</span>
                    </div>
                    <div className="text-[10.5px] text-[#6B7280] truncate">
                      {lang === 'bn' ? 'এডমিন মোড (ফুল অ্যাক্সেস)' : 'Admin Mode (Full Access)'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
                    title={T[lang].signOut}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2">
              {user && (
                <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E4E7EC]">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111827] truncate">
                      {user.displayName || user.email}
                    </div>
                    <div className="text-[10.5px] text-[#6B7280] truncate">
                      {isOwnerSession
                        ? lang === 'bn'
                          ? 'এডমিন অ্যাকাউন্ট'
                          : 'Admin Account'
                        : lang === 'bn'
                        ? 'ভিউয়ার (রিড-অনলি)'
                        : 'Viewer (Read-Only)'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#E5E7EB] hover:text-[#111827] cursor-pointer"
                    title={T[lang].signOut}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 lg:hidden flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[260px] max-w-[82vw] bg-white h-full border-r border-[#E4E7EC] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 h-16 border-b border-[#E4E7EC] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandLogoMark
                  logoType={brand.logoType}
                  logoIcon={brand.logoIcon}
                  logoUrl={brand.logoUrl}
                  appName={brand.appName}
                  size={30}
                />
                <span className="font-bold text-sm truncate">{brand.appName}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = currentNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setNav(item.id);
                      setMobileMenuOpen(false);
                      if (item.id === 'users' && isAdmin) void handleSyncUsers();
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer ${
                      active ? 'brand-soft-bg font-semibold' : 'text-[#4B5563]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#E4E7EC] space-y-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openSpreadsheetModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium border border-[#E4E7EC] rounded-lg cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 brand-text" />
                  <span className="truncate">{spreadsheet?.title || 'Master Sheet'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{T[lang].signOut}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#E4E7EC] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-[#F3F4F6] text-[#374151] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#6B7280] truncate">{brand.appName}</span>
              <span className="hidden sm:inline text-[#D1D5DB]">/</span>
              <h1 className="font-semibold text-[#111827] truncate">{activeNavLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                isAdmin
                  ? loadAdminWorkspaceFromSheets(spreadsheet?.id)
                  : loadViewerWorkspace()
              }
              disabled={loadingWorkspace}
              className="p-2 text-[#4B5563] border border-[#E4E7EC] bg-white hover:bg-[#F3F4F6] rounded-lg cursor-pointer disabled:opacity-50"
              title={lang === 'bn' ? 'Google Sheet থেকে রিফ্রেশ করুন' : 'Refresh from Google Sheet'}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingWorkspace ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="px-3 py-1.5 text-xs font-medium border border-[#E4E7EC] bg-[#F9FAFB] hover:bg-[#F3F4F6] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={openAddVoterGlobal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg brand-btn cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{T[lang].addVoter}</span>
              </button>
            )}
          </div>
        </header>

        {/* Only shown to the verified Admin Gmail after reload or if popup was blocked */}
        {isOwnerSession && !isAdmin && (
          <div className="px-4 sm:px-6 py-2.5 bg-[#ECFDF5] border-b border-[#A7F3D0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#065F46]">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              {lang === 'bn'
                ? 'এডমিন অ্যাকাউন্ট শনাক্ত হয়েছে। ইডিট, ডিলিট ও ইউজার নিয়ন্ত্রণের জন্য Google Sheets অনুমতি সক্রিয় করুন।'
                : 'Admin account verified. Grant Google Sheets access to enable editing and user management.'}
            </span>
            <button
              type="button"
              onClick={() => void handleEnableAdminSheets(user?.email || undefined)}
              disabled={signingIn}
              className="inline-flex items-center gap-1.5 px-3 py-1 font-semibold rounded-md bg-[#047857] text-white hover:bg-[#065F46] cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {signingIn
                ? lang === 'bn'
                  ? 'সংযুক্ত হচ্ছে...'
                  : 'Connecting...'
                : lang === 'bn'
                ? 'এডিট এক্সেস চালু করুন'
                : 'Enable Admin Edit'}
            </button>
          </div>
        )}

        {/* Prompt Admin once to enable viewer read access */}
        {isAdmin && spreadsheet && !isMasterPublic && (
          <div className="px-4 sm:px-6 py-2.5 bg-[#FFFBEB] border-b border-[#FDE68A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#92400E]">
            <span className="inline-flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              {lang === 'bn'
                ? 'এই শিটটি এখনো প্রাইভেট। লগইন করা সকল জিমেইল ইউজারকে ভিউ অ্যাক্সেস দিতে পাবলিক ভিউ চালু করুন।'
                : 'This master sheet is currently private. Enable Public View once so logged-in Gmail users can view data.'}
            </span>
            <button
              type="button"
              onClick={() => handleTogglePublicAccess(spreadsheet.id, true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 font-semibold rounded-md bg-[#B45309] text-white hover:bg-[#92400E] cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'পাবলিক ভিউ চালু করুন' : 'Enable Public View'}
            </button>
          </div>
        )}

        {authNotice && (
          <div className="px-4 sm:px-6 py-2.5 bg-[#FEF2F2] border-b border-[#FECACA] flex flex-wrap items-center justify-between gap-3 text-xs text-[#991B1B]">
            <span className="break-words">{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="font-semibold underline cursor-pointer whitespace-nowrap"
            >
              {lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
            </button>
          </div>
        )}

        {loadError && (
          <div className="px-4 sm:px-6 py-2.5 bg-[#FEF2F2] border-b border-[#FECACA] flex flex-wrap items-center justify-between gap-3 text-xs text-[#991B1B]">
            <span className="break-words">{loadError}</span>
            <button
              type="button"
              onClick={() =>
                isAdmin
                  ? loadAdminWorkspaceFromSheets(spreadsheet?.id)
                  : loadViewerWorkspace()
              }
              className="font-semibold underline cursor-pointer whitespace-nowrap"
            >
              {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {currentNav === 'overview' && (
            <OverviewPanel
              brand={brand}
              candidate={activeCandidate}
              voters={voters}
              printLogs={printLogs}
              lang={lang}
              readOnly={!isAdmin}
              onNavigate={setNav}
              onAddVoter={openAddVoterGlobal}
              onLoadSampleVoters={handleLoadSampleVoters}
              onQuickPrintSlip={openQuickPrintSlip}
            />
          )}

          {currentNav === 'voters' && (
            <VotersPanel
              voters={voters}
              ownerId="sheets-owner"
              defaultPollingCenter={activeCandidate.pollingCenterDefault}
              lang={lang}
              loading={loadingWorkspace}
              readOnly={!isAdmin}
              onSaveVoter={handleSaveVoter}
              onDeleteVoter={handleDeleteVoter}
              onImportVoters={handleImportVoters}
              onLoadSampleVoters={handleLoadSampleVoters}
              onQuickPrintSlip={openQuickPrintSlip}
              onBatchPrintSlips={openBatchPrintSlips}
              openNewModalSignal={newVoterSignal}
            />
          )}

          {currentNav === 'slips' && (
            <SlipStudioPanel
              voters={voters}
              candidate={activeCandidate}
              brand={brand}
              printLogs={printLogs}
              lang={lang}
              readOnly={!isAdmin}
              initialVoterId={slipTargetId}
              batchVoterIds={batchSlipIds}
              onRecordPrint={handleRecordPrint}
              onUpdateCandidateTemplate={handleUpdateCandidateTemplate}
              onShowToast={showToast}
            />
          )}

          {currentNav === 'candidate' && isAdmin && (
            <CandidatePanel
              candidates={candidates}
              activeCandidateId={activeCandidate.id}
              brand={brand}
              sampleVoter={voters[0] || null}
              lang={lang}
              saving={saving}
              onSelectActive={handleSelectActiveCandidate}
              onSaveCandidate={handleSaveCandidate}
              onDeleteCandidate={handleDeleteCandidate}
            />
          )}

          {currentNav === 'analytics' && (
            <AnalyticsPanel voters={voters} brand={brand} lang={lang} />
          )}

          {currentNav === 'users' && isAdmin && (
            <UsersPanel
              users={appUsers}
              spreadsheet={spreadsheet}
              lang={lang}
              loading={loadingUsers}
              onSync={handleSyncUsers}
              onToggleBlock={handleToggleUserBlock}
              onSaveNotes={handleSaveUserNotes}
              onAddPreBlock={handleAddPreBlockUser}
              onDeleteUser={handleDeleteUserRecord}
            />
          )}

          {currentNav === 'branding' && isAdmin && (
            <WhiteLabelPanel
              brand={brand}
              activeCandidate={activeCandidate}
              sampleVoter={voters[0] || null}
              lang={lang}
              saving={saving}
              onChangeLive={setBrand}
              onSave={handleSaveBrand}
              onReset={handleResetBrand}
            />
          )}
        </main>

        <footer className="px-6 py-4 border-t border-[#E4E7EC] bg-white text-[11px] text-[#6B7280] flex flex-wrap items-center justify-between gap-2">
          <span>{brand.footerText}</span>
          <span>
            {spreadsheet ? `${spreadsheet.title} · ` : ''}
            {brand.supportPhone}
          </span>
        </footer>
      </div>

      {/* Spreadsheet Switcher Modal (Admin Only) */}
      {isAdmin && (
        <SpreadsheetModal
          open={sheetModalOpen}
          current={spreadsheet}
          masterStatus={masterStatus}
          available={availableSheets}
          lang={lang}
          loading={sheetBusy}
          onSelectSheet={handleSwitchSpreadsheet}
          onCreateSheet={handleCreateSpreadsheet}
          onTogglePublicAccess={handleTogglePublicAccess}
          onClose={() => setSheetModalOpen(false)}
        />
      )}

      {/* Explicit Confirmation Dialog for Google Sheet Mutations & Blocking */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || T[lang].save}
        cancelLabel={T[lang].cancel}
        destructive={confirmState?.destructive}
        loading={confirmLoading}
        onConfirm={runConfirmed}
        onCancel={() => setConfirmState(null)}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-[#111827] text-white text-xs font-medium rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceApp />
    </ErrorBoundary>
  );
}
