/**
 * Utility for Google Sheets Integration as a Database
 * Allows creating spreadsheets, appending/updating rows in specific sheets, and fetching/merging data.
 */

import { StudentAssessmentState } from '../types';

// Headers for the four separate sheets
export const IDENTITAS_HEADERS = [
  'ID',
  'Nama Lengkap',
  'NISN',
  'Jenis Kelamin',
  'Tanggal Lahir',
  'Sekolah Asal',
  'Kelas/Rombel',
  'Tanggal Asesmen',
  'Kota/Kabupaten',
  'Nama Guru',
  'NIP Guru',
  'Nama Orang Tua',
  'Tanggal Diupdate'
];

export const IMT_HEADERS = [
  'ID',
  'Nama Lengkap',
  'Kelas/Rombel',
  'Berat Badan (kg)',
  'Tinggi Badan (cm)',
  'BMI',
  'Kategori Gizi',
  'Tanggal Diupdate'
];

export const DENYUT_HEADERS = [
  'ID',
  'Nama Lengkap',
  'Kelas/Rombel',
  'HR Sebelum (bpm)',
  'Kategori HR Sebelum',
  'HR Sesudah (bpm)',
  'Kategori HR Sesudah',
  'Tanggal Diupdate'
];

export const FLEKS_HEADERS = [
  'ID',
  'Nama Lengkap',
  'Kelas/Rombel',
  'Fleksibilitas Terbaik (cm)',
  'Kategori Fleksibilitas',
  'Tanggal Diupdate'
];

// Fallback headers for compatibility
export const SPREADSHEET_HEADERS = [
  'ID', 'Nama Lengkap', 'NISN', 'Jenis Kelamin', 'Tanggal Lahir', 'Sekolah Asal',
  'Rombel/Kelas', 'Tanggal Asesmen', 'Kota/Kabupaten', 'Nama Guru', 'NIP Guru',
  'Nama Orang Tua', 'Berat Badan (kg)', 'Tinggi Badan (cm)', 'BMI', 'Kategori Gizi',
  'HR Sebelum (bpm)', 'Kategori HR Sebelum', 'HR Sesudah (bpm)', 'Kategori HR Sesudah',
  'Fleksibilitas Terbaik (cm)', 'Kategori Fleksibilitas', 'Tanggal Disimpan'
];

export function studentStateToRow(student: StudentAssessmentState): any[] {
  return [
    student.id || '',
    student.identitas.nama || '',
    student.identitas.nisn || '',
    student.identitas.jk || '',
    student.identitas.tgl_lahir || '',
    student.identitas.sekolah || '',
    student.identitas.kelas || '',
    student.identitas.tgl_asesmen || '',
    student.identitas.kota || '',
    student.identitas.guru || '',
    student.identitas.nip_guru || '',
    student.identitas.ortu || '',
    student.imt.bb || 0,
    student.imt.tb || 0,
    student.imt.skor || '0.0',
    student.imt.kat || '',
    student.hr_seb.bpm || 0,
    student.hr_seb.kat || '',
    student.hr_ses.bpm || 0,
    student.hr_ses.kat || '',
    student.flex.best || 0,
    student.flex.kat || '',
    student.savedAt || new Date().toISOString()
  ];
}

export function rowToStudentState(row: any[]): StudentAssessmentState {
  const id = row[0] || Math.random().toString(36).substring(2, 9);
  return {
    id,
    identitas: {
      nama: row[1] || '',
      nisn: row[2] || '',
      jk: row[3] || '',
      tgl_lahir: row[4] || '',
      sekolah: row[5] || '',
      kelas: row[6] || '',
      tgl_asesmen: row[7] || '',
      kota: row[8] || 'Kota Tangerang',
      guru: row[9] || '',
      nip_guru: row[10] || '',
      ortu: row[11] || ''
    },
    imt: {
      bb: parseFloat(row[12]) || 0,
      tb: parseFloat(row[13]) || 0,
      skor: row[14] || '0.0',
      kat: row[15] || '',
      tl: '-',
      r_murid: '-',
      r_guru: '-',
      r_ortu: '-'
    },
    hr_seb: {
      count: 0,
      bpm: parseInt(row[16]) || 0,
      kat: row[17] || '',
      int: '-',
      tl: '-'
    },
    hr_ses: {
      count: 0,
      bpm: parseInt(row[18]) || 0,
      kat: row[19] || '',
      int: '-',
      tl: '-'
    },
    flex: {
      p1: 0,
      p2: 0,
      p3: 0,
      best: parseFloat(row[20]) || 0,
      kat: row[21] || '',
      r_murid: '-',
      r_guru: '-',
      r_ortu: '-'
    },
    savedAt: row[22] || ''
  };
}

/**
 * Ensures required sheets exist in the spreadsheet and have headers initialized.
 */
export async function ensureSheetsExistAndInitialize(accessToken: string, spreadsheetId: string): Promise<void> {
  const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`;
  const response = await fetch(getUrl, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });
  if (!response.ok) {
    throw new Error('Gagal mengakses metadata Spreadsheet. Pastikan ID Spreadsheet benar.');
  }
  const data = await response.json();
  const existingTitles = data.sheets?.map((s: any) => s.properties?.title) || [];

  const requiredSheets = [
    { title: 'Identitas_Murid', headers: IDENTITAS_HEADERS },
    { title: 'Identifikasi_IMT', headers: IMT_HEADERS },
    { title: 'Denyut_Jantung', headers: DENYUT_HEADERS },
    { title: 'Tes_Fleksibilitas', headers: FLEKS_HEADERS }
  ];

  const requests: any[] = [];
  requiredSheets.forEach(sheet => {
    if (!existingTitles.includes(sheet.title)) {
      requests.push({
        addSheet: {
          properties: {
            title: sheet.title
          }
        }
      });
    }
  });

  if (requests.length > 0) {
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`;
    const updateRes = await fetch(updateUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ requests })
    });
    if (!updateRes.ok) {
      throw new Error('Gagal membuat sub-sheet baru di Google Sheets');
    }
  }

  // Initialize headers for each sheet if empty
  for (const sheet of requiredSheets) {
    const checkUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheet.title}!A1:A1`;
    const checkRes = await fetch(checkUrl, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    const checkData = await checkRes.json();
    if (!checkData.values || checkData.values.length === 0 || !checkData.values[0][0]) {
      const colLetter = String.fromCharCode(65 + sheet.headers.length - 1);
      const range = `${sheet.title}!A1:${colLetter}1`;
      const putUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`;
      await fetch(putUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          range,
          majorDimension: 'ROWS',
          values: [sheet.headers]
        })
      });
    }
  }
}

/**
 * Creates a brand new Google Spreadsheet with our specialized sheets
 */
export async function createNewSpreadsheet(accessToken: string, title: string): Promise<string> {
  const url = 'https://sheets.googleapis.com/v4/spreadsheets';
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: {
        title: title || 'Asesmen Kebugaran Siswa SMP PGRI'
      },
      sheets: [
        { properties: { title: 'Identitas_Murid' } },
        { properties: { title: 'Identifikasi_IMT' } },
        { properties: { title: 'Denyut_Jantung' } },
        { properties: { title: 'Tes_Fleksibilitas' } }
      ]
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Gagal membuat Spreadsheet baru');
  }

  const data = await response.json();
  const spreadsheetId = data.spreadsheetId;

  // Initialize all sheet headers
  await ensureSheetsExistAndInitialize(accessToken, spreadsheetId);

  return spreadsheetId;
}

/**
 * Appends or updates student basic identity inside 'Identitas_Murid' sheet
 */
export async function saveIdentitasToSheet(
  accessToken: string,
  spreadsheetId: string,
  student: StudentAssessmentState
): Promise<void> {
  await ensureSheetsExistAndInitialize(accessToken, spreadsheetId);
  const sheetName = 'Identitas_Murid';
  const range = `${sheetName}!A:M`;
  
  const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`;
  const res = await fetch(getUrl, { headers: { 'Authorization': `Bearer ${accessToken}` } });
  const data = await res.json();
  const rows: any[][] = data.values || [];

  const studentRow = [
    student.id,
    student.identitas.nama || '',
    student.identitas.nisn || '',
    student.identitas.jk || '',
    student.identitas.tgl_lahir || '',
    student.identitas.sekolah || '',
    student.identitas.kelas || '',
    student.identitas.tgl_asesmen || '',
    student.identitas.kota || 'Kota Tangerang',
    student.identitas.guru || '',
    student.identitas.nip_guru || '',
    student.identitas.ortu || '',
    student.savedAt || new Date().toISOString()
  ];

  let existingIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === student.id || (student.identitas.nisn && rows[i][2] === student.identitas.nisn)) {
      existingIndex = i;
      break;
    }
  }

  if (existingIndex !== -1) {
    const rowNum = existingIndex + 1;
    const updateRange = `${sheetName}!A${rowNum}:M${rowNum}`;
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${updateRange}?valueInputOption=USER_ENTERED`;
    await fetch(updateUrl, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ range: updateRange, majorDimension: 'ROWS', values: [studentRow] })
    });
  } else {
    const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A:A:append?valueInputOption=USER_ENTERED`;
    await fetch(appendUrl, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [studentRow] })
    });
  }
}

/**
 * Appends or updates student physical measurements inside 'Identifikasi_IMT' sheet
 */
export async function saveImtToSheet(
  accessToken: string,
  spreadsheetId: string,
  student: StudentAssessmentState
): Promise<void> {
  await ensureSheetsExistAndInitialize(accessToken, spreadsheetId);
  const sheetName = 'Identifikasi_IMT';
  const range = `${sheetName}!A:H`;

  const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`;
  const res = await fetch(getUrl, { headers: { 'Authorization': `Bearer ${accessToken}` } });
  const data = await res.json();
  const rows: any[][] = data.values || [];

  const studentRow = [
    student.id,
    student.identitas.nama || '',
    student.identitas.kelas || '',
    student.imt.bb || 0,
    student.imt.tb || 0,
    student.imt.skor || '0.0',
    student.imt.kat || '',
    new Date().toISOString()
  ];

  let existingIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === student.id) {
      existingIndex = i;
      break;
    }
  }

  if (existingIndex !== -1) {
    const rowNum = existingIndex + 1;
    const updateRange = `${sheetName}!A${rowNum}:H${rowNum}`;
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${updateRange}?valueInputOption=USER_ENTERED`;
    await fetch(updateUrl, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ range: updateRange, majorDimension: 'ROWS', values: [studentRow] })
    });
  } else {
    const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A:A:append?valueInputOption=USER_ENTERED`;
    await fetch(appendUrl, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [studentRow] })
    });
  }
}

/**
 * Appends or updates student heart rate records inside 'Denyut_Jantung' sheet
 */
export async function saveDenyutToSheet(
  accessToken: string,
  spreadsheetId: string,
  student: StudentAssessmentState
): Promise<void> {
  await ensureSheetsExistAndInitialize(accessToken, spreadsheetId);
  const sheetName = 'Denyut_Jantung';
  const range = `${sheetName}!A:H`;

  const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`;
  const res = await fetch(getUrl, { headers: { 'Authorization': `Bearer ${accessToken}` } });
  const data = await res.json();
  const rows: any[][] = data.values || [];

  const studentRow = [
    student.id,
    student.identitas.nama || '',
    student.identitas.kelas || '',
    student.hr_seb.bpm || 0,
    student.hr_seb.kat || '',
    student.hr_ses.bpm || 0,
    student.hr_ses.kat || '',
    new Date().toISOString()
  ];

  let existingIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === student.id) {
      existingIndex = i;
      break;
    }
  }

  if (existingIndex !== -1) {
    const rowNum = existingIndex + 1;
    const updateRange = `${sheetName}!A${rowNum}:H${rowNum}`;
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${updateRange}?valueInputOption=USER_ENTERED`;
    await fetch(updateUrl, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ range: updateRange, majorDimension: 'ROWS', values: [studentRow] })
    });
  } else {
    const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A:A:append?valueInputOption=USER_ENTERED`;
    await fetch(appendUrl, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [studentRow] })
    });
  }
}

/**
 * Appends or updates student flexibility records inside 'Tes_Fleksibilitas' sheet
 */
export async function saveFleksibilitasToSheet(
  accessToken: string,
  spreadsheetId: string,
  student: StudentAssessmentState
): Promise<void> {
  await ensureSheetsExistAndInitialize(accessToken, spreadsheetId);
  const sheetName = 'Tes_Fleksibilitas';
  const range = `${sheetName}!A:F`;

  const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`;
  const res = await fetch(getUrl, { headers: { 'Authorization': `Bearer ${accessToken}` } });
  const data = await res.json();
  const rows: any[][] = data.values || [];

  const studentRow = [
    student.id,
    student.identitas.nama || '',
    student.identitas.kelas || '',
    student.flex.best || 0,
    student.flex.kat || '',
    new Date().toISOString()
  ];

  let existingIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === student.id) {
      existingIndex = i;
      break;
    }
  }

  if (existingIndex !== -1) {
    const rowNum = existingIndex + 1;
    const updateRange = `${sheetName}!A${rowNum}:F${rowNum}`;
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${updateRange}?valueInputOption=USER_ENTERED`;
    await fetch(updateUrl, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ range: updateRange, majorDimension: 'ROWS', values: [studentRow] })
    });
  } else {
    const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A:A:append?valueInputOption=USER_ENTERED`;
    await fetch(appendUrl, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [studentRow] })
    });
  }
}

/**
 * Fetches all student records across all four sheets and merges them on student.id
 */
export async function fetchMergedStudentsFromSheets(
  accessToken: string,
  spreadsheetId: string
): Promise<StudentAssessmentState[]> {
  await ensureSheetsExistAndInitialize(accessToken, spreadsheetId);

  const fetchSheet = async (sheetName: string) => {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A2:Z1000`;
    const res = await fetch(url, { headers: { 'Authorization': `Bearer ${accessToken}` } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.values || [];
  };

  const [identitasRows, imtRows, denyutRows, flexRows] = await Promise.all([
    fetchSheet('Identitas_Murid'),
    fetchSheet('Identifikasi_IMT'),
    fetchSheet('Denyut_Jantung'),
    fetchSheet('Tes_Fleksibilitas')
  ]);

  const studentMap: Record<string, StudentAssessmentState> = {};

  identitasRows.forEach(row => {
    const id = row[0];
    if (!id) return;
    studentMap[id] = {
      id,
      identitas: {
        nama: row[1] || '',
        nisn: row[2] || '',
        jk: row[3] || '',
        tgl_lahir: row[4] || '',
        sekolah: row[5] || '',
        kelas: row[6] || '',
        tgl_asesmen: row[7] || '',
        kota: row[8] || 'Kota Tangerang',
        guru: row[9] || '',
        nip_guru: row[10] || '',
        ortu: row[11] || ''
      },
      imt: { bb: 0, tb: 0, skor: '0.0', kat: '', tl: '-', r_murid: '-', r_guru: '-', r_ortu: '-' },
      hr_seb: { count: 0, bpm: 0, kat: '', int: '-', tl: '-' },
      hr_ses: { count: 0, bpm: 0, kat: '', int: '-', tl: '-' },
      flex: { p1: 0, p2: 0, p3: 0, best: 0, kat: '', r_murid: '-', r_guru: '-', r_ortu: '-' },
      savedAt: row[12] || ''
    };
  });

  imtRows.forEach(row => {
    const id = row[0];
    if (id && studentMap[id]) {
      studentMap[id].imt.bb = parseFloat(row[3]) || 0;
      studentMap[id].imt.tb = parseFloat(row[4]) || 0;
      studentMap[id].imt.skor = row[5] || '0.0';
      studentMap[id].imt.kat = row[6] || '';
    }
  });

  denyutRows.forEach(row => {
    const id = row[0];
    if (id && studentMap[id]) {
      studentMap[id].hr_seb.bpm = parseInt(row[3]) || 0;
      studentMap[id].hr_seb.kat = row[4] || '';
      studentMap[id].hr_ses.bpm = parseInt(row[5]) || 0;
      studentMap[id].hr_ses.kat = row[6] || '';
    }
  });

  flexRows.forEach(row => {
    const id = row[0];
    if (id && studentMap[id]) {
      studentMap[id].flex.best = parseFloat(row[3]) || 0;
      studentMap[id].flex.kat = row[4] || '';
    }
  });

  return Object.values(studentMap);
}

/**
 * Bulk exports all students in local state into all four Google Sheets tabs
 */
export async function exportBulkToAllSheets(
  accessToken: string,
  spreadsheetId: string,
  students: StudentAssessmentState[]
): Promise<void> {
  await ensureSheetsExistAndInitialize(accessToken, spreadsheetId);
  if (students.length === 0) return;

  const identitasRows = students.map(student => [
    student.id,
    student.identitas.nama || '',
    student.identitas.nisn || '',
    student.identitas.jk || '',
    student.identitas.tgl_lahir || '',
    student.identitas.sekolah || '',
    student.identitas.kelas || '',
    student.identitas.tgl_asesmen || '',
    student.identitas.kota || 'Kota Tangerang',
    student.identitas.guru || '',
    student.identitas.nip_guru || '',
    student.identitas.ortu || '',
    student.savedAt || new Date().toISOString()
  ]);

  const imtRows = students.map(student => [
    student.id,
    student.identitas.nama || '',
    student.identitas.kelas || '',
    student.imt.bb || 0,
    student.imt.tb || 0,
    student.imt.skor || '0.0',
    student.imt.kat || '',
    new Date().toISOString()
  ]);

  const denyutRows = students.map(student => [
    student.id,
    student.identitas.nama || '',
    student.identitas.kelas || '',
    student.hr_seb.bpm || 0,
    student.hr_seb.kat || '',
    student.hr_ses.bpm || 0,
    student.hr_ses.kat || '',
    new Date().toISOString()
  ]);

  const flexRows = students.map(student => [
    student.id,
    student.identitas.nama || '',
    student.identitas.kelas || '',
    student.flex.best || 0,
    student.flex.kat || '',
    new Date().toISOString()
  ]);

  const writeSheet = async (sheetName: string, rows: any[][]) => {
    const range = `${sheetName}!A2:Z${rows.length + 1}`;
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`;
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ range, majorDimension: 'ROWS', values: rows })
    });
    if (!res.ok) {
      throw new Error(`Gagal menulis data ke sheet ${sheetName}`);
    }
  };

  await Promise.all([
    writeSheet('Identitas_Murid', identitasRows),
    writeSheet('Identifikasi_IMT', imtRows),
    writeSheet('Denyut_Jantung', denyutRows),
    writeSheet('Tes_Fleksibilitas', flexRows)
  ]);
}

// Legacy function mapping for backward compatibility if called elsewhere
export async function saveOrUpdateStudentToSheet(
  accessToken: string,
  spreadsheetId: string,
  student: StudentAssessmentState
): Promise<void> {
  await Promise.all([
    saveIdentitasToSheet(accessToken, spreadsheetId, student),
    saveImtToSheet(accessToken, spreadsheetId, student),
    saveDenyutToSheet(accessToken, spreadsheetId, student),
    saveFleksibilitasToSheet(accessToken, spreadsheetId, student)
  ]);
}

export async function fetchStudentsFromSheet(
  accessToken: string,
  spreadsheetId: string
): Promise<StudentAssessmentState[]> {
  return fetchMergedStudentsFromSheets(accessToken, spreadsheetId);
}

export async function exportBulkToSheet(
  accessToken: string,
  spreadsheetId: string,
  students: StudentAssessmentState[]
): Promise<void> {
  await exportBulkToAllSheets(accessToken, spreadsheetId, students);
}

/**
 * Saves or updates student records using a Google Apps Script Web App URL.
 * Bypasses direct Google Sheets OAuth limitations for easy custom server-less submission.
 */
export async function saveToGasUrl(
  gasUrl: string,
  sheetName: string,
  studentId: string,
  payload: any[]
): Promise<void> {
  const url = gasUrl.trim();
  const body = {
    action: 'write',
    sheetName,
    studentId,
    payload
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok && response.status !== 0) {
      throw new Error(`Status ${response.status}`);
    }
  } catch (err) {
    console.warn('Gagal menulis data via POST, mencoba via GET...', err);
    // Try via GET search parameters as alternative write (some GAS scripts support write via GET)
    const getUrl = new URL(url);
    getUrl.searchParams.set('action', 'write');
    getUrl.searchParams.set('sheetName', sheetName);
    getUrl.searchParams.set('studentId', studentId);
    getUrl.searchParams.set('payload', JSON.stringify(payload));
    
    const response = await fetch(getUrl.toString(), { method: 'GET' });
    if (!response.ok) {
      throw new Error(`Server GAS (GET) mengembalikan status ${response.status}`);
    }
  }
}

/**
 * Fetches all student records from Google Apps Script Web App and builds merged student state.
 */
export async function fetchFromGasUrl(gasUrl: string): Promise<StudentAssessmentState[]> {
  const url = gasUrl.trim();
  let responseText = '';

  // 1. Try POST request first (POST requests with action 'read' return the actual data)
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({ action: 'read' })
    });

    if (response.ok) {
      responseText = await response.text();
    } else {
      console.warn(`POST returned status ${response.status}`);
    }
  } catch (postErr) {
    console.warn('Gagal menarik data via POST, mencoba via GET...', postErr);
  }

  // 2. Fall back to GET request if POST was not successful or returned empty
  if (!responseText) {
    const getUrl = new URL(url);
    getUrl.searchParams.set('action', 'read');
    
    const response = await fetch(getUrl.toString(), {
      method: 'GET'
    });
    if (response.ok) {
      responseText = await response.text();
    } else {
      throw new Error(`Server GAS mengembalikan status ${response.status}`);
    }
  }

  if (!responseText) {
    throw new Error('Tidak menerima data dari Web App GAS');
  }

  // Check if the response is actually the status text indicating connector is active but not returning data
  if (responseText.includes('Konektor Web App GAS') || !responseText.trim().startsWith('{')) {
    throw new Error(`Konektor Web App GAS Aktif, namun server tidak mengembalikan data (Respon: "${responseText.substring(0, 60)}")`);
  }

  let result: any;
  try {
    result = JSON.parse(responseText);
  } catch (jsonErr) {
    console.error('Respon bukan JSON valid:', responseText);
    throw new Error('Respon dari GAS bukan format JSON yang valid');
  }

  if (result.status !== 'success' || !result.data) {
    throw new Error(result.message || 'Format data dari GAS tidak valid');
  }

  const data = result.data;
  const identitasRows = data.Identitas_Murid || [];
  const imtRows = data.Identifikasi_IMT || [];
  const denyutRows = data.Denyut_Jantung || [];
  const flexRows = data.Tes_Fleksibilitas || [];

  const studentMap: Record<string, StudentAssessmentState> = {};

  identitasRows.forEach((row: any[]) => {
    const id = row[0];
    if (!id || id === 'ID' || id === 'id') return; // Skip header or empty
    studentMap[id] = {
      id,
      identitas: {
        nama: row[1] || '',
        nisn: row[2] || '',
        jk: row[3] || '',
        tgl_lahir: row[4] || '',
        sekolah: row[5] || '',
        kelas: row[6] || '',
        tgl_asesmen: row[7] || '',
        kota: row[8] || 'Kota Tangerang',
        guru: row[9] || '',
        nip_guru: row[10] || '',
        ortu: row[11] || ''
      },
      imt: { bb: 0, tb: 0, skor: '0.0', kat: '', tl: '-', r_murid: '-', r_guru: '-', r_ortu: '-' },
      hr_seb: { count: 0, bpm: 0, kat: '', int: '-', tl: '-' },
      hr_ses: { count: 0, bpm: 0, kat: '', int: '-', tl: '-' },
      flex: { p1: 0, p2: 0, p3: 0, best: 0, kat: '', r_murid: '-', r_guru: '-', r_ortu: '-' },
      savedAt: row[12] || ''
    };
  });

  imtRows.forEach((row: any[]) => {
    const id = row[0];
    if (id && studentMap[id]) {
      studentMap[id].imt.bb = parseFloat(row[3]) || 0;
      studentMap[id].imt.tb = parseFloat(row[4]) || 0;
      studentMap[id].imt.skor = row[5] || '0.0';
      studentMap[id].imt.kat = row[6] || '';
    }
  });

  denyutRows.forEach((row: any[]) => {
    const id = row[0];
    if (id && studentMap[id]) {
      studentMap[id].hr_seb.bpm = parseInt(row[3]) || 0;
      studentMap[id].hr_seb.kat = row[4] || '';
      studentMap[id].hr_ses.bpm = parseInt(row[5]) || 0;
      studentMap[id].hr_ses.kat = row[6] || '';
    }
  });

  flexRows.forEach((row: any[]) => {
    const id = row[0];
    if (id && studentMap[id]) {
      studentMap[id].flex.best = parseFloat(row[3]) || 0;
      studentMap[id].flex.kat = row[4] || '';
    }
  });

  return Object.values(studentMap);
}
