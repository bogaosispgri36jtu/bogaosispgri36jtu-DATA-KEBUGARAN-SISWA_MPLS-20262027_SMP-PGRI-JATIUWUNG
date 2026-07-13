/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HeartPulse, 
  LayoutDashboard, 
  Contact, 
  Scale, 
  Heart, 
  Ruler, 
  FileText, 
  ClipboardList, 
  Trash2, 
  AlertTriangle,
  Menu,
  X,
  Loader2
} from 'lucide-react';

import { 
  StudentAssessmentState, 
  createEmptyAssessmentState 
} from './types';

import Swal from 'sweetalert2';

import { initAuth, googleSignIn, logout as firebaseLogout } from './utils/firebaseAuth';
import { 
  saveOrUpdateStudentToSheet, 
  exportBulkToSheet, 
  fetchStudentsFromSheet, 
  createNewSpreadsheet,
  saveIdentitasToSheet,
  saveImtToSheet,
  saveDenyutToSheet,
  saveFleksibilitasToSheet,
  saveToGasUrl,
  fetchFromGasUrl
} from './utils/googleSheets';

import DashboardTab from './components/DashboardTab';
import IdentitasTab from './components/IdentitasTab';
import ImtTab from './components/ImtTab';
import DenyutTab from './components/DenyutTab';
import FleksibilitasTab from './components/FleksibilitasTab';
import HasilTab from './components/HasilTab';
import RekapTab from './components/RekapTab';

const STATE_STORAGE_KEY = 'hidayatviral_state2026';
const REKAP_STORAGE_KEY = 'hidayatviral_rekap_list2026';

export default function App() {
  const [tab, setTab] = useState<string>('dashboard');
  const [state, setState] = useState<StudentAssessmentState>(createEmptyAssessmentState());
  const [rekapList, setRekapList] = useState<StudentAssessmentState[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Custom toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' | 'error' | null; visible: boolean }>({
    message: '',
    type: null,
    visible: false
  });

  // Custom confirmation modal state
  const [confirm, setConfirm] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onConfirm: (() => void) | null;
  }>({
    visible: false,
    title: '',
    message: '',
    onConfirm: null
  });

  // Full screen loader state
  const [loading, setLoading] = useState(false);

  // Google Sheets & Auth State
  const [user, setUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [spreadsheetId, setSpreadsheetId] = useState<string>(() => localStorage.getItem('hidayatviral_spreadsheet_id2026') || '');
  const [autoSync, setAutoSync] = useState<boolean>(() => {
    const saved = localStorage.getItem('hidayatviral_autosync2026');
    return saved !== 'false'; // default to true
  });
  const [gasUrl, setGasUrl] = useState<string>(() => {
    const saved = localStorage.getItem('hidayatviral_gas_url2026');
    if (saved) return saved;
    const defaultUrl = 'https://script.google.com/macros/s/AKfycbwYtDR5zkO-E3vcGfG13n1Vlj8xCWeZ0V9CB_WUILfv7_hE010eP5ZL--vAD9NEkDA/exec';
    localStorage.setItem('hidayatviral_gas_url2026', defaultUrl);
    return defaultUrl;
  });

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setGoogleToken(token);
      },
      () => {
        setUser(null);
        setGoogleToken(null);
      }
    );
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  // Load initial states from LocalStorage
  useEffect(() => {
    const savedState = localStorage.getItem(STATE_STORAGE_KEY);
    if (savedState) {
      try {
        setState(JSON.parse(savedState));
      } catch (e) {
        console.error('Gagal membaca status form tersimpan', e);
      }
    }

    const savedRekap = localStorage.getItem(REKAP_STORAGE_KEY);
    if (savedRekap) {
      try {
        setRekapList(JSON.parse(savedRekap));
      } catch (e) {
        console.error('Gagal membaca rekapitulasi tersimpan', e);
      }
    }
  }, []);

  // Automatically pull from Google Sheets or GAS on startup
  useEffect(() => {
    if (gasUrl) {
      const loadFromGas = async () => {
        try {
          const gasStudents = await fetchFromGasUrl(gasUrl);
          if (gasStudents && gasStudents.length > 0) {
            setRekapList(gasStudents);
            localStorage.setItem(REKAP_STORAGE_KEY, JSON.stringify(gasStudents));
            console.log('Berhasil memuat data dari GAS Web App:', gasStudents.length);
          }
        } catch (err) {
          console.error('Gagal memuat rekap awal dari GAS Web App:', err);
        }
      };
      loadFromGas();
    } else if (googleToken && spreadsheetId) {
      const loadFromSheets = async () => {
        try {
          const sheetStudents = await fetchStudentsFromSheet(googleToken, spreadsheetId);
          if (sheetStudents && sheetStudents.length > 0) {
            setRekapList(sheetStudents);
            localStorage.setItem(REKAP_STORAGE_KEY, JSON.stringify(sheetStudents));
          }
        } catch (err) {
          console.error('Gagal memuat rekap awal dari Google Sheets:', err);
        }
      };
      loadFromSheets();
    }
  }, [googleToken, spreadsheetId, gasUrl]);

  // Save current student state to LocalStorage
  const saveStateToLocalStorage = (newState: StudentAssessmentState) => {
    setState(newState);
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(newState));
  };

  // Save rekap list to LocalStorage
  const saveRekapToLocalStorage = (newList: StudentAssessmentState[]) => {
    setRekapList(newList);
    localStorage.setItem(REKAP_STORAGE_KEY, JSON.stringify(newList));
  };

  const showToast = (message: string, type: 'success' | 'warning' | 'error' = 'warning') => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 4500);
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, visible: false }));
  };

  const triggerConfirm = (title: string, message: string, onProceed: () => void) => {
    setConfirm({
      visible: true,
      title,
      message,
      onConfirm: () => {
        setConfirm(prev => ({ ...prev, visible: false }));
        onProceed();
      }
    });
  };

  const closeConfirm = () => {
    setConfirm(prev => ({ ...prev, visible: false }));
  };

  const runWithLoader = (callback: () => void) => {
    setLoading(true);
    setTimeout(() => {
      callback();
      setLoading(false);
    }, 500);
  };

  // State handlers
  const handleUpdateIdentitas = (key: string, value: string) => {
    const updated = {
      ...state,
      identitas: {
        ...state.identitas,
        [key]: value
      }
    };
    saveStateToLocalStorage(updated);
  };

  const handleUpdateImt = (key: string, value: any) => {
    const updated = {
      ...state,
      imt: {
        ...state.imt,
        [key]: value
      }
    };
    saveStateToLocalStorage(updated);
  };

  const handleUpdateHr = (type: 'seb' | 'ses', key: string, value: any) => {
    const hrKey = type === 'seb' ? 'hr_seb' : 'hr_ses';
    const updated = {
      ...state,
      [hrKey]: {
        ...state[hrKey],
        [key]: value
      }
    };
    saveStateToLocalStorage(updated);
  };

  const handleUpdateFlex = (key: string, value: any) => {
    const updated = {
      ...state,
      flex: {
        ...state.flex,
        [key]: value
      }
    };
    saveStateToLocalStorage(updated);
  };

  const handleNavigate = (targetTab: string) => {
    setTab(targetTab);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveAndContinueIdentitas = async () => {
    const { nama, nisn, jk, tgl_lahir, sekolah, kelas, tgl_asesmen } = state.identitas;
    if (!nama.trim() || !nisn.trim() || !jk || !tgl_lahir || !sekolah.trim() || !kelas.trim() || !tgl_asesmen) {
      Swal.fire({
        icon: 'warning',
        title: 'Formulir Belum Lengkap',
        text: 'Mohon lengkapi seluruh isian form identitas murid terlebih dahulu!'
      });
      return;
    }

    Swal.fire({
      title: 'Menyimpan Identitas...',
      text: 'Sedang menyimpan dan menyinkronkan ke Google Spreadsheet...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const record = { ...state, savedAt: new Date().toISOString() };
      const alreadyExistsIdx = rekapList.findIndex(item => 
        item.id === record.id || (record.identitas.nisn && item.identitas.nisn === record.identitas.nisn)
      );

      let newList = [...rekapList];
      if (alreadyExistsIdx >= 0) {
        newList[alreadyExistsIdx] = record;
      } else {
        newList.push(record);
      }
      saveRekapToLocalStorage(newList);

      let syncedGoogle = false;
      let syncedGas = false;
      let syncError = null;

      // 1. Google Sheets OAuth Direct Sync
      if (googleToken && spreadsheetId) {
        try {
          await saveIdentitasToSheet(googleToken, spreadsheetId, record);
          syncedGoogle = true;
        } catch (err: any) {
          syncError = err;
        }
      }

      // 2. Google Apps Script Web App Sync
      if (gasUrl) {
        try {
          const studentRow = [
            record.id,
            record.identitas.nama || '',
            record.identitas.nisn || '',
            record.identitas.jk || '',
            record.identitas.tgl_lahir || '',
            record.identitas.sekolah || '',
            record.identitas.kelas || '',
            record.identitas.tgl_asesmen || '',
            record.identitas.kota || 'Kota Tangerang',
            record.identitas.guru || '',
            record.identitas.nip_guru || '',
            record.identitas.ortu || '',
            record.savedAt
          ];
          await saveToGasUrl(gasUrl, 'Identitas_Murid', record.id, studentRow);
          syncedGas = true;
        } catch (err: any) {
          syncError = err;
        }
      }

      let successMessage = `Identitas "${nama}" berhasil disimpan dan disinkronkan ke Google Sheets via Web App GAS!`;
      if (syncError) {
        successMessage = `Identitas "${nama}" berhasil disimpan di memori aplikasi.\n⚠️ Namun, sinkronisasi cloud gagal: ${syncError.message || syncError}`;
      }

      Swal.fire({
        icon: syncError ? 'warning' : 'success',
        title: syncError ? 'Tersimpan dengan Peringatan' : 'Identitas Berhasil Disimpan!',
        text: successMessage,
        confirmButtonText: 'Lanjutkan ke Menu IMT'
      }).then(() => {
        handleNavigate('imt');
      });

    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan!',
        text: `Terjadi kesalahan saat menyimpan data: ${err.message}`
      });
    }
  };

  const handleSaveImt = async (studentId: string, updatedImt: any) => {
    let studentToSave: StudentAssessmentState;
    if (state.id === studentId) {
      const updatedState = {
        ...state,
        imt: updatedImt,
        savedAt: new Date().toISOString()
      };
      saveStateToLocalStorage(updatedState);
      studentToSave = updatedState;
    } else {
      const found = rekapList.find(s => s.id === studentId);
      if (!found) {
        Swal.fire('Error', 'Siswa tidak ditemukan', 'error');
        return;
      }
      studentToSave = {
        ...found,
        imt: updatedImt,
        savedAt: new Date().toISOString()
      };
    }

    const newList = rekapList.map(s => s.id === studentId ? studentToSave : s);
    saveRekapToLocalStorage(newList);

    Swal.fire({
      title: 'Menyimpan Data IMT...',
      text: 'Mohon tunggu, sedang mengirim data ke Google Sheets...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      let syncedGoogle = false;
      let syncedGas = false;
      let syncError = null;

      if (googleToken && spreadsheetId) {
        try {
          await saveImtToSheet(googleToken, spreadsheetId, studentToSave);
          syncedGoogle = true;
        } catch (err: any) {
          syncError = err;
        }
      }

      if (gasUrl) {
        try {
          const studentRow = [
            studentToSave.id,
            studentToSave.identitas.nama || '',
            studentToSave.identitas.kelas || '',
            studentToSave.imt.bb || 0,
            studentToSave.imt.tb || 0,
            studentToSave.imt.skor || '0.0',
            studentToSave.imt.kat || '',
            studentToSave.savedAt
          ];
          await saveToGasUrl(gasUrl, 'Identifikasi_IMT', studentToSave.id, studentRow);
          syncedGas = true;
        } catch (err: any) {
          syncError = err;
        }
      }

      let successText = `Hasil IMT "${studentToSave.identitas.nama}" berhasil disimpan dan disinkronkan ke Google Sheets via Web App GAS!`;
      if (syncError) {
        successText = `Hasil IMT "${studentToSave.identitas.nama}" berhasil disimpan di memori aplikasi.\n⚠️ Gagal sinkronisasi cloud: ${syncError.message || syncError}`;
      }

      Swal.fire({
        icon: syncError ? 'warning' : 'success',
        title: syncError ? 'Tersimpan dengan Catatan' : 'Kalkulasi IMT Berhasil Disimpan!',
        text: successText,
        confirmButtonText: 'Lanjutkan ke Menu Denyut Jantung'
      });
    } catch (err: any) {
      Swal.fire('Gagal Menyimpan!', err.message || 'Gagal menyimpan data.', 'error');
    }
  };

  const handleSaveDenyut = async (studentId: string, updatedHrSeb: any, updatedHrSes: any) => {
    let studentToSave: StudentAssessmentState;
    if (state.id === studentId) {
      const updatedState = {
        ...state,
        hr_seb: updatedHrSeb,
        hr_ses: updatedHrSes,
        savedAt: new Date().toISOString()
      };
      saveStateToLocalStorage(updatedState);
      studentToSave = updatedState;
    } else {
      const found = rekapList.find(s => s.id === studentId);
      if (!found) {
        Swal.fire('Error', 'Siswa tidak ditemukan', 'error');
        return;
      }
      studentToSave = {
        ...found,
        hr_seb: updatedHrSeb,
        hr_ses: updatedHrSes,
        savedAt: new Date().toISOString()
      };
    }

    const newList = rekapList.map(s => s.id === studentId ? studentToSave : s);
    saveRekapToLocalStorage(newList);

    Swal.fire({
      title: 'Menyimpan Denyut Jantung...',
      text: 'Mohon tunggu, sedang mengirim data ke Google Sheets...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      let syncedGoogle = false;
      let syncedGas = false;
      let syncError = null;

      if (googleToken && spreadsheetId) {
        try {
          await saveDenyutToSheet(googleToken, spreadsheetId, studentToSave);
          syncedGoogle = true;
        } catch (err: any) {
          syncError = err;
        }
      }

      if (gasUrl) {
        try {
          const studentRow = [
            studentToSave.id,
            studentToSave.identitas.nama || '',
            studentToSave.identitas.kelas || '',
            studentToSave.hr_seb.bpm || 0,
            studentToSave.hr_seb.kat || '',
            studentToSave.hr_ses.bpm || 0,
            studentToSave.hr_ses.kat || '',
            studentToSave.savedAt
          ];
          await saveToGasUrl(gasUrl, 'Denyut_Jantung', studentToSave.id, studentRow);
          syncedGas = true;
        } catch (err: any) {
          syncError = err;
        }
      }

      let successText = `Data Denyut Jantung "${studentToSave.identitas.nama}" berhasil disimpan dan disinkronkan ke Google Sheets via Web App GAS!`;
      if (syncError) {
        successText = `Data Denyut Jantung "${studentToSave.identitas.nama}" berhasil disimpan di memori aplikasi.\n⚠️ Gagal sinkronisasi cloud: ${syncError.message || syncError}`;
      }

      Swal.fire({
        icon: syncError ? 'warning' : 'success',
        title: syncError ? 'Tersimpan dengan Catatan' : 'Denyut Nadi Berhasil Disimpan!',
        text: successText,
        confirmButtonText: 'Lanjutkan ke Menu Tes Fleksibilitas'
      });
    } catch (err: any) {
      Swal.fire('Gagal Menyimpan!', err.message || 'Gagal menyimpan data.', 'error');
    }
  };

  const handleSaveFlex = async (studentId: string, updatedFlex: any) => {
    let studentToSave: StudentAssessmentState;
    if (state.id === studentId) {
      const updatedState = {
        ...state,
        flex: updatedFlex,
        savedAt: new Date().toISOString()
      };
      saveStateToLocalStorage(updatedState);
      studentToSave = updatedState;
    } else {
      const found = rekapList.find(s => s.id === studentId);
      if (!found) {
        Swal.fire('Error', 'Siswa tidak ditemukan', 'error');
        return;
      }
      studentToSave = {
        ...found,
        flex: updatedFlex,
        savedAt: new Date().toISOString()
      };
    }

    const newList = rekapList.map(s => s.id === studentId ? studentToSave : s);
    saveRekapToLocalStorage(newList);

    Swal.fire({
      title: 'Menyimpan Hasil Fleksibilitas...',
      text: 'Mohon tunggu, sedang mengirim data ke Google Sheets...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      let syncedGoogle = false;
      let syncedGas = false;
      let syncError = null;

      if (googleToken && spreadsheetId) {
        try {
          await saveFleksibilitasToSheet(googleToken, spreadsheetId, studentToSave);
          syncedGoogle = true;
        } catch (err: any) {
          syncError = err;
        }
      }

      if (gasUrl) {
        try {
          const studentRow = [
            studentToSave.id,
            studentToSave.identitas.nama || '',
            studentToSave.identitas.kelas || '',
            studentToSave.flex.best || 0,
            studentToSave.flex.kat || '',
            studentToSave.savedAt
          ];
          await saveToGasUrl(gasUrl, 'Tes_Fleksibilitas', studentToSave.id, studentRow);
          syncedGas = true;
        } catch (err: any) {
          syncError = err;
        }
      }

      let successText = `Hasil Fleksibilitas (Sit and Reach) "${studentToSave.identitas.nama}" berhasil disimpan dan disinkronkan ke Google Sheets via Web App GAS!`;
      if (syncError) {
        successText = `Hasil Fleksibilitas "${studentToSave.identitas.nama}" berhasil disimpan di memori aplikasi.\n⚠️ Gagal sinkronisasi cloud: ${syncError.message || syncError}`;
      }

      Swal.fire({
        icon: syncError ? 'warning' : 'success',
        title: syncError ? 'Tersimpan dengan Catatan' : 'Fleksibilitas Berhasil Disimpan!',
        text: successText,
        confirmButtonText: 'Lanjutkan ke Hasil Asesmen'
      });
    } catch (err: any) {
      Swal.fire('Gagal Menyimpan!', err.message || 'Gagal menyimpan data.', 'error');
    }
  };

  // Excel Bulk Import handler
  const handleImportBulk = (newStudents: StudentAssessmentState[]) => {
    runWithLoader(() => {
      const newList = [...rekapList, ...newStudents];
      saveRekapToLocalStorage(newList);
    });
  };

  // Single student hydration
  const handleLoadSingleStudent = (student: StudentAssessmentState) => {
    saveStateToLocalStorage(student);
  };

  // Google Sheets Action Handlers
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setGoogleToken(res.accessToken);
        showToast('✅ Berhasil masuk dengan Google!', 'success');
      }
    } catch (err: any) {
      console.error(err);
      showToast(`❌ Login Gagal: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      setLoading(true);
      await firebaseLogout();
      setUser(null);
      setGoogleToken(null);
      showToast('ℹ️ Berhasil keluar dari akun Google.', 'success');
    } catch (err: any) {
      showToast(`❌ Gagal keluar: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSpreadsheetSettings = (id: string, auto: boolean, url: string = '') => {
    setSpreadsheetId(id);
    setAutoSync(auto);
    setGasUrl(url);
    localStorage.setItem('hidayatviral_spreadsheet_id2026', id);
    localStorage.setItem('hidayatviral_autosync2026', String(auto));
    localStorage.setItem('hidayatviral_gas_url2026', url);
    showToast('💾 Pengaturan Google Sheets & GAS berhasil disimpan!', 'success');
  };

  const handleCreateNewSheet = async (title: string) => {
    if (!googleToken) {
      showToast('⚠️ Silakan login dengan Google terlebih dahulu!', 'warning');
      return;
    }
    try {
      setLoading(true);
      const newId = await createNewSpreadsheet(googleToken, title);
      handleSaveSpreadsheetSettings(newId, autoSync, gasUrl);
      showToast('🚀 Spreadsheet database baru berhasil dibuat & dihubungkan!', 'success');
    } catch (err: any) {
      console.error(err);
      showToast(`❌ Gagal membuat Spreadsheet: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSyncAllToSheets = async () => {
    if (!googleToken || !spreadsheetId) {
      showToast('⚠️ Hubungkan Spreadsheet terlebih dahulu!', 'warning');
      return;
    }
    triggerConfirm(
      'Sinkronisasi Massal ke Google Sheets',
      `Anda akan menimpa/mengekspor total ${rekapList.length} data murid ke Google Sheets Anda. Lanjutkan?`,
      () => {
        setLoading(true);
        setTimeout(async () => {
          try {
            await exportBulkToSheet(googleToken, spreadsheetId, rekapList);
            showToast('🚀 Semua data rekap berhasil disinkronkan ke Google Sheets!', 'success');
          } catch (err: any) {
            console.error(err);
            showToast(`❌ Sinkronisasi gagal: ${err.message}`, 'error');
          } finally {
            setLoading(false);
          }
        }, 100);
      }
    );
  };

  const handlePullAllFromSheets = async () => {
    if (!gasUrl && (!googleToken || !spreadsheetId)) {
      showToast('⚠️ Hubungkan Google Apps Script Web App terlebih dahulu!', 'warning');
      return;
    }
    triggerConfirm(
      'Tarik Data dari Cloud (Google Sheets / GAS)',
      gasUrl 
        ? 'Apakah Anda ingin mengambil (pull) semua data dari Google Apps Script Web App dan memperbarui rekapitulasi data?'
        : 'Apakah Anda ingin mengambil (pull) semua data dari Google Sheets via OAuth dan memperbarui rekapitulasi data?',
      () => {
        setLoading(true);
        setTimeout(async () => {
          try {
            let sheetStudents = [];
            if (gasUrl) {
              sheetStudents = await fetchFromGasUrl(gasUrl);
            } else if (googleToken && spreadsheetId) {
              sheetStudents = await fetchStudentsFromSheet(googleToken, spreadsheetId);
            }

            if (sheetStudents.length === 0) {
              showToast('ℹ️ Tidak ditemukan data siswa di cloud.', 'warning');
              setLoading(false);
              return;
            }
            const mergedList = [...rekapList];
            let addedCount = 0;
            let updatedCount = 0;

            sheetStudents.forEach(sheetStud => {
              const idx = mergedList.findIndex(localStud => 
                localStud.id === sheetStud.id || 
                (sheetStud.identitas.nisn && localStud.identitas.nisn === sheetStud.identitas.nisn)
              );
              if (idx >= 0) {
                mergedList[idx] = sheetStud;
                updatedCount++;
              } else {
                mergedList.push(sheetStud);
                addedCount++;
              }
            });

            saveRekapToLocalStorage(mergedList);
            showToast(`✅ Berhasil menarik data! ${addedCount} baru ditambahkan, ${updatedCount} diperbarui.`, 'success');
          } catch (err: any) {
            console.error(err);
            showToast(`❌ Gagal menarik data: ${err.message}`, 'error');
          } finally {
            setLoading(false);
          }
        }, 100);
      }
    );
  };

  const handleSaveToRekap = () => {
    if (!state.identitas.nama.trim()) {
      showToast('⚠️ Lengkapi minimal Nama Murid sebelum menyimpan ke Rekap.', 'warning');
      return;
    }

    const alreadyExistsIdx = rekapList.findIndex(r => r.id === state.id || (r.identitas.nama === state.identitas.nama && r.identitas.nisn === state.identitas.nisn));
    const record = {
      ...state,
      savedAt: new Date().toISOString()
    };

    if (alreadyExistsIdx >= 0) {
      triggerConfirm(
        'Perbarui Rekam Murid',
        `Data untuk "${state.identitas.nama}" sudah ada di Rekap. Apakah Anda ingin menimpa data yang lama dengan hasil baru ini?`,
        () => {
          setLoading(true);
          setTimeout(async () => {
            try {
              const newList = [...rekapList];
              newList[alreadyExistsIdx] = record;
              saveRekapToLocalStorage(newList);
              showToast(`✅ Data "${state.identitas.nama}" berhasil diperbarui!`, 'success');

              // Real-time Sheets auto sync if active
              if (gasUrl && autoSync) {
                try {
                  await Promise.all([
                    saveToGasUrl(gasUrl, 'Identitas_Murid', record.id, [
                      record.id,
                      record.identitas.nama || '',
                      record.identitas.nisn || '',
                      record.identitas.jk || '',
                      record.identitas.tgl_lahir || '',
                      record.identitas.sekolah || '',
                      record.identitas.kelas || '',
                      record.identitas.tgl_asesmen || '',
                      record.identitas.kota || 'Kota Tangerang',
                      record.identitas.guru || '',
                      record.identitas.nip_guru || '',
                      record.identitas.ortu || '',
                      record.savedAt
                    ]),
                    saveToGasUrl(gasUrl, 'Identifikasi_IMT', record.id, [
                      record.id,
                      record.identitas.nama || '',
                      record.identitas.kelas || '',
                      record.imt.bb || 0,
                      record.imt.tb || 0,
                      record.imt.skor || '0.0',
                      record.imt.kat || '',
                      record.savedAt
                    ]),
                    saveToGasUrl(gasUrl, 'Denyut_Jantung', record.id, [
                      record.id,
                      record.identitas.nama || '',
                      record.identitas.kelas || '',
                      record.hr_seb.bpm || 0,
                      record.hr_seb.kat || '',
                      record.hr_ses.bpm || 0,
                      record.hr_ses.kat || '',
                      record.savedAt
                    ]),
                    saveToGasUrl(gasUrl, 'Tes_Fleksibilitas', record.id, [
                      record.id,
                      record.identitas.nama || '',
                      record.identitas.kelas || '',
                      record.flex.best || 0,
                      record.flex.kat || '',
                      record.savedAt
                    ])
                  ]);
                  showToast(`🚀 Disinkronkan ke Google Sheets via GAS!`, 'success');
                } catch (err: any) {
                  showToast(`⚠️ GAS Gagal Sinkron: ${err.message}`, 'error');
                }
              } else if (googleToken && spreadsheetId && autoSync) {
                try {
                  await saveOrUpdateStudentToSheet(googleToken, spreadsheetId, record);
                  showToast(`🚀 Disinkronkan ke Google Sheets via OAuth!`, 'success');
                } catch (err: any) {
                  showToast(`⚠️ Sheets Gagal Sinkron: ${err.message}`, 'error');
                }
              }
            } finally {
              setLoading(false);
            }
          }, 100);
        }
      );
    } else {
      setLoading(true);
      setTimeout(async () => {
        try {
          const newList = [...rekapList, record];
          saveRekapToLocalStorage(newList);
          showToast(`✅ Data "${state.identitas.nama}" berhasil disimpan!`, 'success');

          // Real-time Sheets auto sync if active
          if (gasUrl && autoSync) {
            try {
              await Promise.all([
                saveToGasUrl(gasUrl, 'Identitas_Murid', record.id, [
                  record.id,
                  record.identitas.nama || '',
                  record.identitas.nisn || '',
                  record.identitas.jk || '',
                  record.identitas.tgl_lahir || '',
                  record.identitas.sekolah || '',
                  record.identitas.kelas || '',
                  record.identitas.tgl_asesmen || '',
                  record.identitas.kota || 'Kota Tangerang',
                  record.identitas.guru || '',
                  record.identitas.nip_guru || '',
                  record.identitas.ortu || '',
                  record.savedAt
                ]),
                saveToGasUrl(gasUrl, 'Identifikasi_IMT', record.id, [
                  record.id,
                  record.identitas.nama || '',
                  record.identitas.kelas || '',
                  record.imt.bb || 0,
                  record.imt.tb || 0,
                  record.imt.skor || '0.0',
                  record.imt.kat || '',
                  record.savedAt
                ]),
                saveToGasUrl(gasUrl, 'Denyut_Jantung', record.id, [
                  record.id,
                  record.identitas.nama || '',
                  record.identitas.kelas || '',
                  record.hr_seb.bpm || 0,
                  record.hr_seb.kat || '',
                  record.hr_ses.bpm || 0,
                  record.hr_ses.kat || '',
                  record.savedAt
                ]),
                saveToGasUrl(gasUrl, 'Tes_Fleksibilitas', record.id, [
                  record.id,
                  record.identitas.nama || '',
                  record.identitas.kelas || '',
                  record.flex.best || 0,
                  record.flex.kat || '',
                  record.savedAt
                ])
              ]);
              showToast(`🚀 Disinkronkan ke Google Sheets via GAS!`, 'success');
            } catch (err: any) {
              showToast(`⚠️ GAS Gagal Sinkron: ${err.message}`, 'error');
            }
          } else if (googleToken && spreadsheetId && autoSync) {
            try {
              await saveOrUpdateStudentToSheet(googleToken, spreadsheetId, record);
              showToast(`🚀 Disinkronkan ke Google Sheets via OAuth!`, 'success');
            } catch (err: any) {
              showToast(`⚠️ Sheets Gagal Sinkron: ${err.message}`, 'error');
            }
          }
        } finally {
          setLoading(false);
        }
      }, 100);
    }
  };

  const handleDeleteFromRekap = (studentId: string) => {
    const student = rekapList.find(r => r.id === studentId);
    const name = student?.identitas.nama || 'murid';
    triggerConfirm(
      'Hapus Data Rekap',
      `Apakah Anda yakin ingin menghapus "${name}" dari daftar rekap? Tindakan ini tidak dapat dibatalkan.`,
      () => {
        runWithLoader(() => {
          const newList = rekapList.filter(r => r.id !== studentId);
          saveRekapToLocalStorage(newList);
          showToast('Data berhasil dihapus dari rekap.', 'success');
        });
      }
    );
  };

  const handleResetForm = () => {
    triggerConfirm(
      'Reset Data Asesmen Aktif',
      'Apakah Anda yakin ingin mengosongkan seluruh formulir siswa aktif saat ini? Isian Anda yang belum disimpan ke rekap akan hilang.',
      () => {
        runWithLoader(() => {
          const empty = createEmptyAssessmentState();
          saveStateToLocalStorage(empty);
          handleNavigate('dashboard');
          showToast('Seluruh formulir aktif berhasil dikosongkan.', 'success');
        });
      }
    );
  };

  const handleResetAll = () => {
    triggerConfirm(
      'Reset Semua Data',
      'Apakah Anda yakin ingin menghapus SELURUH data, termasuk formulir aktif DAN daftar rekap seluruh murid yang tersimpan? Tindakan ini tidak dapat diurungkan.',
      () => {
        runWithLoader(() => {
          localStorage.removeItem(STATE_STORAGE_KEY);
          localStorage.removeItem(REKAP_STORAGE_KEY);
          setState(createEmptyAssessmentState());
          setRekapList([]);
          handleNavigate('dashboard');
          showToast('Semua database (formulir & rekap) berhasil dibersihkan.', 'success');
        });
      }
    );
  };

  const tabTitles: Record<string, string> = {
    dashboard: 'Dashboard Utama',
    identitas: 'Form Identitas Murid',
    imt: 'Identifikasi Indeks Massa Tubuh (IMT)',
    denyut: 'Pengukuran Denyut Nadi / Menit',
    fleksibilitas: 'Uji Peregangan Fleksibilitas',
    hasil: 'Preview Hasil & Cetak Laporan',
    rekap: 'Rekapitulasi & Cetak Kapan Saja'
  };

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen flex flex-col font-sans selection:bg-sky-500 selection:text-white antialiased">
      
      {/* TOAST SYSTEM */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 right-5 z-[100] max-w-sm w-full pointer-events-auto"
          >
            <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3 border border-slate-700/80">
              <div className="mt-0.5 text-lg">
                {toast.type === 'success' && <span className="text-emerald-400">✓</span>}
                {toast.type === 'error' && <span className="text-rose-500">✗</span>}
                {toast.type === 'warning' && <span className="text-amber-500">⚠</span>}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white leading-relaxed">{toast.message}</p>
              </div>
              <button onClick={hideToast} className="text-slate-400 hover:text-white transition duration-150 p-1">
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONFIRMATION DIALOG MODAL */}
      <AnimatePresence>
        {confirm.visible && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[90] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white p-6 rounded-3xl shadow-2xl max-w-md w-full border border-slate-100"
            >
              <div className="text-amber-600 mb-3 text-3xl flex justify-center">
                <AlertTriangle size={42} className="stroke-[1.5]" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 text-center uppercase tracking-tight">{confirm.title}</h3>
              <p className="text-sm text-slate-500 mt-2 text-center leading-relaxed font-medium">{confirm.message}</p>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={closeConfirm} 
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-2xl text-sm transition duration-150 border border-slate-200"
                >
                  Batal
                </button>
                <button 
                  onClick={confirm.onConfirm || undefined} 
                  className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-extrabold py-3 rounded-2xl text-sm transition duration-150 shadow-md"
                >
                  Ya, Lanjutkan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LOADING OVERLAY */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[110] flex items-center justify-center"
          >
            <div className="bg-white p-6 rounded-3xl shadow-2xl flex flex-col items-center max-w-xs text-center border border-slate-100">
              <Loader2 className="w-12 h-12 text-sky-600 animate-spin mb-4" />
              <h3 className="text-lg font-extrabold text-slate-900 uppercase tracking-tight">Memproses...</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-normal font-semibold">
                Sistem sedang memproses database dan menyinkronkan data Anda.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* APP STRUCTURE */}
      <div className="flex flex-col md:flex-row flex-1">
        
        {/* SIDEBAR NAVIGATION (NO-PRINT) */}
        <aside className="no-print bg-slate-900 text-white w-full md:w-64 flex-shrink-0 flex flex-col border-r border-slate-800 select-none">
          {/* Logo Brand Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-sky-500 to-emerald-400 p-2.5 rounded-2xl text-white shadow-md">
                <HeartPulse size={22} className="stroke-[2]" />
              </div>
              <div>
                <h1 className="font-extrabold text-base leading-tight tracking-tight text-white">SMP PGRI</h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Jatiuwung Asesmen</p>
              </div>
            </div>
            
            {/* Mobile menu toggle */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
              className="md:hidden text-slate-400 hover:text-white p-1"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Nav Items Container */}
          <nav className={`p-4 flex-1 space-y-1.5 overflow-y-auto ${isMobileMenuOpen ? 'block' : 'hidden md:block'}`}>
            {/* Dashboard */}
            <button 
              onClick={() => handleNavigate('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-150 text-left text-sm font-bold ${
                tab === 'dashboard' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <LayoutDashboard size={18} /> Dashboard Utama
            </button>

            {/* Identitas Murid */}
            <button 
              onClick={() => handleNavigate('identitas')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-150 text-left text-sm font-bold ${
                tab === 'identitas' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Contact size={18} /> Identitas Murid
            </button>

            {/* Identifikasi IMT */}
            <button 
              onClick={() => handleNavigate('imt')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-150 text-left text-sm font-bold ${
                tab === 'imt' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Scale size={18} /> Identifikasi IMT
            </button>

            {/* Denyut Jantung */}
            <button 
              onClick={() => handleNavigate('denyut')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-150 text-left text-sm font-bold ${
                tab === 'denyut' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Heart size={18} /> Denyut Jantung
            </button>

            {/* Tes Fleksibilitas */}
            <button 
              onClick={() => handleNavigate('fleksibilitas')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-150 text-left text-sm font-bold ${
                tab === 'fleksibilitas' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Ruler size={18} /> Tes Fleksibilitas
            </button>

            {/* Hasil Asesmen */}
            <button 
              onClick={() => handleNavigate('hasil')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-150 text-left text-sm font-bold ${
                tab === 'hasil' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <FileText size={18} /> Hasil Asesmen
            </button>

            {/* Rekap */}
            <button 
              onClick={() => handleNavigate('rekap')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-150 text-left text-sm font-bold ${
                tab === 'rekap' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <ClipboardList size={18} /> Rekap Murid ({rekapList.length})
            </button>
          </nav>

          {/* Bottom Actions */}
          <div className={`p-4 border-t border-slate-800 space-y-2 ${isMobileMenuOpen ? 'block' : 'hidden md:block'}`}>
            <button 
              onClick={handleResetForm}
              className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition duration-150 flex items-center justify-center gap-2 border border-slate-700/50"
            >
              Kosongkan Form Aktif
            </button>
            <button 
              onClick={handleResetAll}
              className="w-full bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition duration-150 flex items-center justify-center gap-2 border border-rose-500/10"
            >
              <Trash2 size={13} /> Reset Semua Database
            </button>
          </div>
        </aside>

        {/* MAIN CONTAINER CONTENT */}
        <main className="flex-1 flex flex-col min-w-0 bg-slate-50">
          
          {/* HEADER TOP BAR (NO-PRINT) */}
          <header className="no-print bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shadow-sm select-none">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-800 text-md uppercase tracking-tight">{tabTitles[tab] || 'Asesmen Kebugaran'}</span>
              <span className="bg-sky-50 text-sky-600 text-[10px] px-2 py-0.5 rounded-full font-bold border border-sky-100">
                MPLS 2026-2027
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-right hidden sm:block">
              <p className="font-bold text-xs text-slate-700">Aplikasi Instrumen Kebugaran</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SMP PGRI Jatiuwung Tangerang</p>
            </div>
          </header>

          {/* ACTIVE CONTENT VIEW CONTAINER */}
          <div className="p-6 md:p-8 flex-1 overflow-y-auto max-w-6xl w-full mx-auto print-container">
            <AnimatePresence mode="wait">
              {tab === 'dashboard' && (
                <DashboardTab 
                  key="dashboard"
                  state={state} 
                  onNavigate={handleNavigate} 
                />
              )}
              {tab === 'identitas' && (
                <IdentitasTab 
                  key="identitas"
                  identitas={state.identitas}
                  onUpdateIdentitas={handleUpdateIdentitas}
                  onSaveAndContinue={handleSaveAndContinueIdentitas}
                  onImportBulk={handleImportBulk}
                  onLoadSingle={handleLoadSingleStudent}
                  showToast={showToast}
                />
              )}
              {tab === 'imt' && (
                <ImtTab 
                  key="imt"
                  identitas={state.identitas}
                  imt={state.imt}
                  onUpdateImt={handleUpdateImt}
                  onNavigate={handleNavigate}
                  showToast={showToast}
                  rekapList={rekapList}
                  onLoadStudent={handleLoadSingleStudent}
                  activeStudentId={state.id}
                  googleToken={googleToken}
                  spreadsheetId={spreadsheetId}
                  onSaveImt={handleSaveImt}
                />
              )}
              {tab === 'denyut' && (
                <DenyutTab 
                  key="denyut"
                  hr_seb={state.hr_seb}
                  hr_ses={state.hr_ses}
                  onUpdateHr={handleUpdateHr}
                  onNavigate={handleNavigate}
                  showToast={showToast}
                  rekapList={rekapList}
                  onLoadStudent={handleLoadSingleStudent}
                  activeStudentId={state.id}
                  googleToken={googleToken}
                  spreadsheetId={spreadsheetId}
                  onSaveDenyut={handleSaveDenyut}
                />
              )}
              {tab === 'fleksibilitas' && (
                <FleksibilitasTab 
                  key="fleksibilitas"
                  identitas={state.identitas}
                  flex={state.flex}
                  onUpdateFlex={handleUpdateFlex}
                  onNavigate={handleNavigate}
                  showToast={showToast}
                  rekapList={rekapList}
                  onLoadStudent={handleLoadSingleStudent}
                  activeStudentId={state.id}
                  googleToken={googleToken}
                  spreadsheetId={spreadsheetId}
                  onSaveFlex={handleSaveFlex}
                />
              )}
              {tab === 'hasil' && (
                <HasilTab 
                  key="hasil"
                  state={state}
                  onSaveToRekap={handleSaveToRekap}
                  onReset={handleResetForm}
                />
              )}
              {tab === 'rekap' && (
                <RekapTab 
                  key="rekap"
                  rekapList={rekapList}
                  onLoadStudent={handleLoadSingleStudent}
                  onDeleteStudent={handleDeleteFromRekap}
                  onNavigate={handleNavigate}
                  user={user}
                  spreadsheetId={spreadsheetId}
                  autoSync={autoSync}
                  gasUrl={gasUrl}
                  onGoogleLogin={handleGoogleLogin}
                  onGoogleLogout={handleGoogleLogout}
                  onSaveSpreadsheetSettings={handleSaveSpreadsheetSettings}
                  onCreateNewSheet={handleCreateNewSheet}
                  onSyncAllToSheets={handleSyncAllToSheets}
                  onPullAllFromSheets={handlePullAllFromSheets}
                  onShowToast={showToast}
                />
              )}
            </AnimatePresence>
          </div>

          {/* FOOTER APP (NO-PRINT) */}
          <footer className="no-print bg-white border-t border-slate-200 py-4 text-center text-[10px] text-slate-400 font-semibold select-none">
            &copy; 2026 <strong>SMP PGRI JATIUWUNG KOTA TANGERANG</strong> • Dikembangkan untuk Penapisan Awal Kebugaran Siswa Baru. All Rights Reserved.
          </footer>
        </main>

      </div>
    </div>
  );
}
