/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { StudentAssessmentState, createEmptyAssessmentState } from '../types';

export function downloadExcelTemplate() {
  const headers = [
    'Nama Lengkap Murid',
    'NISN',
    'Jenis Kelamin',
    'Tanggal Lahir',
    'Nama Sekolah Asal',
    'Kelas',
    'Tanggal Asesmen',
    'Kota / Kabupaten (Kota Tangerang)',
    'Orang Tua',
    'Nama Guru / Petugas Asesmen',
    'NIP Guru / Petugas Asesmen'
  ];

  const sampleData = [
    {
      'Nama Lengkap Murid': 'Ahmad Fauzi',
      'NISN': '3124567890',
      'Jenis Kelamin': 'Laki-laki',
      'Tanggal Lahir': '2013-05-12',
      'Nama Sekolah Asal': 'SDN Jatiuwung 1',
      'Kelas': 'Kelas VII-A',
      'Tanggal Asesmen': '2026-07-13',
      'Kota / Kabupaten (Kota Tangerang)': 'Kota Tangerang',
      'Orang Tua': 'Budi Santoso',
      'Nama Guru / Petugas Asesmen': 'Hidayat, S.Pd.',
      'NIP Guru / Petugas Asesmen': '198501012010011001'
    },
    {
      'Nama Lengkap Murid': 'Siti Aminah',
      'NISN': '3129876543',
      'Jenis Kelamin': 'Perempuan',
      'Tanggal Lahir': '2013-10-24',
      'Nama Sekolah Asal': 'SDN Jatiuwung 3',
      'Kelas': 'Kelas VII-B',
      'Tanggal Asesmen': '2026-07-13',
      'Kota / Kabupaten (Kota Tangerang)': 'Kota Tangerang',
      'Orang Tua': 'Suhartono',
      'Nama Guru / Petugas Asesmen': 'Hidayat, S.Pd.',
      'NIP Guru / Petugas Asesmen': '198501012010011001'
    }
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData, { header: headers });
  
  // Adjust column widths
  ws['!cols'] = headers.map(h => ({ wch: Math.max(h.length + 3, 16) }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data Murid');
  XLSX.writeFile(wb, 'Template_Upload_Data_Siswa.xlsx');
}

// Helper to convert Excel serial date to YYYY-MM-DD
function parseExcelDate(val: any): string {
  if (!val) return '';
  if (typeof val === 'number') {
    // Excel base date is 1899-12-30
    const date = new Date((val - 25569) * 86400 * 1000);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  
  const str = String(val).trim();
  // Check if already in YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str;
  }
  
  // Check DD-MM-YYYY or DD/MM/YYYY
  const parts = str.split(/[-/]/);
  if (parts.length === 3) {
    if (parts[2].length === 4) {
      // Assuming DD-MM-YYYY
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    } else if (parts[0].length === 4) {
      // Assuming YYYY-MM-DD or YYYY-DD-MM (fallback to direct join)
      return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
    }
  }

  // Attempt standard Date parsing
  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  return '';
}

export function parseExcelStudentData(sheetData: any[]): StudentAssessmentState[] {
  const result: StudentAssessmentState[] = [];

  for (const row of sheetData) {
    // We map keys using flexible matches
    const keys = Object.keys(row);
    
    const findValue = (possibleHeaders: string[]): string => {
      const matchedKey = keys.find(k => 
        possibleHeaders.some(ph => k.toLowerCase().replace(/[\s_/()]/g, '').includes(ph.toLowerCase().replace(/[\s_/()]/g, '')))
      );
      return matchedKey ? String(row[matchedKey]).trim() : '';
    };

    const nama = findValue(['Nama Lengkap Murid', 'Nama Murid', 'Nama']);
    if (!nama) continue; // Skip rows without name

    const nisn = findValue(['NISN', 'Nomor Induk Siswa Nasional', 'Nomor Induk']);
    let jk = findValue(['Jenis Kelamin', 'Gender', 'JK', 'Kelamin']);
    // Normalize gender
    if (jk.toLowerCase().startsWith('l') || jk.toLowerCase() === 'm' || jk.toLowerCase() === 'pria') {
      jk = 'Laki-laki';
    } else if (jk.toLowerCase().startsWith('p') || jk.toLowerCase() === 'f' || jk.toLowerCase() === 'wanita') {
      jk = 'Perempuan';
    } else {
      jk = 'Laki-laki'; // fallback
    }

    const tglLahirRaw = findValue(['Tanggal Lahir', 'Tgl Lahir', 'Lahir']);
    const tgl_lahir = parseExcelDate(row[keys.find(k => k.toLowerCase().includes('lahir')) || ''] || tglLahirRaw);

    const sekolah = findValue(['Nama Sekolah Asal', 'Sekolah Asal', 'Sekolah', 'Asal Sekolah']) || 'SDN Jatiuwung 1';
    const kelas = findValue(['Kelas', 'Rombel', 'Kelas/Rombel']) || 'Kelas VII';
    
    const tglAsesmenRaw = findValue(['Tanggal Asesmen', 'Tgl Asesmen', 'Asesmen']);
    const tgl_asesmen = parseExcelDate(row[keys.find(k => k.toLowerCase().includes('asesmen')) || ''] || tglAsesmenRaw) || new Date().toISOString().split('T')[0];

    const kota = findValue(['Kota', 'Kabupaten', 'Kota / Kabupaten', 'Kota / Kabupaten (Kota Tangerang)']) || 'Kota Tangerang';
    const ortu = findValue(['Orang Tua', 'Wali', 'Nama Orang Tua', 'Ortu']);
    const guru = findValue(['Guru', 'Petugas', 'Nama Guru', 'Nama Guru / Petugas Asesmen']);
    const nip_guru = findValue(['NIP', 'NIP Guru', 'NIP Guru / Petugas Asesmen']);

    const stateObj = createEmptyAssessmentState();
    stateObj.identitas = {
      nama,
      nisn: nisn || '1234567890',
      jk,
      tgl_lahir,
      sekolah,
      kelas,
      tgl_asesmen,
      kota,
      guru,
      nip_guru,
      ortu
    };

    result.push(stateObj);
  }

  return result;
}
