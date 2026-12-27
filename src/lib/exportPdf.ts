import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Gender, Voter } from '../types';

export async function exportElementTo58mmPdf(element: HTMLElement, fileName: string): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2.5,
    backgroundColor: '#ffffff',
    useCORS: true,
    logging: false,
  });
  const imgData = canvas.toDataURL('image/png');
  const widthMm = 58;
  const heightMm = Math.max(85, Math.round((canvas.height * widthMm) / canvas.width) + 4);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [widthMm, heightMm],
  });

  pdf.addImage(imgData, 'PNG', 0, 1, widthMm, (canvas.height * widthMm) / canvas.width);
  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}

export async function exportBatchContainerToA4Pdf(
  slipElements: HTMLElement[],
  fileName: string,
): Promise<void> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 8;
  const marginY = 8;
  const gapX = 6;
  const gapY = 6;
  const cols = 2;
  const cardWidth = (pageWidth - marginX * 2 - gapX) / cols;

  let col = 0;
  let cursorY = marginY;
  let rowMaxHeight = 0;

  for (let i = 0; i < slipElements.length; i++) {
    const el = slipElements[i];
    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
    });
    const imgData = canvas.toDataURL('image/png');
    const cardHeight = (canvas.height * cardWidth) / canvas.width;

    if (col === 0 && cursorY + cardHeight > pageHeight - marginY) {
      pdf.addPage();
      cursorY = marginY;
      rowMaxHeight = 0;
    }

    const x = marginX + col * (cardWidth + gapX);
    pdf.addImage(imgData, 'PNG', x, cursorY, cardWidth, cardHeight);
    rowMaxHeight = Math.max(rowMaxHeight, cardHeight);

    col += 1;
    if (col >= cols) {
      col = 0;
      cursorY += rowMaxHeight + gapY;
      rowMaxHeight = 0;
    }
  }

  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}

export function triggerBrowserPrint(mode: '58mm' | 'a4'): void {
  const cls = mode === '58mm' ? 'print-mode-58mm' : 'print-mode-a4';
  document.body.classList.remove('print-mode-58mm', 'print-mode-a4');
  document.body.classList.add(cls);

  const cleanup = () => {
    document.body.classList.remove('print-mode-58mm', 'print-mode-a4');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);

  // Brief frame to let React commit print-only DOM & CSS class
  window.setTimeout(() => {
    window.print();
  }, 120);
}

export function exportVotersToCsv(voters: Voter[], fileName = 'voter-list.csv'): void {
  const headers = [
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
  ];

  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.join(','),
    ...voters.map((v) =>
      headers
        .map((key) => escape(v[key as keyof Voter] as string | number))
        .join(','),
    ),
  ];

  // UTF-8 BOM ensures Microsoft Excel renders Bengali characters cleanly
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function parseVotersFromCsv(
  text: string,
  ownerId: string,
  defaultPollingCenter: string,
): Voter[] {
  const cleaned = text.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const idx = (names: string[]) => header.findIndex((h) => names.includes(h));

  const serialIdx = idx(['serialno', 'serial', 'sl', 'ক্রমিক']);
  const voterNoIdx = idx(['voterno', 'voter_no', 'nid', 'ভোটার নম্বর']);
  const nameIdx = idx(['name', 'নাম', 'ভোটারের নাম']);
  const fatherIdx = idx(['fatherorhusband', 'father', 'husband', 'পিতা', 'স্বামী']);
  const motherIdx = idx(['mothername', 'mother', 'মাতা']);
  const genderIdx = idx(['gender', 'লিঙ্গ']);
  const dobIdx = idx(['dob', 'birthdate', 'জন্ম তারিখ']);
  const ageIdx = idx(['age', 'বয়স']);
  const profIdx = idx(['profession', 'পেশা']);
  const wardIdx = idx(['ward', 'ওয়ার্ড']);
  const areaIdx = idx(['area', 'village', 'para', 'এলাকা']);
  const addrIdx = idx(['holdingaddress', 'address', 'ঠিকানা']);
  const centerIdx = idx(['pollingcenter', 'center', 'ভোটকেন্দ্র']);
  const boothIdx = idx(['boothno', 'booth', 'কক্ষ']);
  const phoneIdx = idx(['phone', 'mobile', 'মোবাইল']);
  const notesIdx = idx(['notes', 'note', 'মন্তব্য']);

  const now = new Date().toISOString();
  const parsed: Voter[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const get = (k: number) => (k >= 0 && cols[k] ? cols[k].trim() : '');

    const name = get(nameIdx) || cols[2] || cols[1] || '';
    const voterNo = get(voterNoIdx) || cols[1] || `${Date.now()}${i}`.slice(-12);
    if (!name) continue;

    const rawGender = get(genderIdx).toLowerCase();
    const gender: Gender =
      rawGender.includes('f') || rawGender.includes('মহিলা') || rawGender.includes('নারী')
        ? 'female'
        : rawGender.includes('o') || rawGender.includes('তৃতীয়')
        ? 'other'
        : 'male';

    parsed.push({
      id: `imp-${Date.now()}-${i}`,
      ownerId,
      serialNo: parseInt(get(serialIdx), 10) || i,
      voterNo,
      name,
      fatherOrHusband: get(fatherIdx),
      motherName: get(motherIdx),
      gender,
      dob: get(dobIdx),
      age: parseInt(get(ageIdx), 10) || 0,
      profession: get(profIdx),
      ward: get(wardIdx) || '01',
      area: get(areaIdx) || 'সাধারণ এলাকা',
      holdingAddress: get(addrIdx),
      pollingCenter: get(centerIdx) || defaultPollingCenter,
      boothNo: get(boothIdx),
      phone: get(phoneIdx),
      notes: get(notesIdx),
      printCount: 0,
      lastPrintedAt: '',
      createdAt: now,
      updatedAt: now,
    });
  }
  return parsed;
}
