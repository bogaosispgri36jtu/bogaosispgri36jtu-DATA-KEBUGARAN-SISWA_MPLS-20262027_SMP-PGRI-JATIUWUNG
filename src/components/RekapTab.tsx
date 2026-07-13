/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Printer, 
  Trash2, 
  FolderEdit, 
  FileSearch,
  Search,
  Info,
  Calendar,
  Contact,
  ShieldCheck,
  Award,
  Cloud,
  FileSpreadsheet,
  RefreshCw,
  LogOut,
  Plus,
  Link2,
  CheckCircle2,
  UserCheck,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { StudentAssessmentState } from '../types';

interface RekapTabProps {
  key?: string;
  rekapList: StudentAssessmentState[];
  onLoadStudent: (student: StudentAssessmentState) => void;
  onDeleteStudent: (id: string) => void;
  onNavigate: (tab: string) => void;
  
  // Google Sheets integration props
  user?: any;
  spreadsheetId?: string;
  autoSync?: boolean;
  gasUrl?: string;
  onGoogleLogin?: () => void;
  onGoogleLogout?: () => void;
  onSaveSpreadsheetSettings?: (id: string, auto: boolean, url: string) => void;
  onCreateNewSheet?: (title: string) => void;
  onSyncAllToSheets?: () => void;
  onPullAllFromSheets?: () => void;
  onShowToast?: (message: string, type: 'success' | 'warning' | 'error') => void;
}

export default function RekapTab({
  rekapList,
  onLoadStudent,
  onDeleteStudent,
  onNavigate,
  user,
  spreadsheetId,
  autoSync = true,
  gasUrl = '',
  onGoogleLogin,
  onGoogleLogout,
  onSaveSpreadsheetSettings,
  onCreateNewSheet,
  onSyncAllToSheets,
  onPullAllFromSheets,
  onShowToast
}: RekapTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSheetsPanelExpanded, setIsSheetsPanelExpanded] = useState(true);
  const [inputSheetId, setInputSheetId] = useState(spreadsheetId || '');
  const [inputGasUrl, setInputGasUrl] = useState(gasUrl || '');
  const [sheetTitle, setSheetTitle] = useState('Database Kebugaran Siswa - SMP PGRI');

  const handlePrint = () => {
    window.print();
  };

  const filteredList = rekapList.filter(rec => 
    rec.identitas.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rec.identitas.nisn.includes(searchTerm) ||
    rec.identitas.sekolah.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rec.identitas.kelas.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTodayDateString = () => {
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const firstStudentId = rekapList[0]?.identitas;
  const commonKota = firstStudentId?.kota || 'Kota Tangerang';
  const commonGuru = firstStudentId?.guru || '';
  const commonNip = firstStudentId?.nip_guru || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* GOOGLE SHEETS CLOUD DATABASE PANEL (NO-PRINT) */}
      <div className="no-print bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-200">
        {/* Panel Header */}
        <div 
          onClick={() => setIsSheetsPanelExpanded(!isSheetsPanelExpanded)}
          className="p-5 bg-gradient-to-r from-emerald-500/5 to-sky-500/5 hover:from-emerald-500/10 hover:to-sky-500/10 cursor-pointer flex items-center justify-between select-none border-b border-slate-100"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${spreadsheetId ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
              <Cloud size={20} className="stroke-[2]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 uppercase tracking-tight flex items-center gap-2">
                Database Cloud Google Sheets
                {spreadsheetId ? (
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Terhubung
                  </span>
                ) : user ? (
                  <span className="bg-sky-100 text-sky-800 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Siap Dihubungkan
                  </span>
                ) : (
                  <span className="bg-slate-100 text-slate-500 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Belum Aktif
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-400 font-semibold leading-none mt-1">
                Gunakan Spreadsheet Google sebagai penyimpanan data terpusat Anda
              </p>
            </div>
          </div>
          <button className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition duration-150">
            {isSheetsPanelExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>

        {/* Panel Body */}
        {isSheetsPanelExpanded && (
          <div className="p-5 md:p-6 space-y-6">
            {!user ? (
              /* STATE 1: NOT LOGGED IN */
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-2">
                  <div className="flex items-center gap-2 text-sky-600">
                    <Info size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Panduan Pemula</span>
                  </div>
                  <h4 className="text-base font-extrabold text-slate-800 tracking-tight leading-tight">
                    Mengapa menghubungkan Google Sheets?
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    Dengan menghubungkan Google Sheets via Web App GAS atau OAuth:
                  </p>
                  <ul className="list-disc list-inside text-xs text-slate-500 font-medium space-y-1 pl-1">
                    <li>Data disimpan permanen dan aman di Google Drive Anda.</li>
                    <li>Dapat dibuka dari mana saja, dibagikan, atau diedit langsung via Excel online.</li>
                    <li>Sinkronisasi otomatis secara real-time setiap kali Anda menyimpan hasil asesmen siswa baru.</li>
                  </ul>
                </div>

                <div className="md:col-span-4 flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-150 text-center">
                  <p className="text-xs font-extrabold text-slate-700 mb-3">Mulai Hubungkan Database:</p>
                  {/* Official Material Style Google Sign-in Button */}
                  <button 
                    onClick={onGoogleLogin}
                    className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-extrabold px-4 py-2.5 rounded-2xl shadow-sm hover:shadow transition duration-150 active:scale-[0.98]"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 flex-shrink-0">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span className="text-sm">Sign in with Google</span>
                  </button>
                  <p className="text-[10px] text-slate-400 font-semibold mt-2.5">
                    Memerlukan izin akses Google Sheets & Drive
                  </p>
                </div>
              </div>
            ) : (
              /* LOGGED IN STATES */
              <div className="space-y-5">
                {/* User Info Header bar */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName} referrerPolicy="no-referrer" className="w-9 h-9 rounded-full border border-slate-200" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-extrabold text-sm">
                        {user.displayName?.charAt(0) || 'U'}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-extrabold text-slate-800 leading-none">{user.displayName || 'Pengguna Google'}</p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{user.email}</p>
                    </div>
                  </div>
                  <button 
                    onClick={onGoogleLogout}
                    className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-xl transition duration-150 flex items-center gap-1.5 font-bold border border-rose-100"
                  >
                    <LogOut size={13} /> Keluar Akun
                  </button>
                </div>

                {!spreadsheetId ? (
                  /* STATE 2: LOGGED IN BUT NO SHEET CONNECTED */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Method A: Create Automatically */}
                    <div className="p-5 rounded-2xl border border-dashed border-emerald-300 bg-emerald-500/5 hover:bg-emerald-500/10 transition duration-150 flex flex-col justify-between space-y-4">
                      <div className="space-y-1">
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase">Metode A (Rekomendasi Pemula)</span>
                        <h5 className="text-sm font-extrabold text-slate-800 pt-1 flex items-center gap-1.5">
                          <Plus size={16} className="text-emerald-600" />
                          Buat Spreadsheet Database Baru
                        </h5>
                        <p className="text-xs text-slate-500 leading-normal font-medium">
                          Sistem akan otomatis membuat file Spreadsheet baru di Google Drive Anda dengan kolom header yang sudah siap pakai.
                        </p>
                      </div>
                      <div className="space-y-2 pt-2">
                        <label className="text-[10px] font-extrabold uppercase text-slate-400 block">Nama File Baru:</label>
                        <input 
                          type="text" 
                          value={sheetTitle}
                          onChange={(e) => setSheetTitle(e.target.value)}
                          className="w-full bg-white rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                          placeholder="Nama Spreadsheet Database"
                        />
                        <button 
                          onClick={() => onCreateNewSheet?.(sheetTitle)}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 rounded-xl text-xs transition shadow-sm"
                        >
                          Buat & Hubungkan Otomatis
                        </button>
                      </div>
                    </div>

                    {/* Method B: Link Existing */}
                    <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-4">
                      <div className="space-y-1">
                        <span className="bg-slate-200 text-slate-700 text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase">Metode B (Siswa Tingkat Lanjut)</span>
                        <h5 className="text-sm font-extrabold text-slate-800 pt-1 flex items-center gap-1.5">
                          <Link2 size={16} className="text-slate-600" />
                          Hubungkan Spreadsheet yang Sudah Ada
                        </h5>
                        <p className="text-xs text-slate-500 leading-normal font-medium">
                          Gunakan spreadsheet yang sudah ada dengan menempelkan tautan (URL) atau ID spreadsheet tersebut.
                        </p>
                      </div>
                      <div className="space-y-2 pt-2">
                        <label className="text-[10px] font-extrabold uppercase text-slate-400 block">Tautan / ID Spreadsheet:</label>
                        <input 
                          type="text" 
                          value={inputSheetId}
                          onChange={(e) => setInputSheetId(e.target.value)}
                          className="w-full bg-white rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                          placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                        />
                        <button 
                          onClick={() => {
                            let extractedId = inputSheetId.trim();
                            if (extractedId.includes('spreadsheets/d/')) {
                              const matches = extractedId.match(/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
                              if (matches && matches[1]) {
                                extractedId = matches[1];
                              }
                            }
                            if (!extractedId) {
                              if (onShowToast) {
                                onShowToast('⚠️ Silakan tempelkan tautan atau ID Spreadsheet yang valid terlebih dahulu!', 'warning');
                              } else {
                                alert('Silakan tempelkan tautan atau ID Spreadsheet yang valid terlebih dahulu!');
                              }
                              return;
                            }
                            onSaveSpreadsheetSettings?.(extractedId, autoSync, inputGasUrl);
                          }}
                          className="w-full bg-slate-700 hover:bg-slate-800 text-white font-extrabold py-2.5 rounded-xl text-xs transition shadow-sm"
                        >
                          Hubungkan Spreadsheet Sekarang
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* STATE 3: SPREADSHEET CONNECTED */
                  <div className="space-y-5">
                    {/* Connection Status Details */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                      <div className="md:col-span-7 space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="bg-emerald-100 text-emerald-700 p-2 rounded-xl">
                            <FileSpreadsheet size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Database Google Sheets Terhubung</p>
                            <p className="text-xs font-bold text-slate-700 truncate max-w-sm mt-1">
                              ID: {spreadsheetId}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <a 
                            href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="bg-sky-50 text-sky-600 hover:bg-sky-100 hover:text-sky-700 border border-sky-100 rounded-xl text-[10px] font-bold px-3 py-1.5 transition duration-150 inline-flex items-center gap-1.5"
                          >
                            Buka Google Sheets Anda <ExternalLink size={10} />
                          </a>
                          <button 
                            onClick={() => onSaveSpreadsheetSettings?.('', autoSync, inputGasUrl)}
                            className="bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 border border-rose-100 rounded-xl text-[10px] font-bold px-3 py-1.5 transition duration-150"
                          >
                            Putuskan Hubungan
                          </button>
                        </div>
                      </div>

                      {/* Sync Controls / AutoSync toggle */}
                      <div className="md:col-span-5 bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="flex flex-col cursor-pointer select-none">
                            <span className="text-xs font-extrabold text-slate-700">Sinkronisasi Otomatis</span>
                            <span className="text-[10px] text-slate-400 font-semibold mt-0.5 leading-tight">
                              Kirim data otomatis tiap klik "Simpan ke Rekap"
                            </span>
                          </label>
                          <input 
                            type="checkbox" 
                            checked={autoSync}
                            onChange={(e) => onSaveSpreadsheetSettings?.(spreadsheetId, e.target.checked, inputGasUrl)}
                            className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 focus:ring-2"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Action buttons (Push / Pull database) */}
                    <div className="pt-2 border-t border-slate-100">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button 
                          onClick={onSyncAllToSheets}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-3 rounded-2xl text-xs transition flex items-center justify-center gap-2 shadow-sm"
                          title="Unggah semua data rekap lokal Anda ke Google Sheets"
                        >
                          <RefreshCw size={14} />
                          Unggah Semua Data ke Google Sheets ({rekapList.length} Murid)
                        </button>
                        <button 
                          onClick={onPullAllFromSheets}
                          className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-extrabold px-4 py-3 rounded-2xl text-xs transition flex items-center justify-center gap-2 shadow-sm"
                          title="Tarik semua data dari Google Sheets dan gabungkan dengan database lokal"
                        >
                          <Cloud size={14} />
                          Tarik & Gabungkan Data dari Google Sheets
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold mt-2.5 text-center leading-normal">
                        💡 <strong>Saran Terbaik:</strong> Klik tombol "Unggah" di atas untuk memigrasikan rekap yang sudah Anda miliki sekarang ke Google Sheets baru Anda.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* INTEGRASI GOOGLE APPS SCRIPT (GAS) WEB APP */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500/5 to-emerald-500/5 border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-2 text-indigo-600">
                <Link2 size={18} className="stroke-[2.5]" />
                <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
                  Integrasi Google Apps Script (GAS) Web App
                </h4>
              </div>
              <p className="text-xs text-slate-500 leading-normal font-medium">
                Tautkan URL Apps Script (Web App) Anda agar data dari aplikasi web ini dapat langsung disimpan ke berbagai Sheet di Spreadsheet Anda tanpa memerlukan proses OAuth di browser.
              </p>
              
              <div className="space-y-2 pt-1.5">
                <label className="text-[10px] font-extrabold uppercase text-slate-400 block font-mono">
                  URL Web App GAS (https://script.google.com/.../exec):
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input 
                    type="text" 
                    value={inputGasUrl}
                    onChange={(e) => setInputGasUrl(e.target.value)}
                    className="flex-1 bg-white rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 font-mono text-slate-700"
                    placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  />
                  <button 
                    onClick={() => {
                      const trimmedUrl = inputGasUrl.trim();
                      if (trimmedUrl && !trimmedUrl.startsWith('https://script.google.com/')) {
                        if (onShowToast) {
                          onShowToast('⚠️ Format URL Google Apps Script Web App tidak valid!', 'warning');
                        } else {
                          alert('Format URL Google Apps Script Web App tidak valid!');
                        }
                        return;
                      }
                      onSaveSpreadsheetSettings?.(spreadsheetId || '', autoSync, trimmedUrl);
                      if (onShowToast) {
                        onShowToast('✅ Berhasil menyimpan Tautan Apps Script!', 'success');
                      }
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs transition duration-150 shadow-sm flex-shrink-0"
                  >
                    Simpan Tautan GAS
                  </button>
                </div>
              </div>

              {gasUrl && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-bold text-indigo-800">
                  <span className="truncate max-w-[280px] font-mono font-medium">GAS Aktif: {gasUrl}</span>
                  <button
                    onClick={() => {
                      setInputGasUrl('');
                      onSaveSpreadsheetSettings?.(spreadsheetId || '', autoSync, '');
                      if (onShowToast) {
                        onShowToast('🗑️ Berhasil menghapus Tautan Apps Script!', 'warning');
                      }
                    }}
                    className="text-rose-600 hover:text-rose-700 font-extrabold text-[10px] uppercase cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>

          </div>
        )}
      </div>

      {/* Action Buttons Panel (No-print) */}
      <div className="no-print flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Cari murid, NISN, sekolah..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-300 pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 transition"
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto justify-end">
          <button
            onClick={handlePrint}
            className="w-full md:w-auto bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow"
          >
            <Printer size={16} /> CETAK REKAPITULASI
          </button>
        </div>
      </div>

      {/* OFFICIAL DOCUMENT FORMAT AREA (REKAP TABEL) */}
      <div 
        id="printAreaRekap"
        className="bg-white p-6 md:p-8 rounded-2xl border border-slate-300 shadow-md space-y-6 text-slate-900"
      >
        {/* Header Surat Laporan */}
        <div className="text-center border-b-2 border-double border-slate-400 pb-4 relative">
          <h2 className="text-xl font-extrabold tracking-tight uppercase text-slate-900">
            REKAPITULASI HASIL ASESMEN KEBUGARAN AWAL
          </h2>
          <p className="text-md font-bold text-sky-600 mt-0.5">Asesmen Kebugaran MPLS Ramah</p>
          <p className="text-md font-bold text-sky-700">SMP PGRI JATIUWUNG</p>
          <p className="text-xs text-slate-400 mt-1 italic">
            Tahun Pelajaran 2026-2027 • Merujuk Panduan Teknis Lingkungan Sekolah Ramah Anak & Sehat Kemendikdasmen RI
          </p>
        </div>

        {/* Ringkasan Jumlah */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600">
          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
            <Contact size={14} className="text-sky-600" />
            Total Murid Terdaftar: <strong className="text-sky-600 font-bold text-sm">{rekapList.length}</strong>
          </span>
          <span className="text-slate-400 font-semibold flex items-center gap-1.5">
            <Calendar size={14} />
            Dicetak Pada: <strong className="text-slate-700">{getTodayDateString()}</strong>
          </span>
        </div>

        {/* Tabel Rekapitulasi */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-800 text-white sticky top-0">
              <tr>
                <th className="px-3 py-3 font-bold border border-slate-700 w-8 text-center">No</th>
                <th className="px-3 py-3 font-bold border border-slate-700 min-w-[120px]">Nama Murid</th>
                <th className="px-3 py-3 font-bold border border-slate-700">NISN</th>
                <th className="px-3 py-3 font-bold border border-slate-700">JK</th>
                <th className="px-3 py-3 font-bold border border-slate-700">Kelas</th>
                <th className="px-3 py-3 font-bold border border-slate-700">Status Gizi (IMT)</th>
                <th className="px-3 py-3 font-bold border border-slate-700">HR Sebelum</th>
                <th className="px-3 py-3 font-bold border border-slate-700">HR Sesudah</th>
                <th className="px-3 py-3 font-bold border border-slate-700">Fleksibilitas</th>
                <th className="px-3 py-3 font-bold border border-slate-700 text-center no-print w-24">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredList.map((rec, idx) => {
                const id = rec.identitas;
                const imt = rec.imt;
                const hrSeb = rec.hr_seb;
                const hrSes = rec.hr_ses;
                const flex = rec.flex;
                
                return (
                  <tr key={rec.id} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'} hover:bg-sky-50/40 transition duration-75`}>
                    <td className="px-3 py-2.5 text-center text-slate-500 font-medium border border-slate-200">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-bold text-slate-800 border border-slate-200">{id.nama || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-600 font-mono border border-slate-200">{id.nisn || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-600 border border-slate-200">{id.jk || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-600 border border-slate-200">{id.kelas || '-'}</td>
                    <td className="px-3 py-2.5 border border-slate-200">
                      <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                        imt.kat === 'Gizi Baik' ? 'bg-emerald-100 text-emerald-800' : 
                        imt.kat ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {imt.kat || '-'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 border border-slate-200">
                      <span className="font-medium text-slate-700">{hrSeb.bpm ? `${hrSeb.bpm} BPM` : '-'}</span>
                      {hrSeb.kat !== '-' && <span className="block text-[9px] text-slate-400">{hrSeb.kat}</span>}
                    </td>
                    <td className="px-3 py-2.5 border border-slate-200">
                      <span className="font-medium text-slate-700">{hrSes.bpm ? `${hrSes.bpm} BPM` : '-'}</span>
                      {hrSes.kat !== '-' && <span className="block text-[9px] text-slate-400">{hrSes.kat}</span>}
                    </td>
                    <td className="px-3 py-2.5 border border-slate-200">
                      <span className="font-medium text-slate-700">{flex.best ? `${flex.best} cm` : '-'}</span>
                      {flex.kat !== '-' && <span className="block text-[9px] text-slate-400">{flex.kat}</span>}
                    </td>
                    <td className="px-3 py-2.5 text-center no-print border border-slate-200">
                      <div className="flex items-center justify-center gap-3">
                        <button 
                          onClick={() => {
                            onLoadStudent(rec);
                            onNavigate('hasil');
                          }} 
                          className="text-sky-600 hover:text-sky-700 transition"
                          title="Tampilkan & Cetak Laporan Murid Ini"
                        >
                          <Printer size={15} />
                        </button>
                        <button 
                          onClick={() => {
                            onLoadStudent(rec);
                            onNavigate('identitas');
                          }} 
                          className="text-emerald-600 hover:text-emerald-700 transition"
                          title="Muat & Edit Formulir Murid Ini"
                        >
                          <FolderEdit size={15} />
                        </button>
                        <button 
                          onClick={() => onDeleteStudent(rec.id)} 
                          className="text-rose-500 hover:text-rose-600 transition"
                          title="Hapus Murid dari Rekap"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredList.length === 0 && (
            <div className="text-center text-xs text-slate-400 py-12 flex flex-col items-center justify-center gap-2">
              <FileSearch size={28} className="text-slate-300" />
              <p>Belum ada data murid yang sesuai atau disimpan ke Rekap.</p>
              <p className="text-[10px] text-slate-400/80">
                Isi data murid lalu tekan "Simpan ke Rekap" di tab Hasil Asesmen, atau unggah Excel di tab Identitas.
              </p>
            </div>
          )}
        </div>

        {/* Kotak Kuning Catatan Penting di Lembar Cetak */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-[11px] text-amber-900 leading-normal space-y-1 page-break-inside-avoid">
          <strong className="block text-xs uppercase mb-1 flex items-center gap-1">
            <ShieldCheck size={14} className="text-amber-600" />
            Batasan Instrumen & Ketentuan Rahasia (Disclaimer):
          </strong>
          <p>1. Dokumen ini adalah penapisan awal profil kesiapan kebugaran jasmani siswa dalam mengikuti skema belajar mengajar luar ruangan selama MPLS, bukan dokumen vonis/diagnosa medis.</p>
          <p>2. Hasil dilarang keras dijadikan dasar perundungan, pemberian label negatif, ataupun pengucilan sosial antar-murid.</p>
          <p>3. Rekapitulasi ini bersifat konfidensial dan hanya digunakan sebagai dasar pembinaan internal sekolah bersama orang tua/wali murid.</p>
        </div>

        {/* Blok Tanda Tangan */}
        <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs page-break-inside-avoid">
          <div className="space-y-12">
            <p className="text-slate-600 leading-normal">
              Mengetahui,<br />
              <strong className="text-slate-800 font-bold uppercase tracking-wider block mt-1">Kepala SMP PGRI Jatiuwung</strong>
            </p>
            <p className="text-slate-700 font-bold border-t border-slate-300 pt-1.5 w-48 mx-auto">
              Nama Terang & NIP
            </p>
          </div>
          <div className="space-y-12">
            <p className="text-slate-600 leading-normal">
              {commonKota}, {getTodayDateString()}<br />
              <strong className="text-slate-800 font-bold uppercase tracking-wider block mt-1">Guru / Petugas Asesmen Kebugaran</strong>
            </p>
            <div className="text-slate-700 font-bold w-52 mx-auto">
              <p className="border-t border-slate-300 pt-1.5">{commonGuru || '....................................................'}</p>
              {commonNip && <p className="text-[10px] text-slate-500 font-normal mt-0.5">NIP. {commonNip}</p>}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
