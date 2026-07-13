/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StudentIdentity {
  nama: string;
  nisn: string;
  jk: string;
  tgl_lahir: string;
  sekolah: string;
  kelas: string;
  tgl_asesmen: string;
  kota: string;
  guru: string;
  nip_guru: string;
  ortu: string;
}

export interface ImtData {
  bb: number;
  tb: number;
  skor: string;
  kat: string;
  tl: string;
  r_murid: string;
  r_guru: string;
  r_ortu: string;
}

export interface HeartRateData {
  count: number;
  bpm: number;
  kat: string;
  int: string;
  tl: string;
}

export interface FlexibilityData {
  p1: number;
  p2: number;
  p3: number;
  best: number;
  kat: string;
  r_murid: string;
  r_guru: string;
  r_ortu: string;
}

export interface StudentAssessmentState {
  id: string; // Unique ID
  identitas: StudentIdentity;
  imt: ImtData;
  hr_seb: HeartRateData;
  hr_ses: HeartRateData;
  flex: FlexibilityData;
  savedAt?: string;
}

// Z-Score thresholds lookup table based on Kemenkes PMK No. 2 Tahun 2020 for age 5-18 (BMI-for-Age)
export const imtuLookup: Record<string, Record<number, number[]>> = {
  Laki: {
    5: [12.1, 13.0, 15.2, 16.8, 18.3],
    6: [12.1, 13.0, 15.2, 17.0, 18.7],
    7: [12.1, 13.0, 15.3, 17.2, 19.1],
    8: [12.2, 13.1, 15.5, 17.6, 19.8],
    9: [12.3, 13.2, 15.7, 18.1, 20.5],
    10: [12.4, 13.5, 16.0, 18.6, 21.4],
    11: [12.7, 13.9, 16.5, 19.2, 22.2],
    12: [13.2, 14.4, 17.0, 19.9, 23.2],
    13: [13.7, 14.9, 17.6, 20.8, 24.2],
    14: [14.2, 15.5, 18.2, 21.8, 25.0],
    15: [14.6, 16.0, 18.8, 22.7, 25.8],
    16: [15.0, 16.5, 19.4, 23.5, 26.6],
    17: [15.3, 16.9, 19.9, 24.3, 27.2],
    18: [15.5, 17.1, 20.2, 25.0, 27.8]
  },
  Perempuan: {
    5: [11.8, 12.7, 15.0, 16.7, 18.3],
    6: [11.7, 12.7, 15.0, 16.9, 18.8],
    7: [11.8, 12.7, 15.1, 17.2, 19.3],
    8: [11.9, 12.9, 15.4, 17.7, 20.1],
    9: [12.1, 13.1, 15.7, 18.3, 21.0],
    10: [12.3, 13.4, 16.1, 19.0, 22.0],
    11: [12.6, 13.8, 16.6, 19.9, 23.2],
    12: [13.0, 14.2, 17.2, 20.8, 24.4],
    13: [13.4, 14.7, 17.8, 21.8, 25.6],
    14: [13.8, 15.1, 18.3, 22.7, 26.6],
    15: [14.1, 15.5, 18.8, 23.5, 27.4],
    16: [14.3, 15.8, 19.1, 24.1, 28.0],
    17: [14.4, 16.0, 19.4, 24.5, 28.4],
    18: [14.5, 16.1, 19.6, 24.8, 28.8]
  }
};

export function calculateAgeInYears(tglLahir: string, tglAsesmen: string): number | null {
  if (!tglLahir || !tglAsesmen) return null;
  const birthDate = new Date(tglLahir);
  const assessDate = new Date(tglAsesmen);
  let age = assessDate.getFullYear() - birthDate.getFullYear();
  const m = assessDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && assessDate.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export function determineNutritionalCategory(bmi: number, jk: string, age: number | null): string {
  if (!jk || age === null || age === undefined || age < 5) {
    // Fallback standard adult classification
    if (bmi < 17.0) return 'Gizi Buruk';
    if (bmi < 18.5) return 'Gizi Kurang';
    if (bmi <= 25.0) return 'Gizi Baik';
    if (bmi <= 27.0) return 'Gizi Lebih';
    return 'Obesitas';
  }
  
  const lookupAge = Math.min(18, Math.max(5, Math.round(age)));
  const genderKey = jk === 'Laki-laki' ? 'Laki' : 'Perempuan';
  const genderLookup = imtuLookup[genderKey];
  if (!genderLookup) return 'Gizi Baik';
  const bounds = genderLookup[lookupAge];
  
  if (!bounds) return 'Gizi Baik';
  
  const [m3sd, m2sd, median, p1sd, p2sd] = bounds;
  
  if (bmi < m3sd) return 'Gizi Buruk';
  if (bmi < m2sd) return 'Gizi Kurang';
  if (bmi <= p1sd) return 'Gizi Baik';
  if (bmi <= p2sd) return 'Gizi Lebih';
  return 'Obesitas';
}

export interface ImtRecommendation {
  tl: string;
  murid: string;
  guru: string;
  ortu: string;
}

export function getImtRecommendations(kat: string): ImtRecommendation {
  const dbRec: Record<string, ImtRecommendation> = {
    'Gizi Buruk': {
      tl: 'Konsultasi segera dengan tim medis Puskesmas dan pos UKS sekolah.',
      murid: 'Mengikuti anjuran makan berkala bergizi seimbang tinggi protein.',
      guru: 'Pantau aktivitas gerak anak secara berkala, batasi kegiatan yang melelahkan fisik.',
      ortu: 'Memberikan variasi menu padat nutrisi sesuai panduan berkala puskesmas.'
    },
    'Gizi Kurang': {
      tl: 'Edukasi pola gizi seimbang bersama tim pembina kesehatan sekolah.',
      murid: 'Membiasakan sarapan bergizi kaya kalori seimbang sebelum berangkat sekolah.',
      guru: 'Mendukung pemenuhan asupan bekal sehat anak lewat kampanye sekolah sehat.',
      ortu: 'Menyediakan variasi kudapan berserat dan protein tinggi di rumah.'
    },
    'Gizi Baik': {
      tl: 'Pertahankan pola hidup bersih, aktif, sehat, dan bugar.',
      murid: 'Konsisten rutin berolahraga min. 30 menit sehari serta minum air putih cukup.',
      guru: 'Memberikan apresiasi motivasi berkelanjutan agar konsisten menjaga kebugaran.',
      ortu: 'Memfasilitasi stok buah segar dan mendukung kenyamanan anak aktif bergerak.'
    },
    'Gizi Lebih': {
      tl: 'Edukasi kontrol kalori masuk dan optimalkan manajemen pembakaran energi.',
      murid: 'Kurangi jajanan manis berlebih, ganti dengan porsi buah dan aktif bermain.',
      guru: 'Melibatkan siswa aktif dalam aktivitas olahraga rekreasi/senam ceria sekolah.',
      ortu: 'Membatasi screen-time gawai anak dan mengajak jalan kaki/bersepeda bersama.'
    },
    'Obesitas': {
      tl: 'Pendekatan komprehensif terpadu tanpa aksi bullying di lingkungan sekolah.',
      murid: 'Batasi konsumsi makanan cepat saji, perbanyak gerak jalan kaki harian.',
      guru: 'Sesuaikan tingkat intensitas olahraga siswa tanpa memberikan pelabelan fisik.',
      ortu: 'Konsultasi berkala ke dokter anak atau ahli gizi untuk diet terukur aman.'
    }
  };

  return dbRec[kat] || { tl: '-', murid: '-', guru: '-', ortu: '-' };
}

export interface HeartRateCategoryResult {
  kat: string;
  int: string;
  tl: string;
  colorClass: string;
}

export function getHeartRateCategory(bpm: number): HeartRateCategoryResult {
  if (bpm < 60) {
    return {
      kat: 'Bradikardia',
      int: 'Di bawah kisaran normal rata-rata usia tumbuh kembang.',
      tl: 'Konsultasi mendalam kepada guru penjas/petugas UKS untuk observasi harian.',
      colorClass: 'bg-rose-100 text-rose-800'
    };
  } else if (bpm >= 60 && bpm <= 100) {
    return {
      kat: 'Normal',
      int: 'Kondisi jantung sehat, adaptif, dan prima.',
      tl: 'Lanjutkan ragam variasi aktivitas fisik reguler harian sekolah tanpa ragu.',
      colorClass: 'bg-emerald-100 text-emerald-800'
    };
  } else if (bpm >= 101 && bpm <= 120) {
    return {
      kat: 'Takikardia Ringan',
      int: 'Respons denyut nadi meningkat agak tinggi, perlu pemantauan lanjut.',
      tl: 'Istirahat total dari gerakan berat dan amati perkembangan gejala selama 10 menit.',
      colorClass: 'bg-amber-100 text-amber-800'
    };
  } else {
    return {
      kat: 'Takikardia',
      int: 'Frekuensi denyut melebihi ambang batas aman toleransi aktivitas awal.',
      tl: 'Hentikan seketika segala aktivitas fisik, posisikan duduk rileks, beri minum air hangat.',
      colorClass: 'bg-red-100 text-red-800'
    };
  }
}

export interface FlexibilityCategoryResult {
  kat: string;
  colorClass: string;
  r_murid: string;
  r_guru: string;
  r_ortu: string;
}

export function getFlexibilityCategory(best: number, jk: string): FlexibilityCategoryResult {
  let kat = '';
  let colorClass = '';

  if (jk === 'Laki-laki') {
    if (best >= 27) { kat = 'Baik Sekali'; colorClass = 'bg-emerald-100 text-emerald-800'; }
    else if (best >= 22) { kat = 'Baik'; colorClass = 'bg-teal-100 text-teal-800'; }
    else if (best >= 11) { kat = 'Sedang'; colorClass = 'bg-blue-100 text-blue-800'; }
    else if (best >= 5) { kat = 'Kurang'; colorClass = 'bg-amber-100 text-amber-800'; }
    else { kat = 'Kurang Sekali'; colorClass = 'bg-rose-100 text-rose-800'; }
  } else { // Perempuan
    if (best >= 29) { kat = 'Baik Sekali'; colorClass = 'bg-emerald-100 text-emerald-800'; }
    else if (best >= 25) { kat = 'Baik'; colorClass = 'bg-teal-100 text-teal-800'; }
    else if (best >= 14) { kat = 'Sedang'; colorClass = 'bg-blue-100 text-blue-800'; }
    else if (best >= 9) { kat = 'Kurang'; colorClass = 'bg-amber-100 text-amber-800'; }
    else { kat = 'Kurang Sekali'; colorClass = 'bg-rose-100 text-rose-800'; }
  }

  let r_murid = '', r_guru = '', r_ortu = '';
  if (kat === 'Baik Sekali' || kat === 'Baik') {
    r_murid = 'Pertahankan kelenturan otot tubuh melalui aktivitas peregangan dinamis teratur harian.';
    r_guru = 'Dapat dilibatkan penuh untuk memimpin visualisasi percontohan gerakan pemanasan kelas.';
    r_ortu = 'Konsisten memfasilitasi minat kegemaran cabang olahraga aktif anak di rumah.';
  } else if (kat === 'Sedang') {
    r_murid = 'Biasakan melakukan peregangan statis ringan secara rileks sehabis bangun pagi hari.';
    r_guru = 'Berikan porsi pemanasan terstruktur yang optimal sebelum memulai jam olahraga.';
    r_ortu = 'Mengingatkan anak untuk rajin meregangkan badan apabila sudah duduk belajar terlalu lama.';
  } else { // Kurang / Kurang Sekali
    r_murid = 'Lakukan latihan peregangan sendi secara bertahap tanpa perlu memaksakan batas nyeri.';
    r_guru = 'Bantu monitoring bimbingan olahraga bertahap secara aman guna meminimalisir risiko kram.';
    r_ortu = 'Fasilitasi kegiatan bergerak santai di rumah, seperti senam kebugaran ceria bersama keluarga.';
  }

  return { kat, colorClass, r_murid, r_guru, r_ortu };
}

export function createEmptyAssessmentState(id = Math.random().toString(36).substring(2, 9)): StudentAssessmentState {
  return {
    id,
    identitas: {
      nama: '',
      nisn: '',
      jk: '',
      tgl_lahir: '',
      sekolah: '',
      kelas: '',
      tgl_asesmen: '',
      kota: 'Kota Tangerang', // Default request says (Kota Tangerang)
      guru: '',
      nip_guru: '',
      ortu: ''
    },
    imt: { bb: 0, tb: 0, skor: '0.0', kat: '', tl: '-', r_murid: '-', r_guru: '-', r_ortu: '-' },
    hr_seb: { count: 0, bpm: 0, kat: '-', int: '-', tl: '-' },
    hr_ses: { count: 0, bpm: 0, kat: '-', int: '-', tl: '-' },
    flex: { p1: 0, p2: 0, p3: 0, best: 0, kat: '-', r_murid: '-', r_guru: '-', r_ortu: '-' }
  };
}
