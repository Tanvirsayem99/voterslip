import React from 'react';

export interface ElectionSymbolOption {
  key: string;
  nameBn: string;
  nameEn: string;
}

export const ELECTION_SYMBOLS: ElectionSymbolOption[] = [
  // Original 12 symbols (also includes কলস, টিউবওয়েল, তালা, ফুটবল)
  { key: 'pineapple', nameBn: 'আনারস', nameEn: 'Pineapple' },
  { key: 'book', nameBn: 'বই', nameEn: 'Book' },
  { key: 'lantern', nameBn: 'হ্যারিকেন', nameEn: 'Lantern' },
  { key: 'football', nameBn: 'ফুটবল', nameEn: 'Football' },
  { key: 'umbrella', nameBn: 'ছাতা', nameEn: 'Umbrella' },
  { key: 'lock', nameBn: 'তালা', nameEn: 'Lock' },
  { key: 'fan', nameBn: 'হাতপাখা', nameEn: 'Hand Fan' },
  { key: 'pitcher', nameBn: 'কলস', nameEn: 'Pitcher' },
  { key: 'tubewell', nameBn: 'টিউবওয়েল', nameEn: 'Tubewell' },
  { key: 'chair', nameBn: 'চেয়ার', nameEn: 'Chair' },
  { key: 'clock', nameBn: 'দেয়াল ঘড়ি', nameEn: 'Wall Clock' },
  { key: 'candle', nameBn: 'মোমবাতি', nameEn: 'Candle' },
  // Newly added 38 symbols
  { key: 'computer', nameBn: 'কম্পিউটার', nameEn: 'Computer' },
  { key: 'banana_bunch', nameBn: 'কলার ছড়ি', nameEn: 'Banana Bunch' },
  { key: 'bell', nameBn: 'ঘণ্টা', nameEn: 'Bell' },
  { key: 'horse', nameBn: 'ঘোড়া', nameEn: 'Horse' },
  { key: 'shrimp', nameBn: 'চিংড়ি', nameEn: 'Shrimp' },
  { key: 'jug', nameBn: 'জগ', nameEn: 'Jug' },
  { key: 'table', nameBn: 'টেবিল', nameEn: 'Table' },
  { key: 'table_clock', nameBn: 'টেবিল ঘড়ি', nameEn: 'Table Clock' },
  { key: 'telephone', nameBn: 'টেলিফোন', nameEn: 'Telephone' },
  { key: 'building', nameBn: 'দালান', nameEn: 'Building' },
  { key: 'double_decker_bus', nameBn: 'দোতলা বাস', nameEn: 'Double-decker Bus' },
  { key: 'turban', nameBn: 'পাগড়ি', nameEn: 'Turban' },
  { key: 'autorickshaw', nameBn: 'বেবিট্যাক্সি', nameEn: 'Auto-rickshaw' },
  { key: 'peacock', nameBn: 'ময়ূর', nameEn: 'Peacock' },
  { key: 'motorcycle', nameBn: 'মোটরসাইকেল', nameEn: 'Motorcycle' },
  { key: 'stool', nameBn: 'মোড়া', nameEn: 'Stool' },
  { key: 'train_engine', nameBn: 'রেল-ইঞ্জিন', nameEn: 'Train Engine' },
  { key: 'mobile_phone', nameBn: 'মোবাইল ফোন', nameEn: 'Mobile Phone' },
  { key: 'sofa', nameBn: 'সোফা', nameEn: 'Sofa' },
  { key: 'duck', nameBn: 'হাঁস', nameEn: 'Duck' },
  { key: 'almirah', nameBn: 'আলমিরা', nameEn: 'Almirah' },
  { key: 'dressing_table', nameBn: 'ড্রেসিং টেবিল', nameEn: 'Dressing Table' },
  { key: 'palanquin', nameBn: 'পালকি', nameEn: 'Palanquin' },
  { key: 'fruit_basket', nameBn: 'ফলের ঝুড়ি', nameEn: 'Fruit Basket' },
  { key: 'microphone', nameBn: 'মাইক', nameEn: 'Microphone' },
  { key: 'sewing_machine', nameBn: 'সেলাই মেশিন', nameEn: 'Sewing Machine' },
  { key: 'sunflower', nameBn: 'সূর্যমুখী ফুল', nameEn: 'Sunflower' },
  { key: 'deer', nameBn: 'হরিণ', nameEn: 'Deer' },
  { key: 'helicopter', nameBn: 'হেলিকপ্টার', nameEn: 'Helicopter' },
  { key: 'camel', nameBn: 'উট', nameEn: 'Camel' },
  { key: 'cup_saucer', nameBn: 'কাপ-পিরিচ', nameEn: 'Cup & Saucer' },
  { key: 'kite', nameBn: 'ঘুড়ি', nameEn: 'Kite' },
  { key: 'ship', nameBn: 'জাহাজ', nameEn: 'Ship' },
  { key: 'flashlight', nameBn: 'টর্চলাইট', nameEn: 'Flashlight' },
  { key: 'tractor', nameBn: 'ট্রাক্টর', nameEn: 'Tractor' },
  { key: 'electric_fan', nameBn: 'বৈদ্যুতিক পাখা', nameEn: 'Electric Fan' },
  { key: 'light_bulb', nameBn: 'বৈদ্যুতিক বাল্ব', nameEn: 'Light Bulb' },
  { key: 'rooster', nameBn: 'মোরগ', nameEn: 'Rooster' },
];

export const BRAND_LOGO_ICONS = [
  { key: 'ballot', labelBn: 'ব্যালট বক্স', labelEn: 'Ballot Box' },
  { key: 'shield', labelBn: 'সুরক্ষা শিল্ড', labelEn: 'Civic Shield' },
  { key: 'badge', labelBn: 'সীলমোহর', labelEn: 'Official Seal' },
  { key: 'grid', labelBn: 'ডিজিটাল গ্রিড', labelEn: 'Registry Grid' },
  { key: 'printer', labelBn: 'স্লিপ প্রিন্টার', labelEn: 'Slip Printer' },
  { key: 'mark', labelBn: 'মোনোগ্রাম', labelEn: 'Monogram' },
];

export function ElectionSymbolSvg({
  symbolKey,
  className = 'w-10 h-10',
}: {
  symbolKey: string;
  className?: string;
}) {
  switch (symbolKey) {
    case 'pineapple':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M32 6l4 12-4-2-4 2 4-12z" fill="currentColor" fillOpacity="0.12" />
          <path d="M22 10l6 10M42 10l-6 10M18 16l8 6M46 16l-8 6" />
          <ellipse cx="32" cy="40" rx="14" ry="18" fill="currentColor" fillOpacity="0.08" />
          <path d="M21 31l22 18M43 31L21 49M25 24l18 14M39 24L21 38M25 56l14-11M39 56L25 45" strokeWidth="2" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M32 16C26 12 16 11 8 14v34c8-3 18-2 24 2 6-4 16-5 24-2V14c-8-3-18-2-24 2z" fill="currentColor" fillOpacity="0.08" />
          <path d="M32 16v34" />
          <path d="M14 23c5-1 9-1 13 1M14 31c5-1 9-1 13 1M14 39c5-1 9-1 13 1" strokeWidth="2.2" />
          <path d="M37 24c4-2 8-2 13-1M37 32c4-2 8-2 13-1M37 40c4-2 8-2 13-1" strokeWidth="2.2" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M24 10a8 8 0 0116 0" />
          <rect x="24" y="12" width="16" height="6" rx="2" fill="currentColor" fillOpacity="0.15" />
          <path d="M22 18c-5 8-5 18 0 26h20c5-8 5-18 0-26H22z" fill="currentColor" fillOpacity="0.08" />
          <path d="M32 25c3 4 4 7 0 11-4-4-3-7 0-11z" fill="currentColor" />
          <path d="M18 18c-7 6-7 20 0 26M46 18c7 6 7 20 0 26" strokeWidth="2.2" />
          <path d="M18 44h28l3 9H15l3-9z" fill="currentColor" fillOpacity="0.15" />
        </svg>
      );
    case 'football':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="32" cy="32" r="24" fill="currentColor" fillOpacity="0.06" />
          <polygon points="32,21 42,28 38,40 26,40 22,28" fill="currentColor" />
          <path d="M32 21V8M42 28l12-4M38 40l8 11M26 40l-8 11M22 28L10 24" strokeWidth="2.4" />
        </svg>
      );
    case 'umbrella':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M32 8v4" />
          <path d="M10 34a22 22 0 0144 0c-5-4-10-4-15 0-5-4-9-4-14 0-5-4-10-4-15 0z" fill="currentColor" fillOpacity="0.14" />
          <path d="M32 12c-5 6-7 13-7 22M32 12c5 6 7 13 7 22" strokeWidth="2" />
          <path d="M32 34v16a5 5 0 01-10 0" />
        </svg>
      );
    case 'lock':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M21 28v-8a11 11 0 0122 0v8" />
          <rect x="14" y="28" width="36" height="27" rx="4" fill="currentColor" fillOpacity="0.12" />
          <circle cx="32" cy="40" r="3.5" fill="currentColor" />
          <path d="M32 43v6" />
        </svg>
      );
    case 'fan':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M32 10c14 0 22 10 22 20 0 9-7 16-22 16S10 39 10 30c0-10 8-20 22-20z" fill="currentColor" fillOpacity="0.1" />
          <path d="M16 30h32M20 21l24 18M44 21L20 39M32 10v36" strokeWidth="1.8" />
          <path d="M32 46v12" strokeWidth="4" />
        </svg>
      );
    case 'pitcher':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M23 11h18M25 11l-1 9c-10 4-13 13-11 23 2 9 9 13 19 13s17-4 19-13c2-10-1-19-11-23l-1-9" fill="currentColor" fillOpacity="0.12" />
          <path d="M20 29h24M18 39h28" strokeWidth="2" />
        </svg>
      );
    case 'tubewell':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="25" y="14" width="14" height="32" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M22 14h20M18 46h28v8H18z" fill="currentColor" fillOpacity="0.18" />
          <path d="M25 22L10 31l4 4 11-7" />
          <path d="M39 24h10l3 5" />
          <path d="M51 35c2 3 2 6 0 7s-2-4 0-7z" fill="currentColor" />
        </svg>
      );
    case 'chair':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="20" y="10" width="24" height="22" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M26 10v22M38 10v22" strokeWidth="2" />
          <path d="M16 32h32v6H16z" fill="currentColor" fillOpacity="0.18" />
          <path d="M18 38l-2 18M46 38l2 18M17 48h30" />
        </svg>
      );
    case 'clock':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="32" cy="32" r="23" fill="currentColor" fillOpacity="0.08" />
          <circle cx="32" cy="32" r="18" strokeWidth="1.8" />
          <path d="M32 14v3M32 47v3M14 32h3M47 32h3" strokeWidth="2.4" />
          <path d="M32 32V21M32 32l8 5" strokeWidth="3" />
          <circle cx="32" cy="32" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'candle':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M32 8c5 7 6 12 0 17-6-5-5-10 0-17z" fill="currentColor" />
          <rect x="25" y="29" width="14" height="23" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M16 52h32v4H16z" fill="currentColor" fillOpacity="0.2" />
          <path d="M25 36c3 2 5 1 7 3s3-1 7-2" strokeWidth="1.8" />
        </svg>
      );
    case 'computer':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="9" y="10" width="46" height="30" rx="3" fill="currentColor" fillOpacity="0.1" />
          <rect x="14" y="15" width="36" height="20" rx="1" strokeWidth="1.8" />
          <path d="M26 40l-2 6h16l-2-6" />
          <path d="M12 52h40l4-4H8l4 4z" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 49h32" strokeWidth="1.8" />
        </svg>
      );
    case 'banana_bunch':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M32 6v48" strokeWidth="3.2" />
          <path d="M32 14c-8 1-14 6-15 13 6-2 11-4 15-7" fill="currentColor" fillOpacity="0.14" />
          <path d="M32 14c8 1 14 6 15 13-6-2-11-4-15-7" fill="currentColor" fillOpacity="0.14" />
          <path d="M32 24c-9 2-15 7-16 14 7-2 12-4 16-8" fill="currentColor" fillOpacity="0.14" />
          <path d="M32 24c9 2 15 7 16 14-7-2-12-4-16-8" fill="currentColor" fillOpacity="0.14" />
          <path d="M32 34c-8 2-13 6-14 13 6-2 10-4 14-7" fill="currentColor" fillOpacity="0.14" />
          <path d="M32 34c8 2 13 6 14 13-6-2-10-4-14-7" fill="currentColor" fillOpacity="0.14" />
          <path d="M29 54c1 3 5 3 6 0l-3 4-3-4z" fill="currentColor" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="32" cy="10" r="3" />
          <path d="M18 32c0-11 6-19 14-19s14 8 14 19c0 8 4 13 7 16H11c3-3 7-8 7-16z" fill="currentColor" fillOpacity="0.12" />
          <path d="M26 48a6 6 0 0012 0" fill="currentColor" fillOpacity="0.25" />
          <path d="M16 42h32" strokeWidth="1.8" />
        </svg>
      );
    case 'horse':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M46 14l4-6 3 6 6 7-3 5-5-1-3 8 2 10-3 13h-5l-1-12-10-2-7 14h-5l2-14-5-6c-3-4-2-10 3-12h15l5-10 6-4z" fill="currentColor" fillOpacity="0.12" />
          <path d="M16 32c-5 0-8 4-9 10M48 16l-6-4" strokeWidth="2.2" />
          <circle cx="51" cy="17" r="1.4" fill="currentColor" />
          <path d="M20 42v14M40 42v14" strokeWidth="2.4" />
        </svg>
      );
    case 'shrimp':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M15 24c6-8 22-10 32-2 9 7 8 20 0 27-6 5-14 5-19 2l-4 5-4-7 5-3c3 2 10 2 14-1 5-4 5-12 0-16-6-5-15-4-20 1l-4-6z" fill="currentColor" fillOpacity="0.12" />
          <path d="M35 16l-3 11M43 22l-6 9M49 32l-9 4" strokeWidth="2" />
          <path d="M15 24L6 16M14 27L6 25" strokeWidth="1.9" />
          <circle cx="19" cy="24" r="1.5" fill="currentColor" />
          <path d="M27 36l-3 7M32 39l-2 6" strokeWidth="1.8" />
        </svg>
      );
    case 'jug':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M20 14h24l-3 6v30a4 4 0 01-4 4H27a4 4 0 01-4-4V20l-3-6z" fill="currentColor" fillOpacity="0.12" />
          <path d="M20 14l-5 5 6 4" />
          <path d="M41 22h7a6 6 0 016 6v10a6 6 0 01-6 6h-7" strokeWidth="2.8" />
          <path d="M24 31h16M24 41h16" strokeWidth="1.8" />
        </svg>
      );
    case 'table':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M8 22h48l-4 7H12l-4-7z" fill="currentColor" fillOpacity="0.16" />
          <rect x="14" y="29" width="36" height="6" fill="currentColor" fillOpacity="0.08" />
          <path d="M15 35v18M49 35v18M21 35v14M43 35v14" strokeWidth="2.8" />
        </svg>
      );
    case 'table_clock':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 19a7 7 0 0110-7M50 19a7 7 0 00-10-7" strokeWidth="2.8" />
          <path d="M26 11h12M32 11v5" />
          <circle cx="32" cy="34" r="18" fill="currentColor" fillOpacity="0.1" />
          <circle cx="32" cy="34" r="13.5" strokeWidth="1.8" />
          <path d="M32 34v-8M32 34l6 4" strokeWidth="2.6" />
          <path d="M19 48l-4 7M45 48l4 7" strokeWidth="2.8" />
        </svg>
      );
    case 'telephone':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 24c4-9 40-9 44 0l2 6H44l-2-5H22l-2 5H8l2-6z" fill="currentColor" fillOpacity="0.16" />
          <path d="M21 29h22l6 22H15l6-22z" fill="currentColor" fillOpacity="0.1" />
          <circle cx="32" cy="40" r="7" />
          <circle cx="32" cy="40" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'building':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="14" y="10" width="36" height="44" rx="2" fill="currentColor" fillOpacity="0.1" />
          <path d="M8 54h48" strokeWidth="3" />
          <path d="M20 18h6v6h-6zM38 18h6v6h-6zM29 18h6v6h-6zM20 29h6v6h-6zM29 29h6v6h-6zM38 29h6v6h-6z" fill="currentColor" fillOpacity="0.18" />
          <rect x="27" y="42" width="10" height="12" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );
    case 'double_decker_bus':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="8" y="12" width="48" height="36" rx="4" fill="currentColor" fillOpacity="0.1" />
          <path d="M8 30h48" strokeWidth="2.4" />
          <path d="M13 17h8v8h-8zM25 17h8v8h-8zM37 17h8v8h-8zM49 17h4v8h-4z" strokeWidth="1.8" fill="currentColor" fillOpacity="0.15" />
          <path d="M13 35h8v8h-8zM25 35h8v8h-8zM37 35h8v8h-8z" strokeWidth="1.8" fill="currentColor" fillOpacity="0.15" />
          <circle cx="19" cy="50" r="4.5" fill="currentColor" fillOpacity="0.2" />
          <circle cx="45" cy="50" r="4.5" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case 'turban':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 36c0-13 9-23 20-23s20 10 20 23c0 5-3 9-8 10H20c-5-1-8-5-8-10z" fill="currentColor" fillOpacity="0.12" />
          <path d="M13 34c9-8 19-10 38-3M16 42c11-10 22-14 34-12M20 20c8 3 16 8 24 18" strokeWidth="2" />
          <circle cx="32" cy="18" r="3" fill="currentColor" />
          <path d="M32 15v-5" strokeWidth="2.4" />
          <path d="M47 45l6 9-6-1-3 3 3-11z" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 'autorickshaw':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 26c0-8 7-13 18-13h10l6 13v17H10V32l4-6z" fill="currentColor" fillOpacity="0.12" />
          <path d="M22 18h14l4 8H22v-8z" fill="currentColor" fillOpacity="0.2" />
          <path d="M10 34h38" strokeWidth="2" />
          <path d="M48 31h6l2 5-8 2" />
          <circle cx="17" cy="46" r="5" fill="currentColor" fillOpacity="0.22" />
          <circle cx="44" cy="46" r="5" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );
    case 'peacock':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 42C8 24 18 10 32 10s24 14 20 32H12z" fill="currentColor" fillOpacity="0.08" />
          <path d="M32 42L18 20M32 42L26 14M32 42L38 14M32 42L46 20" strokeWidth="1.7" />
          <circle cx="18" cy="20" r="2.6" fill="currentColor" fillOpacity="0.25" />
          <circle cx="26" cy="14" r="2.6" fill="currentColor" fillOpacity="0.25" />
          <circle cx="38" cy="14" r="2.6" fill="currentColor" fillOpacity="0.25" />
          <circle cx="46" cy="20" r="2.6" fill="currentColor" fillOpacity="0.25" />
          <path d="M32 54V36c0-5 2-8 5-8 2 0 3 2 2 4l4 1-4 2c-1 6-2 10-2 19h-5z" fill="currentColor" fillOpacity="0.18" />
          <path d="M35 28l-2-4M38 28l2-4" strokeWidth="1.8" />
        </svg>
      );
    case 'motorcycle':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="15" cy="44" r="8" fill="currentColor" fillOpacity="0.12" />
          <circle cx="49" cy="44" r="8" fill="currentColor" fillOpacity="0.12" />
          <path d="M15 44h18l8-15H28l-6 7H14" />
          <path d="M41 29l8 15M39 20h7l-2 9" strokeWidth="2.8" />
          <path d="M22 30h12l4-3" fill="currentColor" fillOpacity="0.2" />
          <path d="M10 35l10 3" strokeWidth="2" />
        </svg>
      );
    case 'stool':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <ellipse cx="32" cy="16" rx="18" ry="6" fill="currentColor" fillOpacity="0.18" />
          <path d="M14 16l6 16-6 20h36l-6-20 6-16" fill="currentColor" fillOpacity="0.08" />
          <ellipse cx="32" cy="32" rx="12" ry="3.5" strokeWidth="2" />
          <path d="M18 22l22 24M46 22L24 46" strokeWidth="1.8" />
        </svg>
      );
    case 'train_engine':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M16 14h16v22H16z" fill="currentColor" fillOpacity="0.14" />
          <path d="M32 24h20v16H32z" fill="currentColor" fillOpacity="0.1" />
          <path d="M43 24V12h6v12" fill="currentColor" fillOpacity="0.18" />
          <path d="M46 9c2-3 6-3 8 0" strokeWidth="2" />
          <path d="M19 19h10v8H19z" fill="currentColor" fillOpacity="0.22" />
          <path d="M52 34l6 6H12v-4" />
          <circle cx="21" cy="46" r="5" fill="currentColor" fillOpacity="0.22" />
          <circle cx="35" cy="46" r="5" fill="currentColor" fillOpacity="0.22" />
          <circle cx="48" cy="46" r="5" fill="currentColor" fillOpacity="0.22" />
          <path d="M21 46h27" strokeWidth="2" />
        </svg>
      );
    case 'mobile_phone':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="19" y="7" width="26" height="50" rx="4" fill="currentColor" fillOpacity="0.1" />
          <rect x="23" y="14" width="18" height="32" rx="1.5" fill="currentColor" fillOpacity="0.06" strokeWidth="2" />
          <path d="M29 10.5h6" strokeWidth="2" />
          <circle cx="32" cy="51.5" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'sofa':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 28v-8a6 6 0 016-6h24a6 6 0 016 6v8" fill="currentColor" fillOpacity="0.1" />
          <path d="M8 31a4 4 0 018 0v10h32V31a4 4 0 018 0v14a3 3 0 01-3 3H11a3 3 0 01-3-3V31z" fill="currentColor" fillOpacity="0.16" />
          <path d="M32 14v27" strokeWidth="1.8" />
          <path d="M14 48v6M50 48v6" strokeWidth="3" />
        </svg>
      );
    case 'duck':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 34c0 9 7 15 20 15s20-6 20-15c0-3-1-5-3-6l-4 3H25c0-6 3-10 3-14 0-5-4-8-8-8s-7 3-7 7l-6 3 6 3c2 5 2 8-1 12z" fill="currentColor" fillOpacity="0.12" />
          <circle cx="19" cy="15" r="1.4" fill="currentColor" />
          <path d="M23 39c6 4 14 4 19-1" strokeWidth="2" />
          <path d="M8 53c5-3 10-3 15 0s10 3 15 0 10-3 18 0" strokeWidth="2" />
        </svg>
      );
    case 'almirah':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="15" y="8" width="34" height="46" rx="2" fill="currentColor" fillOpacity="0.1" />
          <path d="M32 8v34M15 42h34" strokeWidth="2.2" />
          <path d="M27 24v5M37 24v5M28 48h8" strokeWidth="2.6" />
          <path d="M19 54v4M45 54v4" strokeWidth="3" />
        </svg>
      );
    case 'dressing_table':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <ellipse cx="32" cy="21" rx="13" ry="14" fill="currentColor" fillOpacity="0.1" />
          <path d="M26 16l6-5M24 23l11-9" strokeWidth="1.6" />
          <rect x="12" y="36" width="40" height="8" rx="1.5" fill="currentColor" fillOpacity="0.16" />
          <rect x="16" y="44" width="32" height="10" fill="currentColor" fillOpacity="0.08" />
          <path d="M32 44v10M23 49h2M39 49h2" strokeWidth="2.2" />
          <path d="M16 54v4M48 54v4" strokeWidth="2.6" />
        </svg>
      );
    case 'palanquin':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 32h52" strokeWidth="3.2" />
          <path d="M18 22h28l4 6H14l4-6z" fill="currentColor" fillOpacity="0.18" />
          <rect x="18" y="28" width="28" height="20" rx="2" fill="currentColor" fillOpacity="0.12" />
          <rect x="24" y="33" width="16" height="10" rx="1" strokeWidth="1.8" />
          <path d="M18 48l-2 6M46 48l2 6M22 22c5-6 15-6 20 0" strokeWidth="2" />
        </svg>
      );
    case 'fruit_basket':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 31h40l-5 21H17l-5-21z" fill="currentColor" fillOpacity="0.12" />
          <path d="M16 40h32M23 31l2 21M32 31v21M41 31l-2 21" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="7" fill="currentColor" fillOpacity="0.14" />
          <circle cx="38" cy="24" r="7" fill="currentColor" fillOpacity="0.14" />
          <circle cx="31" cy="18" r="6" fill="currentColor" fillOpacity="0.14" />
          <path d="M31 12l2-5" strokeWidth="2.2" />
        </svg>
      );
    case 'microphone':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="23" y="8" width="18" height="27" rx="9" fill="currentColor" fillOpacity="0.14" />
          <path d="M23 18h18M23 24h18" strokeWidth="1.8" />
          <path d="M15 27a17 17 0 0034 0" />
          <path d="M32 44v11M22 55h20" strokeWidth="2.8" />
        </svg>
      );
    case 'sewing_machine':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 47h44v6H10z" fill="currentColor" fillOpacity="0.18" />
          <path d="M46 47V22H20c-4 0-6 2-6 6v6h8v-4h16v17" fill="currentColor" fillOpacity="0.12" />
          <path d="M18 34v8" strokeWidth="2.2" />
          <circle cx="52" cy="28" r="5" fill="currentColor" fillOpacity="0.16" />
          <path d="M36 16v6M42 16v6M34 16h10" strokeWidth="2" />
        </svg>
      );
    case 'sunflower':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M32 39v19M32 48c-5-4-10-4-12 0 4 4 9 4 12 0zM32 44c5-4 10-4 12 0-4 4-9 4-12 0z" fill="currentColor" fillOpacity="0.12" />
          <circle cx="32" cy="23" r="8" fill="currentColor" fillOpacity="0.24" />
          <path d="M32 6l3 9M32 40l3-9M15 23l9 3M49 23l-9 3M20 11l7 6M44 11l-7 6M20 35l7-6M44 35l-7-6" strokeWidth="2.4" />
          <circle cx="32" cy="23" r="16" strokeDasharray="3 5" strokeWidth="2.4" />
        </svg>
      );
    case 'deer':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M24 22l-6-13M18 14l-5-2M21 12l4-4M40 22l6-13M46 14l5-2M43 12l-4-4" strokeWidth="2.4" />
          <path d="M22 25c-4-2-9-1-10 3 3 2 7 2 10 0M42 25c4-2 9-1 10 3-3 2-7 2-10 0" fill="currentColor" fillOpacity="0.14" />
          <path d="M22 25c0 12 4 21 10 21s10-9 10-21c0-4-4-7-10-7s-10 3-10 7z" fill="currentColor" fillOpacity="0.12" />
          <circle cx="27" cy="30" r="1.5" fill="currentColor" />
          <circle cx="37" cy="30" r="1.5" fill="currentColor" />
          <ellipse cx="32" cy="40" rx="3" ry="2" fill="currentColor" />
          <path d="M26 46v8M38 46v8" strokeWidth="2.4" />
        </svg>
      );
    case 'helicopter':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 16h44M34 16v8" strokeWidth="2.8" />
          <path d="M22 24h18c8 0 14 5 14 12s-6 10-14 10H28c-6 0-8-4-8-10l-10-2V26l12 2" fill="currentColor" fillOpacity="0.12" />
          <path d="M36 28h10c3 0 5 3 5 6H36v-6z" fill="currentColor" fillOpacity="0.22" />
          <path d="M10 22v16M18 52h32M27 46v6M41 46v6" strokeWidth="2.4" />
        </svg>
      );
    case 'camel':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 34c0-5 5-7 8-7 2 0 4 4 6 4 3-7 8-12 12-12 4 0 6 8 9 11l3-9c1-4 4-6 8-5l3 4-4 3-2 10c-2 7-6 10-11 10h-2v12h-5V42h-9v13h-5V43h-6v12h-5V41l-2-7z" fill="currentColor" fillOpacity="0.12" />
          <circle cx="54" cy="20" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'cup_saucer':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M24 14c0-3 2-5 0-8M32 14c0-3 2-5 0-8M40 14c0-3 2-5 0-8" strokeWidth="2" />
          <path d="M16 21h28v13c0 8-6 13-14 13s-14-5-14-13V21z" fill="currentColor" fillOpacity="0.14" />
          <path d="M44 24h4a5 5 0 010 10h-4" strokeWidth="2.6" />
          <path d="M9 50h46c-4 4-11 6-23 6s-19-2-23-6z" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case 'kite':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="32,7 51,24 32,46 13,24" fill="currentColor" fillOpacity="0.12" />
          <path d="M32 7v39M13 24c12-4 26-4 38 0" strokeWidth="2" />
          <path d="M32 46c4 4-4 7 2 10 3 2 6 1 8-1" strokeWidth="2.2" />
        </svg>
      );
    case 'ship':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M24 14h16v9H24z" fill="currentColor" fillOpacity="0.18" />
          <path d="M15 23h34v13H15z" fill="currentColor" fillOpacity="0.1" />
          <path d="M22 29h4M30 29h4M38 29h4" strokeWidth="2.2" />
          <path d="M8 36h48l-6 14H14L8 36z" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 55c5-3 10-3 16 0s11 3 16 0 11-3 16 0" strokeWidth="2" />
        </svg>
      );
    case 'flashlight':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M40 16l8-8 8 8-8 8-8-8z" fill="currentColor" fillOpacity="0.2" />
          <path d="M14 42l26-26 8 8-26 26-8-8z" fill="currentColor" fillOpacity="0.12" />
          <circle cx="29" cy="35" r="2.2" fill="currentColor" />
          <path d="M12 52l-4 4M48 8l2-4M56 16l4-2M54 10l5-5" strokeWidth="2" />
        </svg>
      );
    case 'tractor':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 34V18h18l4 10h16v12" fill="currentColor" fillOpacity="0.12" />
          <path d="M18 22h11v10H18z" fill="currentColor" fillOpacity="0.2" />
          <path d="M44 28V16h4" strokeWidth="2.6" />
          <circle cx="20" cy="44" r="11" fill="currentColor" fillOpacity="0.16" />
          <circle cx="20" cy="44" r="4" fill="currentColor" />
          <circle cx="48" cy="47" r="7" fill="currentColor" fillOpacity="0.16" />
          <circle cx="48" cy="47" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'electric_fan':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="32" cy="26" r="18" fill="currentColor" fillOpacity="0.08" />
          <path d="M32 26c-4-10 4-15 6-10 2 5-3 9-6 10z" fill="currentColor" fillOpacity="0.28" />
          <path d="M32 26c10-2 13 6 8 8-5 2-7-4-8-8z" fill="currentColor" fillOpacity="0.28" />
          <path d="M32 26c-6 8-13 3-10-1 3-4 8-2 10 1z" fill="currentColor" fillOpacity="0.28" />
          <circle cx="32" cy="26" r="3" fill="currentColor" />
          <path d="M32 44v10M20 54h24" strokeWidth="3" />
        </svg>
      );
    case 'light_bulb':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M32 10a16 16 0 00-10 28c2 2 3 5 3 8h14c0-3 1-6 3-8a16 16 0 00-10-28z" fill="currentColor" fillOpacity="0.14" />
          <path d="M26 46h12M27 51h10M29 56h6" strokeWidth="2.6" />
          <path d="M28 31l4-7 4 7" strokeWidth="2" />
          <path d="M32 3v3M10 25H6M58 25h-4M14 10l3 3M50 10l-3 3" strokeWidth="2" />
        </svg>
      );
    case 'rooster':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M22 14c0-4 4-6 6-3 2-3 6-1 6 3" fill="currentColor" fillOpacity="0.3" />
          <path d="M26 16c-2 6 0 11 4 14h10c7-4 12-10 14-18-5 2-9 6-10 11-5-1-10 0-12 2l-2-9-6 2 4 3" fill="currentColor" fillOpacity="0.12" />
          <path d="M26 30c-3 8 2 15 10 15 9 0 15-6 15-15" fill="currentColor" fillOpacity="0.1" />
          <path d="M34 45l-2 10M41 45l3 10M29 55h7M41 55h7" strokeWidth="2.3" />
          <circle cx="28" cy="19" r="1.3" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" className={className}>
          <circle cx="32" cy="32" r="22" fill="currentColor" fillOpacity="0.1" />
          <path d="M22 32l7 7 13-14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function BrandLogoMark({
  logoType,
  logoIcon,
  logoUrl,
  appName,
  size = 36,
}: {
  logoType: 'icon' | 'custom';
  logoIcon: string;
  logoUrl: string;
  appName: string;
  size?: number;
}) {
  if (logoType === 'custom' && logoUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-lg overflow-hidden bg-white border border-[#E4E7EC] flex items-center justify-center shrink-0"
      >
        <img
          src={logoUrl}
          alt={appName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain p-0.5"
        />
      </div>
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: 'var(--brand-primary)',
        color: 'var(--brand-on-primary)',
      }}
      className="rounded-lg flex items-center justify-center shrink-0"
    >
      {logoIcon === 'shield' ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <path d="M12 3l7 3v5c0 4.8-3 8.5-7 10-4-1.5-7-5.2-7-10V6l7-3z" />
          <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : logoIcon === 'badge' ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2" strokeLinecap="round" />
        </svg>
      ) : logoIcon === 'grid' ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
          <path d="M13.5 16.75h6.5M16.75 13.5v6.5" strokeLinecap="round" />
        </svg>
      ) : logoIcon === 'printer' ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <path d="M6 9V4h12v5" strokeLinejoin="round" />
          <rect x="4" y="9" width="16" height="8" rx="1.5" />
          <path d="M7 14h10v6H7z" fill="currentColor" fillOpacity="0.2" strokeLinejoin="round" />
        </svg>
      ) : logoIcon === 'mark' ? (
        <span className="font-display font-bold text-base leading-none">
          {(appName || 'V').trim().charAt(0).toUpperCase()}
        </span>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <rect x="4" y="10" width="16" height="10" rx="1.5" />
          <path d="M8 10V6.5a1 1 0 011-1h6a1 1 0 011 1V10" />
          <path d="M9 14.5l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}
