import { ElectionType, Gender, Language } from '../types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function formatNum(val: number | string, lang: Language): string {
  const str = String(val);
  if (lang === 'en') return str;
  return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatCount(val: number, lang: Language): string {
  const formatted = val.toLocaleString('en-US');
  return formatNum(formatted, lang);
}

export function getElectionTypeLabel(type: ElectionType, lang: Language): string {
  const map: Record<ElectionType, { bn: string; en: string }> = {
    chairman: { bn: 'চেয়ারম্যান পদপ্রার্থী', en: 'Chairman Candidate' },
    member: { bn: 'ইউপি সদস্য (মেম্বার)', en: 'UP Member' },
    reserved_member: { bn: 'সংরক্ষিত মহিলা সদস্য', en: 'Reserved Women Member' },
    councilor: { bn: 'কাউন্সিলর পদপ্রার্থী', en: 'Councilor Candidate' },
  };
  return map[type][lang];
}

export function getGenderLabel(gender: Gender, lang: Language): string {
  const map: Record<Gender, { bn: string; en: string }> = {
    male: { bn: 'পুরুষ', en: 'Male' },
    female: { bn: 'মহিলা', en: 'Female' },
    other: { bn: 'তৃতীয় লিঙ্গ', en: 'Other' },
  };
  return map[gender][lang];
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function darkenHex(hex: string, factor = 0.2): string {
  const { r, g, b } = hexToRgb(hex);
  const dr = Math.max(0, Math.round(r * (1 - factor)));
  const dg = Math.max(0, Math.round(g * (1 - factor)));
  const db = Math.max(0, Math.round(b * (1 - factor)));
  return `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`;
}

export function softenHex(hex: string, alpha = 0.1): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getContrastText(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#111827' : '#ffffff';
}

export function applyBrandThemeToDom(primaryColor: string, accentColor: string, appName: string) {
  const root = document.documentElement;
  const safePrimary = /^#[0-9a-fA-F]{6}$/.test(primaryColor) ? primaryColor : '#0f5c4d';
  const safeAccent = /^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : '#b45309';

  root.style.setProperty('--brand-primary', safePrimary);
  root.style.setProperty('--brand-primary-hover', darkenHex(safePrimary, 0.22));
  root.style.setProperty('--brand-primary-soft', softenHex(safePrimary, 0.09));
  root.style.setProperty('--brand-on-primary', getContrastText(safePrimary));
  root.style.setProperty('--brand-accent', safeAccent);
  root.style.setProperty('--brand-accent-soft', softenHex(safeAccent, 0.1));

  if (appName.trim()) {
    document.title = appName.trim();
  }
}

export function compressImageFile(file: File, maxSize = 180, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 42000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.45);
        }
        if (dataUrl.length > 42000) {
          const smallCanvas = document.createElement('canvas');
          smallCanvas.width = Math.max(1, Math.round(w * 0.65));
          smallCanvas.height = Math.max(1, Math.round(h * 0.65));
          const sctx = smallCanvas.getContext('2d');
          if (sctx) {
            sctx.fillStyle = '#ffffff';
            sctx.fillRect(0, 0, smallCanvas.width, smallCanvas.height);
            sctx.drawImage(img, 0, 0, smallCanvas.width, smallCanvas.height);
            dataUrl = smallCanvas.toDataURL('image/jpeg', 0.55);
          }
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const T = {
  bn: {
    overview: 'ড্যাশবোর্ড',
    voters: 'ভোটার তালিকা',
    slips: 'ভোটার স্লিপ',
    candidate: 'প্রার্থী প্রোফাইল',
    analytics: 'পরিসংখ্যান',
    branding: 'ব্র্যান্ডিং ও ডোমেইন',
    addVoter: 'নতুন ভোটার',
    searchPlaceholder: 'নাম, ভোটার নম্বর বা ক্রমিক নম্বর দিয়ে খুঁজুন...',
    allWards: 'সকল ওয়ার্ড',
    allAreas: 'সকল এলাকা',
    allGenders: 'সকল লিঙ্গ',
    allStatus: 'সকল অবস্থা',
    printedOnly: 'প্রিন্ট হয়েছে',
    pendingOnly: 'বাকি আছে',
    totalVoters: 'মোট ভোটার',
    maleVoters: 'পুরুষ ভোটার',
    femaleVoters: 'মহিলা ভোটার',
    printedSlips: 'প্রিন্টকৃত স্লিপ',
    serialNo: 'ক্রমিক',
    voterNo: 'ভোটার নম্বর',
    voterName: 'ভোটারের নাম',
    fatherHusband: 'পিতা / স্বামী',
    mother: 'মাতা',
    gender: 'লিঙ্গ',
    ward: 'ওয়ার্ড',
    area: 'এলাকা / পাড়া',
    pollingCenter: 'ভোটকেন্দ্র',
    boothNo: 'কক্ষ নং',
    dob: 'জন্ম তারিখ',
    age: 'বয়স',
    profession: 'পেশা',
    address: 'হোল্ডিং / ঠিকানা',
    phone: 'মোবাইল নম্বর',
    notes: 'মন্তব্য',
    status: 'স্লিপ অবস্থা',
    actions: 'কাজ',
    printed: 'প্রিন্টকৃত',
    pending: 'বাকি',
    print58mm: '58mm POS প্রিন্ট',
    downloadPdf: 'PDF ডাউনলোড',
    printA4: 'A4 ব্যাচ প্রিন্ট',
    downloadA4Pdf: 'A4 PDF সংরক্ষণ',
    save: 'সংরক্ষণ করুন',
    cancel: 'বাতিল',
    edit: 'সম্পাদনা',
    delete: 'মুছে ফেলুন',
    reset: 'রিসেট',
    loadDemoData: 'নমুনা ভোটার লোড করুন',
    exportCsv: 'CSV ডাউনলোড',
    importCsv: 'CSV আপলোড',
    signInGoogle: 'Google দিয়ে সাইন ইন করুন',
    tryDemo: 'লাইভ ডেমো দেখুন',
    signOut: 'সাইন আউট',
    demoModeBanner: 'ডেমো প্রিভিউ মোড — স্থায়ীভাবে ক্লাউডে সংরক্ষণ করতে Google দিয়ে সাইন ইন করুন।',
    cloudSynced: 'ক্লাউডে সংরক্ষিত',
    noVotersTitle: 'কোনো ভোটার তথ্য পাওয়া যায়নি',
    noVotersDesc: 'নতুন ভোটার যুক্ত করুন, CSV ফাইল আপলোড করুন, অথবা ২৪টি নমুনা ভোটার লোড করে শুরু করুন।',
    selectVoterPrompt: 'স্লিপ প্রিভিউ দেখতে বাম দিকের তালিকা থেকে একজন ভোটার নির্বাচন করুন।',
    savedSuccess: 'সফলভাবে সংরক্ষিত হয়েছে',
    exportSuccess: 'PDF ফাইল তৈরি ও ডাউনলোড হয়েছে',
    printedSuccess: 'প্রিন্ট লগ সংরক্ষিত হয়েছে',
    selectedCount: 'নির্বাচিত',
    clearSelection: 'বাছাই মুছুন',
    wardLabel: 'ওয়ার্ড',
    batchPrintSelected: 'নির্বাচিত স্লিপ প্রিন্ট',
    recentPrintHistory: 'সাম্প্রতিক প্রিন্ট ও PDF ইতিহাস',
  },
  en: {
    overview: 'Overview',
    voters: 'Voter List',
    slips: 'Slip Studio',
    candidate: 'Candidate',
    analytics: 'Analytics',
    branding: 'White-Label',
    addVoter: 'Add Voter',
    searchPlaceholder: 'Search by name, voter number, or serial no...',
    allWards: 'All Wards',
    allAreas: 'All Areas',
    allGenders: 'All Genders',
    allStatus: 'All Status',
    printedOnly: 'Printed',
    pendingOnly: 'Pending',
    totalVoters: 'Total Voters',
    maleVoters: 'Male Voters',
    femaleVoters: 'Female Voters',
    printedSlips: 'Slips Printed',
    serialNo: 'Serial',
    voterNo: 'Voter No',
    voterName: 'Voter Name',
    fatherHusband: 'Father / Husband',
    mother: 'Mother',
    gender: 'Gender',
    ward: 'Ward',
    area: 'Area / Para',
    pollingCenter: 'Polling Center',
    boothNo: 'Booth No',
    dob: 'Date of Birth',
    age: 'Age',
    profession: 'Profession',
    address: 'Holding / Address',
    phone: 'Phone Number',
    notes: 'Notes',
    status: 'Slip Status',
    actions: 'Actions',
    printed: 'Printed',
    pending: 'Pending',
    print58mm: '58mm POS Print',
    downloadPdf: 'Download PDF',
    printA4: 'A4 Batch Print',
    downloadA4Pdf: 'Save A4 PDF',
    save: 'Save Changes',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    reset: 'Reset',
    loadDemoData: 'Load Sample Voters',
    exportCsv: 'Export CSV',
    importCsv: 'Import CSV',
    signInGoogle: 'Sign in with Google',
    tryDemo: 'Try Live Demo',
    signOut: 'Sign out',
    demoModeBanner: 'Demo preview mode — Sign in with Google to save your branding and voter records permanently.',
    cloudSynced: 'Cloud synced',
    noVotersTitle: 'No voters found',
    noVotersDesc: 'Add your first voter, import a CSV list, or load 24 realistic sample voters to get started.',
    selectVoterPrompt: 'Select a voter from the list to preview and print their slip.',
    savedSuccess: 'Saved successfully',
    exportSuccess: 'PDF generated and downloaded',
    printedSuccess: 'Print log recorded',
    selectedCount: 'Selected',
    clearSelection: 'Clear',
    wardLabel: 'Ward',
    batchPrintSelected: 'Print Selected',
    recentPrintHistory: 'Recent Print & PDF History',
  },
} as const;
