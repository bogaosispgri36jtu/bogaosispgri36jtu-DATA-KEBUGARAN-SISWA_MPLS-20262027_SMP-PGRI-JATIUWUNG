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
  Scale, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { 
  ImtData, 
  StudentIdentity, 
  StudentAssessmentState,
  calculateAgeInYears, 
  determineNutritionalCategory, 
  getImtRecommendations 
} from '../types';

interface ImtTabProps {
  key?: string;
  identitas: StudentIdentity;
  imt: ImtData;
  onUpdateImt: (imtKey: keyof ImtData, value: any) => void;
  onNavigate: (tab: string) => void;
  showToast: (message: string, type?: 'success' | 'warning' | 'error') => void;
  rekapList: StudentAssessmentState[];
  onLoadStudent: (student: StudentAssessmentState) => void;
  googleToken: string | null;
  spreadsheetId: string | null;
  onSaveImt: (studentId: string, updatedImt: ImtData) => Promise<void>;
  activeStudentId: string;
}

export default function ImtTab({
  identitas,
  imt,
  onUpdateImt,
  onNavigate,
  showToast,
  rekapList,
  onLoadStudent,
  googleToken,
  spreadsheetId,
  onSaveImt,
  activeStudentId
}: ImtTabProps) {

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
    if (!imt.bb || !imt.tb || imt.bb <= 0 || imt.tb <= 0) {
      showToast('⚠️ Masukkan data nilai Berat Badan dan Tinggi Badan yang valid di atas angka 0.', 'warning');
      return;
    }

    const tbM = imt.tb / 100;
    const computedSkor = (imt.bb / (tbM * tbM)).toFixed(1);
    
    // Automatically determine category based on age & gender
    const age = calculateAgeInYears(identitas.tgl_lahir, identitas.tgl_asesmen);
    const category = determineNutritionalCategory(parseFloat(computedSkor), identitas.jk, age);

    onUpdateImt('skor', computedSkor);
    onUpdateImt('kat', category);

    // Update recommendations
    const recs = getImtRecommendations(category);
    onUpdateImt('tl', recs.tl);
    onUpdateImt('r_murid', recs.murid);
    onUpdateImt('r_guru', recs.guru);
    onUpdateImt('r_ortu', recs.ortu);

    showToast(`✅ Berhasil menghitung nilai IMT: ${computedSkor} (${category})`, 'success');
  };

  const handleCategoryChange = (newCat: string) => {
    onUpdateImt('kat', newCat);
    const recs = getImtRecommendations(newCat);
    onUpdateImt('tl', recs.tl);
    onUpdateImt('r_murid', recs.murid);
    onUpdateImt('r_guru', recs.guru);
    onUpdateImt('r_ortu', recs.ortu);
  };

  const handleSaveToSpreadsheet = async () => {
    if (!selectedStudentId) {
      showToast('⚠️ Silakan pilih nama siswa terlebih dahulu dari dropdown di atas!', 'warning');
      return;
    }
    if (!imt.kat) {
      showToast('⚠️ Hitung nilai IMT siswa atau pilih kategori status gizi terlebih dahulu sebelum menyimpan!', 'warning');
      return;
    }

    try {
      setIsSyncing(true);
      await onSaveImt(selectedStudentId, imt);
      showToast('🚀 Data IMT berhasil disinkronkan ke Google Sheets (sheet "Identifikasi_IMT")!', 'success');
    } catch (err: any) {
      showToast(`❌ Gagal menyimpan data ke Sheets: ${err.message}`, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleNextStep = () => {
    if (!imt.kat) {
      showToast('⚠️ Status gizi belum diisi atau dihitung. Menuju ke menu Denyut Jantung.', 'warning');
    }
    onNavigate('denyut');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Petunjuk Box IMT */}
      <div className="bg-sky-50 border border-sky-100 rounded-2xl p-5 flex gap-4">
        <div className="text-sky-600 mt-0.5 flex-shrink-0">
          <Info size={20} />
        </div>
        <div className="text-sm text-sky-900 space-y-1.5 leading-relaxed">
          <h4 className="font-bold text-sky-950 text-base">PETUNJUK PENGUKURAN IMT</h4>
          <p>• Lepaskan alas kaki, jaket, topi, serta bawaan/atribut berat dari tubuh murid.</p>
          <p>• Posisikan murid berdiri tegak di atas timbangan berkala, catat berat badan dalam satuan <strong>kilogram (kg)</strong>.</p>
          <p>• Posisikan tegak lurus di bawah stadiometer/pengukur tinggi badan, catat nilai dalam <strong>sentimeter (cm)</strong>.</p>
          <div className="mt-2 bg-white/75 inline-block px-3 py-1 rounded-lg text-xs font-mono border border-sky-200 text-sky-800">
            <strong>Rumus Kuadrat:</strong> IMT = Berat Badan (kg) ÷ [ Tinggi Badan (m) × Tinggi Badan (m) ]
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
        {identitas.nama ? (
          <div className="mt-3.5 bg-sky-50 border border-sky-100 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-bold text-sky-800">
            <span>Siswa Terpilih: {identitas.nama} ({identitas.kelas})</span>
            <span className="text-[10px] bg-sky-100 px-2.5 py-0.5 rounded-full text-sky-600 font-extrabold uppercase">Aktif</span>
          </div>
        ) : (
          <div className="mt-3.5 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5 text-xs font-bold text-amber-800">
            ⚠️ Belum ada murid terpilih. Isilah formulir murid di tab "Identitas Murid", atau pilih salah satu siswa dari database di atas.
          </div>
        )}
      </div>

      {/* Input and Result Split View */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left: Input Form Card */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b pb-2">
            <Scale className="text-emerald-500" size={18} />
            <h3 className="font-bold text-slate-800 text-base">Input Ukuran Fisik</h3>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              Berat Badan (kg) 
              <HelpCircle size={14} className="text-slate-400 cursor-pointer" title="Gunakan angka desimal menggunakan titik (.). Contoh: 34.5" />
            </label>
            <input
              type="number"
              step="0.1"
              value={imt.bb || ''}
              onChange={(e) => onUpdateImt('bb', parseFloat(e.target.value) || 0)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition text-slate-800"
              placeholder="Contoh: 38.4"
              disabled={!selectedStudentId}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              Tinggi Badan (cm) 
              <HelpCircle size={14} className="text-slate-400 cursor-pointer" title="Tinggi badan berdiri tegak tanpa alas kaki." />
            </label>
            <input
              type="number"
              step="0.1"
              value={imt.tb || ''}
              onChange={(e) => onUpdateImt('tb', parseFloat(e.target.value) || 0)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition text-slate-800"
              placeholder="Contoh: 145"
              disabled={!selectedStudentId}
            />
          </div>

          <div className="pt-2 grid grid-cols-1 gap-2">
            <button
              onClick={handleCalculate}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition duration-150 shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              disabled={!selectedStudentId}
            >
              Hitung Nilai IMT
            </button>
            {imt.kat && (
              <button
                onClick={handleSaveToSpreadsheet}
                disabled={isSyncing || !selectedStudentId}
                className="w-full bg-sky-600 hover:bg-sky-700 text-white font-extrabold py-3 rounded-xl text-sm transition duration-150 shadow-md flex items-center justify-center gap-2 border border-sky-500 disabled:opacity-50"
              >
                {isSyncing ? 'Menyinkronkan...' : '💾 Simpan & Sinkronkan Data IMT'}
              </button>
            )}
          </div>
        </div>

        {/* Right: Output Perhitungan */}
        <div className="bg-slate-50 rounded-2xl p-5 flex flex-col justify-between border border-slate-200">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Kalkulasi Skor Akhir IMT</h4>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-extrabold text-slate-800">{imt.skor || '0.0'}</span>
              <span className="text-xs text-slate-400 font-mono">kg/m²</span>
            </div>
            
            <div className="text-xs text-emerald-700 bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 mt-3.5 leading-relaxed flex items-start gap-2">
              <CheckCircle size={16} className="text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <strong>Sistem Otomatisasi Cerdas:</strong> Sistem mendeteksi otomatis kategori gizi berdasarkan kurva pertumbuhan umur & jenis kelamin anak (Kemenkes RI/WHO). Guru juga dapat mengubahnya secara manual jika diperlukan rujukan khusus.
              </div>
            </div>
          </div>

          <div className="mt-5">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              Kategori Status Gizi Terpilih:
            </label>
            <select
              value={imt.kat}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-xl border-2 border-sky-500 px-3 py-2.5 text-sm font-bold bg-white text-slate-800 transition focus:outline-none"
              disabled={!selectedStudentId}
            >
              <option value="">-- Pilih Kategori Status Gizi --</option>
              <option value="Gizi Buruk">Gizi Buruk</option>
              <option value="Gizi Kurang">Gizi Kurang</option>
              <option value="Gizi Baik">Gizi Baik</option>
              <option value="Gizi Lebih">Gizi Lebih</option>
              <option value="Obesitas">Obesitas</option>
            </select>
          </div>
        </div>
      </div>

      {/* Panel Rekomendasi Dinamis */}
      {imt.kat && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
        >
          <h4 className="font-bold text-slate-800 border-b pb-2">Tindak Lanjut & Rekomendasi Terintegrasi</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Tindak Lanjut Utama</span>
              <p className="text-sm font-semibold text-slate-800">{imt.tl}</p>
            </div>
            <div className="p-4 bg-sky-50/50 rounded-xl border border-sky-100">
              <span className="text-xs font-bold uppercase text-sky-600 block mb-1">Rekomendasi Untuk Murid</span>
              <p className="text-sm font-semibold text-slate-800">{imt.r_murid}</p>
            </div>
            <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
              <span className="text-xs font-bold uppercase text-emerald-600 block mb-1">Rekomendasi Peran Guru</span>
              <p className="text-sm font-semibold text-slate-800">{imt.r_guru}</p>
            </div>
            <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-100">
              <span className="text-xs font-bold uppercase text-purple-600 block mb-1">Rekomendasi Orang Tua</span>
              <p className="text-sm font-semibold text-slate-800">{imt.r_ortu}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Step Navigation Wizard Buttons */}
      <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center no-print">
        <button
          onClick={() => onNavigate('identitas')}
          className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2.5 rounded-xl text-sm transition border flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} /> Kembali ke Identitas
        </button>
        <button
          onClick={handleNextStep}
          className="w-full sm:w-auto bg-sky-600 hover:bg-sky-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition shadow flex items-center justify-center gap-2"
        >
          Lanjut ke Denyut Jantung <ArrowRight size={16} />
        </button>
      </div>
    </motion.div>
  );
}
