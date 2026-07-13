/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  Ruler, 
  Smile, 
  Award, 
  HelpCircle as HelpIcon,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { 
  FlexibilityData, 
  StudentIdentity, 
  StudentAssessmentState,
  getFlexibilityCategory 
} from '../types';

interface FleksibilitasTabProps {
  key?: string;
  identitas: StudentIdentity;
  flex: FlexibilityData;
  onUpdateFlex: (key: keyof FlexibilityData, value: any) => void;
  onNavigate: (tab: string) => void;
  showToast: (message: string, type?: 'success' | 'warning' | 'error') => void;
  rekapList: StudentAssessmentState[];
  onLoadStudent: (student: StudentAssessmentState) => void;
  googleToken: string | null;
  spreadsheetId: string | null;
  onSaveFlex: (studentId: string, updatedFlex: FlexibilityData) => Promise<void>;
  activeStudentId: string;
}

export default function FleksibilitasTab({
  identitas,
  flex,
  onUpdateFlex,
  onNavigate,
  showToast,
  rekapList,
  onLoadStudent,
  googleToken,
  spreadsheetId,
  onSaveFlex,
  activeStudentId
}: FleksibilitasTabProps) {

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

  const handleCalculate = () => {
    if (isNaN(flex.p1) || isNaN(flex.p2) || isNaN(flex.p3)) {
      showToast('⚠️ Mohon isi seluruh nominal percobaan jangkauan dengan benar.', 'warning');
      return;
    }

    if (!identitas.jk) {
      showToast('⚠️ Isilah Jenis Kelamin murid terlebih dahulu pada Tab "Identitas Murid" agar penentuan batas klasifikasi tidak keliru!', 'warning');
      onNavigate('identitas');
      return;
    }

    const bestVal = Math.max(flex.p1, flex.p2, flex.p3);
    const categoryResult = getFlexibilityCategory(bestVal, identitas.jk);

    onUpdateFlex('best', bestVal);
    onUpdateFlex('kat', categoryResult.kat);
    onUpdateFlex('r_murid', categoryResult.r_murid);
    onUpdateFlex('r_guru', categoryResult.r_guru);
    onUpdateFlex('r_ortu', categoryResult.r_ortu);

    showToast(`✅ Hasil jangkauan kelenturan terbaik: ${bestVal} cm (${categoryResult.kat})`, 'success');
  };

  const handleSaveToSpreadsheet = async () => {
    if (!selectedStudentId) {
      showToast('⚠️ Silakan pilih nama siswa terlebih dahulu dari dropdown di atas!', 'warning');
      return;
    }
    if (flex.best === 0 && flex.kat === '-') {
      showToast('⚠️ Hitung hasil akhir fleksibilitas terlebih dahulu sebelum menyimpan!', 'warning');
      return;
    }

    try {
      setIsSyncing(true);
      await onSaveFlex(selectedStudentId, flex);
      showToast('🚀 Fleksibilitas berhasil disinkronkan ke Google Sheets (sheet "Tes_Fleksibilitas")!', 'success');
    } catch (err: any) {
      showToast(`❌ Gagal menyimpan data ke Sheets: ${err.message}`, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleNextStep = () => {
    if (flex.best === 0) {
      showToast('⚠️ Data fleksibilitas belum dihitung atau bernilai 0.', 'warning');
    }
    onNavigate('hasil');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Petunjuk Operasional Peregangan */}
      <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 shadow-lg">
        <h4 className="font-bold text-emerald-400 text-base mb-3.5 flex items-center gap-1.5">
          <Ruler size={18} />
          PETUNJUK TEKNIS TES FLEKSIBILITAS (SIT AND REACH MODIFIKASI)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-300 leading-relaxed">
            <li>Murid duduk selonjor lurus di atas lantai/matras rata.</li>
            <li>Kedua kaki terbuka lurus ke depan membentuk visualisasi <strong>huruf V</strong>.</li>
            <li>Kedua tumit diletakkan tepat menempel batas garis kayu/lantai acuan awal.</li>
            <li>Kedua lutut wajib dipastikan lurus mengunci dan tidak diperkenankan menekuk ke atas.</li>
            <li>Kedua telapak tangan ditumpuk sejajar lurus ke depan.</li>
            <li>Dorong badan dan lengan perlahan meniti mistar pengukuran ke depan.</li>
            <li><strong>Tahan position jangkauan terjauh selama minimal 3 detik penuh.</strong></li>
            <li>Dilarang menghentakkan tubuh secara kasar guna menghindari cedera otot punggung.</li>
            <li>Segera hentikan bila anak mengeluh rasa nyeri tajam berlebih.</li>
            <li>Ulangi prosedur sebanyak <strong>3 kali percobaan mandiri</strong>.</li>
          </ol>
          
          {/* Ilustrasi Box Mini */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700 text-center space-y-3">
            <span className="text-[10px] font-bold bg-sky-600 text-white px-2.5 py-0.5 rounded-full">
              Skema Ilustrasi Sederhana
            </span>
            <div className="flex justify-center items-center gap-4 py-3 text-slate-400">
              <div className="flex flex-col items-center">
                <Smile className="text-emerald-400 w-10 h-10" />
                <span className="text-[10px] mt-1 text-slate-400">Duduk Tegak</span>
              </div>
              <div className="text-xl font-bold text-sky-500 animate-pulse">➔</div>
              <div className="flex flex-col items-center">
                <Award className="text-amber-400 w-10 h-10" />
                <span className="text-[10px] mt-1 text-slate-400">Jangkau Depan (V)</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 italic leading-normal">
              "Nilai yang diambil sistem otomatis adalah angka jangkauan terbaik/maksimum dari ketiga uji coba."
            </p>
          </div>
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

      {/* Input Form Jangkauan */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 border-b pb-2 mb-4 flex items-center gap-1.5">
          <Ruler className="text-purple-600" size={18} />
          Input Hasil Capaian Jangkauan (cm)
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              Percobaan 1 (cm)
              <HelpIcon size={14} className="text-slate-400 cursor-pointer" title="Hasil jangkauan pertama dalam satuan centimeter." />
            </label>
            <input
              type="number"
              value={flex.p1 || ''}
              onChange={(e) => onUpdateFlex('p1', parseFloat(e.target.value) || 0)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition text-slate-800"
              placeholder="Misal: 15"
              disabled={!selectedStudentId}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              Percobaan 2 (cm)
              <HelpIcon size={14} className="text-slate-400 cursor-pointer" title="Hasil jangkauan kedua dalam satuan centimeter." />
            </label>
            <input
              type="number"
              value={flex.p2 || ''}
              onChange={(e) => onUpdateFlex('p2', parseFloat(e.target.value) || 0)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition text-slate-800"
              placeholder="Misal: 18"
              disabled={!selectedStudentId}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              Percobaan 3 (cm)
              <HelpIcon size={14} className="text-slate-400 cursor-pointer" title="Hasil jangkauan ketiga dalam satuan centimeter." />
            </label>
            <input
              type="number"
              value={flex.p3 || ''}
              onChange={(e) => onUpdateFlex('p3', parseFloat(e.target.value) || 0)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition text-slate-800"
              placeholder="Misal: 16"
              disabled={!selectedStudentId}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-slate-400 block text-xs font-bold uppercase tracking-wider">Skor Terbaik Terdeteksi:</span>
            <div className="flex items-center gap-2 mt-1">
              <strong className="text-2xl font-extrabold text-slate-800">{flex.best} <span className="text-xs font-normal text-slate-500">cm</span></strong>
              {flex.kat !== '-' && (
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                  flex.kat.includes('Baik') ? 'bg-emerald-100 text-emerald-800' : 
                  flex.kat === 'Sedang' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {flex.kat}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button
              onClick={handleCalculate}
              disabled={!selectedStudentId}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition duration-150 shadow disabled:opacity-50"
            >
              Hitung Hasil Akhir
            </button>
            {flex.kat !== '-' && (
              <button
                onClick={handleSaveToSpreadsheet}
                disabled={isSyncing || !selectedStudentId}
                className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold px-6 py-2.5 rounded-xl text-sm transition duration-150 shadow flex items-center gap-2 justify-center disabled:opacity-50"
              >
                {isSyncing ? 'Menyinkronkan...' : '💾 Simpan & Sinkronkan Fleksibilitas'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Panel Rekomendasi Fleksibilitas */}
      {flex.kat !== '-' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
        >
          <h4 className="font-bold text-slate-800 border-b pb-2">Saran & Pendampingan Fleksibilitas</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200 text-xs leading-relaxed">
              <span className="text-xs font-bold text-blue-700 uppercase block mb-1">Rekomendasi Murid</span>
              <p className="text-slate-700 font-medium">{flex.r_murid}</p>
            </div>
            <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs leading-relaxed">
              <span className="text-xs font-bold text-emerald-700 uppercase block mb-1">Rekomendasi Guru</span>
              <p className="text-slate-700 font-medium">{flex.r_guru}</p>
            </div>
            <div className="p-4 bg-purple-50/60 rounded-xl border border-purple-200 text-xs leading-relaxed">
              <span className="text-xs font-bold text-purple-700 uppercase block mb-1">Rekomendasi Orang Tua</span>
              <p className="text-slate-700 font-medium">{flex.r_ortu}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Step Navigation Wizard Buttons */}
      <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center no-print">
        <button
          onClick={() => onNavigate('denyut')}
          className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2.5 rounded-xl text-sm transition border flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} /> Kembali ke Denyut Nadi
        </button>
        <button
          onClick={handleNextStep}
          className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition shadow flex items-center justify-center gap-2"
        >
          Lanjut ke Hasil Asesmen <ArrowRight size={16} />
        </button>
      </div>
    </motion.div>
  );
}
