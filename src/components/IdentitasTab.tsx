/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import * as XLSX from 'xlsx';
import { 
  Download, 
  Upload, 
  ArrowRight, 
  Info, 
  FileSpreadsheet, 
  CheckCircle2, 
  PlusCircle, 
  UserCheck 
} from 'lucide-react';
import { StudentIdentity, StudentAssessmentState } from '../types';
import { downloadExcelTemplate, parseExcelStudentData } from '../utils/excelParser';

interface IdentitasTabProps {
  key?: string;
  identitas: StudentIdentity;
  onUpdateIdentitas: (idKey: keyof StudentIdentity, value: string) => void;
  onSaveAndContinue: () => void;
  onImportBulk: (students: StudentAssessmentState[]) => void;
  onLoadSingle: (student: StudentAssessmentState) => void;
  showToast: (message: string, type?: 'success' | 'warning' | 'error') => void;
}

export default function IdentitasTab({
  identitas,
  onUpdateIdentitas,
  onSaveAndContinue,
  onImportBulk,
  onLoadSingle,
  showToast
}: IdentitasTabProps) {
  const [dragActive, setDragActive] = useState(false);
  const [parsedStudents, setParsedStudents] = useState<StudentAssessmentState[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file) return;
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (fileExtension !== 'xlsx' && fileExtension !== 'xls' && fileExtension !== 'csv') {
      showToast('❌ Format file tidak didukung! Pastikan mengunggah file Excel (.xlsx, .xls) atau CSV.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

        if (jsonData.length === 0) {
          showToast('⚠️ File kosong atau tidak terbaca dengan benar.', 'warning');
          return;
        }

        const students = parseExcelStudentData(jsonData);
        if (students.length === 0) {
          showToast('⚠️ Kolom nama lengkap murid atau format tidak cocok. Unduh template excel kami sebagai acuan.', 'warning');
          return;
        }

        setParsedStudents(students);
        showToast(`📊 Berhasil membaca ${students.length} data siswa dari Excel! Silakan tinjau di panel pratinjau di bawah.`, 'success');
      } catch (err) {
        showToast('❌ Terjadi kesalahan saat membaca file Excel.', 'error');
        console.error(err);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleImportAll = () => {
    if (parsedStudents.length === 0) return;
    onImportBulk(parsedStudents);
    showToast(`✅ Berhasil mengimpor ${parsedStudents.length} siswa ke daftar Rekapitulasi!`, 'success');
    
    // Auto populate form with the first student
    onLoadSingle(parsedStudents[0]);
    showToast(`📝 Formulir aktif otomatis diisi dengan data murid pertama: "${parsedStudents[0].identitas.nama}"`, 'success');
    
    setParsedStudents([]);
  };

  const handleLoadSingle = (student: StudentAssessmentState) => {
    onLoadSingle(student);
    showToast(`📝 Memuat data murid "${student.identitas.nama}" ke formulir aktif!`, 'success');
    // Remove from the preview list so they know it was processed
    setParsedStudents(prev => prev.filter(s => s.id !== student.id));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* MANUAL INPUT FORM */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
          <div className="bg-sky-100 p-2 rounded-lg text-sky-600">
            <UserCheck size={18} />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Form Identitas Peserta Didik Baru (Form Aktif)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Nama Lengkap */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              Nama Lengkap Murid <span className="text-rose-500">*</span>
              <Info size={14} className="text-slate-400 cursor-pointer" title="Gunakan nama lengkap sesuai akta kelahiran." />
            </label>
            <input
              type="text"
              value={identitas.nama}
              onChange={(e) => onUpdateIdentitas('nama', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition"
              placeholder="Masukkan nama murid"
            />
          </div>

          {/* NISN */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              NISN <span className="text-rose-500">*</span>
              <Info size={14} className="text-slate-400 cursor-pointer" title="Masukkan 10 digit Nomor Induk Siswa Nasional." />
            </label>
            <input
              type="text"
              value={identitas.nisn}
              onChange={(e) => onUpdateIdentitas('nisn', e.target.value.replace(/\D/g, '').substring(0, 10))}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition"
              placeholder="Masukkan 10 digit NISN"
              maxLength={10}
            />
            <p className="text-xs text-slate-500 mt-1.5">Jika murid tidak memiliki NISN, isikan <strong className="text-slate-700">1234567890</strong></p>
          </div>

          {/* Jenis Kelamin */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              Jenis Kelamin <span className="text-rose-500">*</span>
              <Info size={14} className="text-slate-400 cursor-pointer" title="Pilih laki-laki atau perempuan." />
            </label>
            <select
              value={identitas.jk}
              onChange={(e) => onUpdateIdentitas('jk', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition bg-white text-slate-800"
            >
              <option value="">-- Pilih Jenis Kelamin --</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>

          {/* Tanggal Lahir */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              Tanggal Lahir <span className="text-rose-500">*</span>
              <Info size={14} className="text-slate-400 cursor-pointer" title="Tanggal lahir murid untuk perhitungan klasifikasi gizi anak." />
            </label>
            <input
              type="date"
              value={identitas.tgl_lahir}
              onChange={(e) => onUpdateIdentitas('tgl_lahir', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition bg-white text-slate-800"
            />
          </div>

          {/* Nama Sekolah Asal */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              Nama Sekolah Asal <span className="text-rose-500">*</span>
              <Info size={14} className="text-slate-400 cursor-pointer" title="Isikan nama sekolah asal siswa." />
            </label>
            <input
              type="text"
              value={identitas.sekolah}
              onChange={(e) => onUpdateIdentitas('sekolah', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition"
              placeholder="Contoh: SDN Jatiuwung 1"
            />
            <p className="text-xs text-slate-500 mt-1.5">Jika berasal dari luar sekolah formal, isikan <strong className="text-slate-700">Rumah Tangga</strong></p>
          </div>

          {/* Rombel / Kelas */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              Rombel / Kelas <span className="text-rose-500">*</span>
              <Info size={14} className="text-slate-400 cursor-pointer" title="Contoh rombel: Kelas VII-A atau Kelas VII-B." />
            </label>
            <input
              type="text"
              value={identitas.kelas}
              onChange={(e) => onUpdateIdentitas('kelas', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition"
              placeholder="Contoh: Kelas VII-A / Kelas I"
            />
          </div>

          {/* Tanggal Asesmen */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              Tanggal Asesmen <span className="text-rose-500">*</span>
              <Info size={14} className="text-slate-400 cursor-pointer" title="Tanggal saat tes fisik dilaksanakan." />
            </label>
            <input
              type="date"
              value={identitas.tgl_asesmen}
              onChange={(e) => onUpdateIdentitas('tgl_asesmen', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition bg-white text-slate-800"
            />
          </div>
        </div>

        {/* Data Penandatangan */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-5">
            <h4 className="text-base font-bold text-slate-800">Data Penandatangan (Untuk Lembar Cetak)</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Kota */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Kota / Kabupaten
                <Info size={14} className="text-slate-400 cursor-pointer" title="Kota/Kabupaten lokasi sekolah, akan tampil di bagian tanda tangan." />
              </label>
              <input
                type="text"
                value={identitas.kota}
                onChange={(e) => onUpdateIdentitas('kota', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition"
                placeholder="Contoh: Kota Tangerang"
              />
            </div>

            {/* Nama Orang Tua */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Nama Orang Tua / Wali Murid
                <Info size={14} className="text-slate-400 cursor-pointer" title="Nama orang tua/wali murid yang menandatangani lembar hasil asesmen." />
              </label>
              <input
                type="text"
                value={identitas.ortu}
                onChange={(e) => onUpdateIdentitas('ortu', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition"
                placeholder="Masukkan nama orang tua/wali murid"
              />
            </div>

            {/* Nama Guru */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Nama Guru / Petugas Asesmen
                <Info size={14} className="text-slate-400 cursor-pointer" title="Nama guru/petugas yang melaksanakan asesmen kebugaran." />
              </label>
              <input
                type="text"
                value={identitas.guru}
                onChange={(e) => onUpdateIdentitas('guru', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition"
                placeholder="Contoh: Hidayat, S.Pd."
              />
            </div>

            {/* NIP Guru */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                NIP Guru / Petugas Asesmen
                <Info size={14} className="text-slate-400 cursor-pointer" title="Kosongkan jika guru/petugas belum memiliki NIP." />
              </label>
              <input
                type="text"
                value={identitas.nip_guru}
                onChange={(e) => onUpdateIdentitas('nip_guru', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 text-sm transition"
                placeholder="Contoh: 198501012010011001"
              />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-3.5 leading-normal">
            Data penandatangan di atas bersifat opsional, namun akan otomatis mengisi baris tanda tangan pada lembar cetak Laporan Hasil Asesmen & Rekapitulasi jika diisi.
          </p>
        </div>

        {/* Save button */}
        <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onSaveAndContinue}
            className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-6 py-3 rounded-xl transition duration-150 shadow-md text-sm flex items-center gap-2"
          >
            Simpan & Lanjutkan ke Identifikasi IMT <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* EXCEL UPLOAD SECTION */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="text-sky-600" size={22} />
            <h3 className="text-lg font-bold text-slate-800">Form Upload Data Siswa Excel</h3>
          </div>
          <button
            onClick={downloadExcelTemplate}
            className="flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-700 bg-sky-50 hover:bg-sky-100/70 px-3 py-2 rounded-xl transition duration-150"
          >
            <Download size={14} /> Unduh Template Excel
          </button>
        </div>

        {/* Drag and drop area */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition duration-150 ${
            dragActive 
              ? 'border-sky-500 bg-sky-50/50' 
              : 'border-slate-300 hover:border-sky-500 hover:bg-slate-50/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            accept=".xlsx, .xls, .csv"
            className="hidden"
          />
          <div className="bg-sky-100/80 p-4 rounded-2xl text-sky-600 mb-3">
            <Upload size={28} />
          </div>
          <p className="text-sm font-bold text-slate-700">
            Tarik & Lepas File Excel di Sini atau <span className="text-sky-600 underline">Cari File</span>
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            Mendukung file .xlsx, .xls, .csv sesuai dengan 11 kolom panduan
          </p>
        </div>

        {/* Excel Columns Info Accordion */}
        <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1 text-slate-600">
          <p className="font-bold text-slate-700 flex items-center gap-1">
            <Info size={14} className="text-sky-600" /> Aturan Format File Excel (11 Kolom Wajib):
          </p>
          <ol className="list-decimal pl-4 space-y-0.5 mt-1 text-slate-500">
            <li><strong>Nama Lengkap Murid</strong></li>
            <li><strong>NISN</strong> (isikan 1234567890 jika tidak ada)</li>
            <li><strong>Jenis Kelamin</strong> (Laki-laki / Perempuan)</li>
            <li><strong>Tanggal Lahir</strong> (Format tanggal YYYY-MM-DD atau standar Excel)</li>
            <li><strong>Nama Sekolah Asal</strong> (Contoh: SDN Jatiuwung 1)</li>
            <li><strong>Kelas</strong> (Contoh: Kelas VII-A)</li>
            <li><strong>Tanggal Asesmen</strong> (Format tanggal YYYY-MM-DD atau standar Excel)</li>
            <li><strong>Kota / Kabupaten (Kota Tangerang)</strong> (Default: Kota Tangerang)</li>
            <li><strong>Orang Tua</strong> (Nama Orang Tua / Wali)</li>
            <li><strong>Nama Guru / Petugas Asesmen</strong></li>
            <li><strong>NIP Guru / Petugas Asesmen</strong></li>
          </ol>
        </div>

        {/* Excel Import Preview Panel */}
        {parsedStudents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 border border-slate-200 rounded-xl p-4 bg-slate-50/50"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 mb-4">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Pratinjau Impor Data Siswa</h4>
                <p className="text-xs text-slate-500">Ditemukan <strong>{parsedStudents.length} siswa</strong> dalam file excel Anda.</p>
              </div>
              <button
                onClick={handleImportAll}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition duration-150 shadow-sm flex items-center gap-1.5"
              >
                <PlusCircle size={14} /> Impor Semua ke Rekap
              </button>
            </div>

            <div className="overflow-x-auto max-h-60 overflow-y-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-200 text-slate-700 sticky top-0">
                  <tr>
                    <th className="px-3 py-2">No</th>
                    <th className="px-3 py-2">Nama Lengkap</th>
                    <th className="px-3 py-2">NISN</th>
                    <th className="px-3 py-2">JK</th>
                    <th className="px-3 py-2">Sekolah</th>
                    <th className="px-3 py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsedStudents.map((stud, idx) => (
                    <tr key={stud.id} className="hover:bg-slate-50 bg-white">
                      <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2 font-bold text-slate-800">{stud.identitas.nama}</td>
                      <td className="px-3 py-2 text-slate-600">{stud.identitas.nisn}</td>
                      <td className="px-3 py-2 text-slate-600">{stud.identitas.jk}</td>
                      <td className="px-3 py-2 text-slate-500">{stud.identitas.sekolah}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          onClick={() => handleLoadSingle(stud)}
                          className="bg-sky-50 hover:bg-sky-100 text-sky-600 font-bold text-[10px] px-2 py-1 rounded-lg transition duration-150 border border-sky-100"
                        >
                          Pilih Siswa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
