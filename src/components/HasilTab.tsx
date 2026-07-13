/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Printer, 
  ClipboardCheck, 
  RotateCcw,
  Scale,
  Heart,
  Ruler,
  AlertTriangle,
  Activity,
  HeartPulse
} from 'lucide-react';
import { StudentAssessmentState } from '../types';

interface HasilTabProps {
  key?: string;
  state: StudentAssessmentState;
  onSaveToRekap: () => void;
  onReset: () => void;
}

export default function HasilTab({
  state,
  onSaveToRekap,
  onReset
}: HasilTabProps) {
  
  const handlePrint = () => {
    window.print();
  };

  const isFormComplete = !!(
    state.identitas.nama && 
    state.imt.kat && 
    state.hr_seb.bpm > 0 && 
    state.hr_ses.bpm > 0 && 
    state.flex.best > 0
  );

  const getNarrativeSummary = () => {
    if (isFormComplete) {
      return `Hasil Asesmen Kebugaran menunjukkan bahwa murid bernama ${state.identitas.nama} memiliki kategori status gizi ${state.imt.kat}, hasil denyut jantung sebelum aktivitas berada pada kategori ${state.hr_seb.kat}, hasil denyut jantung sesudah aktivitas berada pada kategori ${state.hr_ses.kat}, serta tingkat fleksibilitas berada pada kategori ${state.flex.kat}.\n\nHasil asesmen ini dapat digunakan sebagai dasar pembinaan aktivitas fisik, edukasi kesehatan, dan komunikasi antara sekolah dengan orang tua guna mendukung tumbuh kembang murid secara holistik.`;
    }
    return 'Catatan: Silakan isikan semua komponen data instrumen pengukuran (IMT, Denyut Jantung Awal/Akhir, Serta Tes Kelenturan) agar teks narasi kesimpulan otomatis berdasar pedoman teknis terbit menyeluruh.';
  };

  const getSignatureDate = () => {
    if (state.identitas.tgl_asesmen) {
      const d = new Date(state.identitas.tgl_asesmen);
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    return '............................';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Action Buttons Panel (No-print) */}
      <div className="no-print flex flex-wrap gap-3 justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
          <InfoIcon size={14} className="text-sky-600" />
          Data dapat diedit ulang kapan saja pada form tab sebelum dicetak.
        </span>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={handlePrint}
            className="flex-1 sm:flex-initial bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow"
          >
            <Printer size={16} /> CETAK PDF / PRINTER
          </button>
          <button
            onClick={onSaveToRekap}
            className="flex-1 sm:flex-initial bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow"
          >
            <ClipboardCheck size={16} /> SIMPAN KE REKAP
          </button>
          <button
            onClick={onReset}
            className="flex-1 sm:flex-initial bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 border border-slate-200"
          >
            <RotateCcw size={16} /> Asesmen Baru
          </button>
        </div>
      </div>

      {/* OFFICIAL DOCUMENT FORMAT AREA */}
      <div 
        id="printArea"
        className="bg-white p-6 md:p-8 rounded-2xl border border-slate-300 shadow-md space-y-6 text-slate-900"
      >
        {/* Header Surat Laporan */}
        <div className="text-center border-b-2 border-double border-slate-400 pb-4 relative">
          <h2 className="text-xl font-extrabold tracking-tight uppercase text-slate-900">
            LAPORAN HASIL ASESMEN KEBUGARAN AWAL
          </h2>
          <p className="text-md font-bold text-sky-600 mt-0.5">Asesmen Kebugaran MPLS Ramah</p>
          <p className="text-md font-bold text-sky-700">SMP PGRI JATIUWUNG</p>
          <p className="text-xs text-slate-400 mt-1 italic">
            Tahun Pelajaran 2026-2027 • Merujuk Panduan Teknis Lingkungan Sekolah Ramah Anak & Sehat Kemendikdasmen RI
          </p>
        </div>

        {/* Grid Identitas Cetak */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3.5 text-sm">
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Nama Murid:</span>
            <strong className="text-slate-800 font-bold">{state.identitas.nama || '-'}</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">NISN:</span>
            <strong className="text-slate-800 font-bold">{state.identitas.nisn || '-'}</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Jenis Kelamin:</span>
            <strong className="text-slate-800 font-bold">{state.identitas.jk || '-'}</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Tanggal Lahir:</span>
            <strong className="text-slate-800 font-bold">{state.identitas.tgl_lahir || '-'}</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Sekolah Asal:</span>
            <strong className="text-slate-800 font-bold">{state.identitas.sekolah || '-'}</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Kelas/Rombel:</span>
            <strong className="text-slate-800 font-bold">{state.identitas.kelas || '-'}</strong>
          </div>
          <div className="col-span-2 md:col-span-1">
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Tanggal Asesmen:</span>
            <strong className="text-slate-800 font-bold">{state.identitas.tgl_asesmen || '-'}</strong>
          </div>
        </div>

        {/* Tiga Blok Utama Hasil Pengukuran */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card IMT */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-2 bg-white card">
            <span className="text-xs font-bold text-sky-600 uppercase tracking-wider block border-b pb-1 flex items-center gap-1">
              <Scale size={14} /> Status Massa Tubuh
            </span>
            <div className="text-xs space-y-1.5 text-slate-600 mt-2">
              <p>Berat Badan: <strong className="text-slate-800">{state.imt.bb ? `${state.imt.bb} kg` : '-'}</strong></p>
              <p>Tinggi Badan: <strong className="text-slate-800">{state.imt.tb ? `${state.imt.tb} cm` : '-'}</strong></p>
              <p>Skor IMT: <strong className="text-sky-600 text-sm font-bold">{state.imt.skor || '-'}</strong></p>
              <div className="pt-2">
                <span className="text-[9px] block font-semibold text-slate-400 uppercase">Kategori Status Gizi:</span>
                <span className={`badge font-bold inline-block px-2 py-0.5 rounded text-xs mt-1 ${
                  state.imt.kat === 'Gizi Baik' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                  state.imt.kat ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-500'
                }`}>
                  {state.imt.kat || '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Card Denyut Jantung */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-2 bg-white card">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block border-b pb-1 flex items-center gap-1">
              <HeartPulse size={14} /> Denyut Jantung
            </span>
            <div className="text-xs space-y-2 text-slate-600 mt-2">
              <div>
                <span className="text-[9px] block font-bold text-slate-400 uppercase">Sebelum Aktivitas:</span>
                <p>BPM: <strong className="text-slate-800">{state.hr_seb.bpm ? `${state.hr_seb.bpm} BPM` : '-'}</strong></p>
                <p>Kategori: <span className="font-semibold text-slate-700">{state.hr_seb.kat || '-'}</span></p>
              </div>
              <div className="border-t border-slate-100 pt-1.5">
                <span className="text-[9px] block font-bold text-slate-400 uppercase">Sesudah Aktivitas:</span>
                <p>BPM: <strong className="text-slate-800">{state.hr_ses.bpm ? `${state.hr_ses.bpm} BPM` : '-'}</strong></p>
                <p>Kategori: <span className="font-semibold text-slate-700">{state.hr_ses.kat || '-'}</span></p>
              </div>
            </div>
          </div>

          {/* Card Fleksibilitas */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-2 bg-white card">
            <span className="text-xs font-bold text-purple-600 uppercase tracking-wider block border-b pb-1 flex items-center gap-1">
              <Ruler size={14} /> Kelenturan Tubuh
            </span>
            <div className="text-xs space-y-1 text-slate-600 mt-2">
              <p>Percobaan 1: <span className="text-slate-800 font-semibold">{state.flex.p1 ? `${state.flex.p1} cm` : '-'}</span></p>
              <p>Percobaan 2: <span className="text-slate-800 font-semibold">{state.flex.p2 ? `${state.flex.p2} cm` : '-'}</span></p>
              <p>Percobaan 3: <span className="text-slate-800 font-semibold">{state.flex.p3 ? `${state.flex.p3} cm` : '-'}</span></p>
              <div className="border-t border-slate-100 pt-2 mt-1.5">
                <p>Skor Terbaik: <strong className="text-slate-800 text-sm font-bold">{state.flex.best ? `${state.flex.best} cm` : '-'}</strong></p>
                <span className={`badge font-bold inline-block px-2 py-0.5 rounded text-[11px] mt-1 ${
                  state.flex.kat.includes('Baik') ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                  state.flex.kat === 'Sedang' ? 'bg-blue-100 text-blue-800 border border-blue-200' : 
                  state.flex.kat !== '-' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-500'
                }`}>
                  {state.flex.kat || '-'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Narasi Kesimpulan Otomatis */}
        <div className="p-4 bg-sky-50/50 border border-sky-100 rounded-xl">
          <h4 className="text-xs font-bold text-sky-700 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Activity size={14} />
            Narasi Kesimpulan Otomatis
          </h4>
          <p className="text-sm text-slate-800 leading-relaxed font-semibold whitespace-pre-line">
            {getNarrativeSummary()}
          </p>
        </div>

        {/* Blok Laporan Rekomendasi Detail */}
        <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-white page-break-inside-avoid">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b pb-1">
            Konsolidasi Matriks Rekomendasi Terpadu
          </h4>
          <div className="text-xs space-y-2.5 leading-relaxed">
            <p><strong>Tindak Lanjut Gizi:</strong> <span className="text-slate-600 font-medium">{state.imt.tl || '-'}</span></p>
            <p><strong>Intervensi Murid:</strong> <span className="text-slate-600 font-medium">{state.imt.r_murid !== '-' ? `1. [IMT]: ${state.imt.r_murid} 2. [Fleksibilitas]: ${state.flex.r_murid}` : '-'}</span></p>
            <p><strong>Panduan Strategis Guru:</strong> <span className="text-slate-600 font-medium">{state.imt.r_guru !== '-' ? `1. [IMT]: ${state.imt.r_guru} 2. [Fleksibilitas]: ${state.flex.r_guru}` : '-'}</span></p>
            <p><strong>Kolaborasi Pola Asuh:</strong> <span className="text-slate-600 font-medium">{state.imt.r_ortu !== '-' ? `1. [IMT]: ${state.imt.r_ortu} 2. [Fleksibilitas]: ${state.flex.r_ortu}` : '-'}</span></p>
          </div>
        </div>

        {/* Disclaimer Block */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-[11px] text-amber-900 leading-normal space-y-1">
          <strong className="block text-xs uppercase mb-1 flex items-center gap-1">
            <AlertTriangle size={14} />
            Batasan Instrumen & Ketentuan Rahasia (Disclaimer):
          </strong>
          <p>1. Dokumen ini adalah penapisan awal profil kesiapan kebugaran jasmani siswa dalam mengikuti skema belajar mengajar luar ruangan selama MPLS, bukan dokumen vonis/diagnosa medis.</p>
          <p>2. Hasil dilarang keras dijadikan dasar perundungan, pemberian label negatif, ataupun pengucilan sosial antar-murid.</p>
          <p>3. Atribut data murid ini bersifat rahasia dan dikelola penuh secara bijak oleh pihak SMP PGRI Jatiuwung.</p>
        </div>

        {/* Ruang Tanda Tangan */}
        <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs page-break-inside-avoid">
          <div className="space-y-12">
            <p className="text-slate-600 leading-normal">
              Mengetahui/Menyetujui,<br />
              <strong className="text-slate-800 font-bold uppercase tracking-wider block mt-1">Orang Tua / Wali Murid</strong>
            </p>
            <p className="text-slate-700 font-bold border-t border-slate-300 pt-1.5 w-48 mx-auto">
              {state.identitas.ortu || 'Nama Terang & Ttd'}
            </p>
          </div>
          <div className="space-y-12">
            <p className="text-slate-600 leading-normal">
              {state.identitas.kota || 'Kota Tangerang'}, {getSignatureDate()}<br />
              <strong className="text-slate-800 font-bold uppercase tracking-wider block mt-1">Guru / Petugas Asesmen Kebugaran</strong>
            </p>
            <div className="text-slate-700 font-bold w-52 mx-auto">
              <p className="border-t border-slate-300 pt-1.5">{state.identitas.guru || '....................................................'}</p>
              {state.identitas.nip_guru && <p className="text-[10px] text-slate-500 font-normal mt-0.5">NIP. {state.identitas.nip_guru}</p>}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}

// Simple internal icon helper
function InfoIcon({ size, className }: { size: number; className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}
