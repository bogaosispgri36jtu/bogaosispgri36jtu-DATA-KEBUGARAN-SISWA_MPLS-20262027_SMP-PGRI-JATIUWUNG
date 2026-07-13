/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  Info, 
  ArrowLeft, 
  ArrowRight, 
  Heart, 
  HelpCircle,
  HeartPulse
} from 'lucide-react';
import { 
  HeartRateData, 
  StudentAssessmentState,
  getHeartRateCategory 
} from '../types';

interface DenyutTabProps {
  key?: string;
  hr_seb: HeartRateData;
  hr_ses: HeartRateData;
  onUpdateHr: (type: 'seb' | 'ses', key: string, value: any) => void;
  onNavigate: (tab: string) => void;
  showToast: (message: string, type?: 'success' | 'warning' | 'error') => void;
  rekapList: StudentAssessmentState[];
  onLoadStudent: (student: StudentAssessmentState) => void;
  googleToken: string | null;
  spreadsheetId: string | null;
  onSaveDenyut: (studentId: string, hr_seb: HeartRateData, hr_ses: HeartRateData) => Promise<void>;
  activeStudentId: string;
}

export default function DenyutTab({
  hr_seb,
  hr_ses,
  onUpdateHr,
  onNavigate,
  showToast,
  rekapList,
  onLoadStudent,
  googleToken,
  spreadsheetId,
  onSaveDenyut,
  activeStudentId
}: DenyutTabProps) {

  const [selectedKelas, setSelectedKelas] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState(activeStudentId || '');
  const [isSyncing, setIsSyncing] = useState(false);

  // Sync dropdown when activeStudentId changes globally
  useEffect(() => {
    if (activeStudentId) {
      setSelectedStudentId(activeStudentId);
      const student = rekapList.find(s => s.id === activeStudentId);
      if (student && student.identitas.kelas) {
        setSelectedKelas(student.identitas.kelas);
      }
    }
  }, [activeStudentId, rekapList]);

  const uniqueClasses = Array.from(new Set(rekapList.map(s => s.identitas.kelas).filter(Boolean)));
  
  const filteredStudents = rekapList.filter(s => {
    if (selectedKelas && s.identitas.kelas !== selectedKelas) return false;
    return true;
  });

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudentId(studentId);
    if (!studentId) return;
    const student = rekapList.find(s => s.id === studentId);
    if (student) {
      onLoadStudent(student);
      showToast(`📝 Memuat data murid "${student.identitas.nama}" (${student.identitas.kelas})`, 'success');
    }
  };

  const handleCalculate = (type: 'seb' | 'ses') => {
    const hrState = type === 'seb' ? hr_seb : hr_ses;
    if (!hrState.count || hrState.count <= 0) {
      showToast('⚠️ Mohon isi nominal kuantitas ketukan nadi 15 detik dengan benar.', 'warning');
      return;
    }

    const bpm = hrState.count * 4;
    const catResult = getHeartRateCategory(bpm);

    onUpdateHr(type, 'bpm', bpm);
    onUpdateHr(type, 'kat', catResult.kat);
    onUpdateHr(type, 'int', catResult.int);
    onUpdateHr(type, 'tl', catResult.tl);

    showToast(`✅ Denyut nadi ${type === 'seb' ? 'sebelum' : 'sesudah'} aktivitas: ${bpm} BPM (${catResult.kat})`, 'success');
  };

  const handleSaveToSpreadsheet = async () => {
    if (!selectedStudentId) {
      showToast('⚠️ Silakan pilih nama siswa terlebih dahulu dari dropdown di atas!', 'warning');
      return;
    }
    if (hr_seb.bpm === 0 && hr_ses.bpm === 0) {
      showToast('⚠️ Lakukan kalkulasi denyut nadi sebelum atau sesudah aktivitas murni terlebih dahulu!', 'warning');
      return;
    }

    try {
      setIsSyncing(true);
      await onSaveDenyut(selectedStudentId, hr_seb, hr_ses);
      showToast('🚀 Denyut Jantung berhasil disinkronkan ke Google Sheets (sheet "Denyut_Jantung")!', 'success');
    } catch (err: any) {
      showToast(`❌ Gagal menyimpan data ke Sheets: ${err.message}`, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleNextStep = () => {
    if (hr_seb.bpm === 0 || hr_ses.bpm === 0) {
      showToast('⚠️ Data denyut nadi sebelum/sesudah aktivitas belum lengkap.', 'warning');
    }
    onNavigate('fleksibilitas');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Panduan Umum Kardio */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 flex gap-4">
        <div className="text-emerald-600 mt-0.5 flex-shrink-0">
          <Heart size={20} className="animate-pulse" />
        </div>
        <div className="text-sm text-emerald-950 space-y-1.5 leading-relaxed">
          <h4 className="font-bold text-emerald-950 text-base">PETUNJUK PENGUKURAN DENYUT JANTUNG</h4>
          <p>• Letakkan bantalan jari telunjuk dan jari tengah pada pergelangan tangan (arteri radialis) or leher samping bawah rahang (arteri karotis).</p>
          <p>• <strong>Penting:</strong> Jangan sekali-kali memakai ibu jari sendiri karena ibu jari memiliki denyut nadi internal yang kuat.</p>
          <p>• Tekan lembut hingga ketukan gelombang nadi terasa konstan.</p>
          <p>• Hitung jumlah denyutan dalam durasi tepat <strong>15 detik</strong> memakai stopwatch.</p>
          <p>• Masukkan hitungan bersih, sistem akan otomatis melakukan perkalian 4 kali lipat untuk diubah ke skala menit universal (Beats Per Minute / BPM).</p>
        </div>
      </div>

      {/* FILTER KELAS & NAMA SISWA */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5 uppercase tracking-wide">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          Seleksi Peserta Didik Aktif
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Filter Kelas */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">1. Filter Kelas / Rombel:</label>
            <select
              value={selectedKelas}
              onChange={(e) => {
                setSelectedKelas(e.target.value);
                setSelectedStudentId('');
              }}
              className="w-full text-sm font-semibold rounded-xl border border-slate-300 px-4 py-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 focus:outline-none transition"
            >
              <option value="">-- Semua Kelas / Rombel --</option>
              {uniqueClasses.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          {/* Dropdown Siswa */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">2. Nama Lengkap Murid:</label>
            <select
              value={selectedStudentId}
              onChange={(e) => handleStudentSelect(e.target.value)}
              className="w-full text-sm font-semibold rounded-xl border border-slate-300 px-4 py-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 focus:outline-none transition"
            >
              <option value="">-- Pilih Siswa --</option>
              {filteredStudents.map(s => (
                <option key={s.id} value={s.id}>{s.identitas.nama} ({s.identitas.nisn})</option>
              ))}
            </select>
          </div>
        </div>
        {activeStudentId ? (
          <div className="mt-3.5 bg-sky-50 border border-sky-100 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-bold text-sky-800">
            <span>Siswa Terpilih: {rekapList.find(s => s.id === activeStudentId)?.identitas.nama || 'Aktif'}</span>
            <span className="text-[10px] bg-sky-100 px-2.5 py-0.5 rounded-full text-sky-600 font-extrabold uppercase">Aktif</span>
          </div>
        ) : (
          <div className="mt-3.5 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5 text-xs font-bold text-amber-800">
            ⚠️ Belum ada murid terpilih. Isilah formulir murid di tab "Identitas Murid", atau pilih salah satu siswa dari database di atas.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* SEBELUM AKTIVITAS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                A. Sebelum Aktivitas Fisik
              </h3>
              <span className="text-xs text-slate-400 italic">Kondisi Istirahat (Resting HR)</span>
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                Hitungan Denyut (15 Detik) 
                <HelpCircle size={14} className="text-slate-400 cursor-pointer" title="Ketik kuantitas pulsasi murni selama 15 detik saat murid beristirahat tenang." />
              </label>
              <input
                type="number"
                value={hr_seb.count || ''}
                onChange={(e) => onUpdateHr('seb', 'count', parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition text-slate-800"
                placeholder="Contoh: 18"
                disabled={!selectedStudentId}
              />
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => handleCalculate('seb')}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 rounded-xl text-sm transition duration-150 shadow disabled:opacity-50"
              disabled={!selectedStudentId}
            >
              Kalkulasi BPM Awal
            </button>

            {hr_seb.bpm > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs"
              >
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Total Konversi Menit:</span>
                  <strong className="text-base text-slate-800">{hr_seb.bpm} BPM</strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Klasifikasi Nadi:</span>
                  <span className={`px-2 py-0.5 rounded font-bold ${
                    hr_seb.kat === 'Normal' ? 'bg-emerald-100 text-emerald-800' : 
                    hr_seb.kat === 'Takikardia Ringan' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {hr_seb.kat}
                  </span>
                </div>
                <p className="border-t border-slate-200 pt-2 text-slate-600">
                  <strong className="text-slate-700 block mb-0.5">Interpretasi:</strong>
                  {hr_seb.int}
                </p>
                <p className="text-slate-600">
                  <strong className="text-slate-700 block mb-0.5">Tindak Lanjut:</strong>
                  {hr_seb.tl}
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* SESUDAH AKTIVITAS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                B. Sesudah Aktivitas Fisik
              </h3>
              <span className="text-xs text-slate-400 italic">Pasca Latihan / Uji Gerak</span>
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                Hitungan Denyut (15 Detik) 
                <HelpCircle size={14} className="text-slate-400 cursor-pointer" title="Ukur tepat setelah anak selesai lari/peregangan." />
              </label>
              <input
                type="number"
                value={hr_ses.count || ''}
                onChange={(e) => onUpdateHr('ses', 'count', parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition text-slate-800"
                placeholder="Contoh: 28"
                disabled={!selectedStudentId}
              />
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => handleCalculate('ses')}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 rounded-xl text-sm transition duration-150 shadow disabled:opacity-50"
              disabled={!selectedStudentId}
            >
              Kalkulasi BPM Akhir
            </button>

            {hr_ses.bpm > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs"
              >
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Total Konversi Menit:</span>
                  <strong className="text-base text-slate-800">{hr_ses.bpm} BPM</strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Klasifikasi Nadi:</span>
                  <span className={`px-2 py-0.5 rounded font-bold ${
                    hr_ses.kat === 'Normal' ? 'bg-emerald-100 text-emerald-800' : 
                    hr_ses.kat === 'Takikardia Ringan' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {hr_ses.kat}
                  </span>
                </div>
                <p className="border-t border-slate-200 pt-2 text-slate-600">
                  <strong className="text-slate-700 block mb-0.5">Interpretasi:</strong>
                  {hr_ses.int}
                </p>
                <p className="text-slate-600">
                  <strong className="text-slate-700 block mb-0.5">Tindak Lanjut:</strong>
                  {hr_ses.tl}
                </p>
              </motion.div>
            )}
          </div>
        </div>

      </div>

      {/* SYNCHRONIZE BUTTON */}
      {(hr_seb.bpm > 0 || hr_ses.bpm > 0) && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 flex justify-end">
          <button
            onClick={handleSaveToSpreadsheet}
            disabled={isSyncing || !selectedStudentId}
            className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold px-6 py-3 rounded-xl text-sm transition duration-150 shadow flex items-center gap-2 disabled:opacity-50"
          >
            {isSyncing ? 'Menyinkronkan...' : '💾 Simpan & Sinkronkan Denyut Jantung'}
          </button>
        </div>
      )}

      {/* Step Navigation Wizard Buttons */}
      <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center no-print">
        <button
          onClick={() => onNavigate('imt')}
          className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2.5 rounded-xl text-sm transition border flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} /> Kembali ke IMT
        </button>
        <button
          onClick={handleNextStep}
          className="w-full sm:w-auto bg-sky-600 hover:bg-sky-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition shadow flex items-center justify-center gap-2"
        >
          Lanjut ke Tes Fleksibilitas <ArrowRight size={16} />
        </button>
      </div>
    </motion.div>
  );
}
