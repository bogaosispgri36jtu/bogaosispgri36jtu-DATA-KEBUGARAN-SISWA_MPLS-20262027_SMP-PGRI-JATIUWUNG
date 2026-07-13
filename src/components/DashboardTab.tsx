/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  ArrowRight, 
  Scale, 
  Heart, 
  Ruler, 
  AlertTriangle,
  HeartPulse,
  Contact
} from 'lucide-react';
import { StudentAssessmentState } from '../types';

interface DashboardTabProps {
  key?: string;
  state: StudentAssessmentState;
  onNavigate: (tab: string) => void;
}

export default function DashboardTab({ state, onNavigate }: DashboardTabProps) {
  const isIdentitasComplete = !!(state.identitas.nama && state.identitas.nisn);
  const isImtComplete = parseFloat(state.imt.skor) > 0;
  const isDenyutComplete = state.hr_seb.bpm > 0 && state.hr_ses.bpm > 0;
  const isFleksibilitasComplete = state.flex.best > 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-sky-600 to-blue-700 rounded-2xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider mb-3 inline-block">
            SMP PGRI Jatiuwung • TP 2026-2027
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold mb-2 text-white">
            Asesmen Kebugaran Awal MPLS Ramah
          </h2>
          <p className="text-sky-100 text-sm md:text-base mb-6 leading-relaxed">
            Membantu Bapak/Ibu Guru mengidentifikasi status fisik awal siswa baru demi mewujudkan ekosistem sekolah sehat, inklusif, dan bebas diskriminasi.
          </p>
          <button 
            onClick={() => onNavigate('identitas')} 
            className="bg-white text-sky-600 hover:bg-sky-50 font-bold px-6 py-3 rounded-xl transition duration-150 shadow-md text-sm flex items-center gap-2"
          >
            Mulai Pengisian Data <ArrowRight size={16} />
          </button>
        </div>
        <HeartPulse className="absolute -right-10 -bottom-10 text-[12rem] w-64 h-64 text-white/10 pointer-events-none hidden md:block" />
      </div>

      {/* Progress Cards Tracker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Step 1: Identitas */}
        <div 
          onClick={() => onNavigate('identitas')} 
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition duration-150 cursor-pointer flex items-center justify-between group"
        >
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Langkah 1</p>
            <p className="text-slate-800 font-bold text-base mt-0.5 group-hover:text-sky-600 transition duration-150">Identitas Murid</p>
            <span className={`text-xs font-semibold flex items-center gap-1 mt-1.5 ${
              isIdentitasComplete ? 'text-emerald-600' : 'text-amber-600'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isIdentitasComplete ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              {isIdentitasComplete ? 'Sudah Lengkap' : 'Belum Lengkap'}
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-500 group-hover:bg-sky-50 group-hover:text-sky-600 transition duration-150">
            <Contact size={20} />
          </div>
        </div>

        {/* Step 2: IMT */}
        <div 
          onClick={() => onNavigate('imt')} 
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition duration-150 cursor-pointer flex items-center justify-between group"
        >
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Langkah 2</p>
            <p className="text-slate-800 font-bold text-base mt-0.5 group-hover:text-emerald-600 transition duration-150">Identifikasi IMT</p>
            <span className={`text-xs font-semibold flex items-center gap-1 mt-1.5 ${
              isImtComplete ? 'text-emerald-600' : 'text-amber-600'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isImtComplete ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              {isImtComplete ? 'Terhitung' : 'Belum Diisi'}
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition duration-150">
            <Scale size={20} />
          </div>
        </div>

        {/* Step 3: Denyut Jantung */}
        <div 
          onClick={() => onNavigate('denyut')} 
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition duration-150 cursor-pointer flex items-center justify-between group"
        >
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Langkah 3</p>
            <p className="text-slate-800 font-bold text-base mt-0.5 group-hover:text-rose-600 transition duration-150">Denyut Jantung</p>
            <span className={`text-xs font-semibold flex items-center gap-1 mt-1.5 ${
              isDenyutComplete ? 'text-emerald-600' : 'text-amber-600'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isDenyutComplete ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              {isDenyutComplete ? 'Selesai' : 'Belum Diisi'}
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-500 group-hover:bg-rose-50 group-hover:text-rose-600 transition duration-150">
            <Heart size={20} />
          </div>
        </div>

        {/* Step 4: Tes Fleksibilitas */}
        <div 
          onClick={() => onNavigate('fleksibilitas')} 
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition duration-150 cursor-pointer flex items-center justify-between group"
        >
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Langkah 4</p>
            <p className="text-slate-800 font-bold text-base mt-0.5 group-hover:text-purple-600 transition duration-150">Tes Fleksibilitas</p>
            <span className={`text-xs font-semibold flex items-center gap-1 mt-1.5 ${
              isFleksibilitasComplete ? 'text-emerald-600' : 'text-amber-600'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isFleksibilitasComplete ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              {isFleksibilitasComplete ? 'Selesai' : 'Belum Diisi'}
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-500 group-hover:bg-purple-50 group-hover:text-purple-600 transition duration-150">
            <Ruler size={20} />
          </div>
        </div>
      </div>

      {/* BOX CATATAN PENTING GURU */}
      <div className="bg-amber-50 border-l-4 border-amber-500 rounded-xl p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="text-amber-600 mt-0.5">
            <AlertTriangle size={20} />
          </div>
          <div className="space-y-2">
            <h4 className="font-bold text-amber-900 text-base">CATATAN PENTING GURU (DISCLAIMER)</h4>
            <ul className="list-disc pl-4 text-sm text-amber-800 space-y-1.5 leading-relaxed">
              <li><strong>Bukan Diagnosis Medis:</strong> Hasil asesmen ini murni instrumen penapisan awal kebugaran aktivitas fisik, bukan rujukan medis resmi.</li>
              <li><strong>Bebas Stigma & Pelabelan:</strong> Dilarang menggunakan istilah sensitif yang merendahkan murid (seperti: terlalu gemuk, kurus, ringkih, tidak lentur).</li>
              <li><strong>Menjaga Kerahasiaan:</strong> Lembar hasil pengukuran bersifat konfidensial antara guru kelas, siswa, dan orang tua murid.</li>
              <li><strong>Fleksibilitas Kondisi:</strong> Bila anak memiliki keterbatasan disabilitas atau kondisi khusus yang belum pulih, tes dapat ditangguhkan atau disesuaikan.</li>
              <li><strong>Tindak Lanjut Sehat:</strong> Rekomendasi mengarahkan koordinasi konstruktif dengan UKS, Puskesmas pembina, maupun konsultasi wali murid.</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
