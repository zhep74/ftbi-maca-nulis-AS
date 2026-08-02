'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Users,
  Shield,
  Award,
  Settings,
  Database,
  LogOut,
  Plus,
  Search,
  Download,
  Upload,
  Edit,
  Trash2,
  RefreshCw,
  FileText,
  CheckCircle,
  X,
  Menu,
  MapPin,
  Calendar,
  Printer,
  ChevronRight,
  BookOpen,
  PenTool,
  Copy,
  Check,
} from 'lucide-react';

// Import our custom sub-components
import CustomDialog from '@/components/CustomDialog';
import AnalyticsCharts from '@/components/AnalyticsCharts';
import PrintViews from '@/components/PrintViews';
import ParticipantForm from '@/components/ParticipantForm';
import JudgeForm from '@/components/JudgeForm';
import ScoringCard from '@/components/ScoringCard';
import { exportToCSV, exportToExcel, parseCSV } from '@/components/ExcelHelper';
import { googleAppsScriptCode } from '@/components/GoogleAppsScriptCode';

// --- INITIAL MOCK DATA ---
const defaultJudges = [
  { id: 'JRI-1', nama: 'Drs. Cecep Supriadi, M.Pd.', nip: '197508122002121003', instansi: 'Universitas Padjadjaran', hp: '081234567890', username: 'cecep', password: '123' },
  { id: 'JRI-2', nama: 'Dr. Hj. Neng Lilis, M.Hum.', nip: '198004152008012004', instansi: 'UPI Bandung', hp: '081987654321', username: 'lilis', password: '123' },
  { id: 'JRI-3', nama: 'Asep Wijaya, S.Pd., M.A.', nip: '', instansi: 'Dinas Pendidikan Kab. Bandung', hp: '085721345678', username: 'asep', password: '123' },
];

const defaultParticipants = [
  { id: 'PST-1', nomor: '001', nama: 'Asep Kurnia', gender: 'L', sekolah: 'SDN 1 Ciparay', kecamatan: 'Ciparay', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Rina Marlina, S.Pd.' },
  { id: 'PST-2', nomor: '002', nama: 'Siti Rahmawati', gender: 'P', sekolah: 'SDN 2 Majalaya', kecamatan: 'Majalaya', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Dedi Hermawan, S.Pd.' },
  { id: 'PST-3', nomor: '003', nama: 'Deden Setiadi', gender: 'L', sekolah: 'SDN Cicalengka 3', kecamatan: 'Cicalengka', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Yayan Mulyana, S.Pd.' },
  { id: 'PST-4', nomor: '004', nama: 'Neng Fitri', gender: 'P', sekolah: 'SDN Rancaekek 1', kecamatan: 'Rancaekek', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Tati Rustini, S.Pd.' },
  { id: 'PST-5', nomor: '005', nama: 'Cecep Kamaludin', gender: 'L', sekolah: 'SDN Solokanjeruk 2', kecamatan: 'Solokanjeruk', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Agus Setiawan, S.Pd.' },
  { id: 'PST-6', nomor: '006', nama: 'Dewi Lestari', gender: 'P', sekolah: 'SDN 4 Paseh', kecamatan: 'Paseh', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Siti Aminah, S.Pd.' },
  { id: 'PST-7', nomor: '007', nama: 'Ujang Koswara', gender: 'L', sekolah: 'SDN 1 Baleendah', kecamatan: 'Baleendah', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Yana Suryana, S.Pd.' },
  { id: 'PST-8', nomor: '008', nama: 'Imas Masriah', gender: 'P', sekolah: 'SDN Cikancung 2', kecamatan: 'Cikancung', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Entin Kartini, S.Pd.' },
  { id: 'PST-9', nomor: '009', nama: 'Heri Herdiana', gender: 'L', sekolah: 'SDN Margahayu 5', kecamatan: 'Margahayu', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Maman Abdurrahman, S.Pd.' },
  { id: 'PST-10', nomor: '010', nama: 'Lilis Sukaesih', gender: 'P', sekolah: 'SDN Banjaran 1', kecamatan: 'Banjaran', cabangLomba: 'Maca jeung Nulis Aksara Sunda', pendamping: 'Ai Jamilah, S.Pd.' },
];

// Prepopulated ratings to make leaderboard look filled
const defaultRatings = [
  // Participant 1
  { id: 'R-1-1', pesertaId: 'PST-1', juriId: 'JRI-1', juriNama: 'Drs. Cecep Supriadi, M.Pd.', maca1: 90, maca2: 85, maca3: 88, tulis1: 92, tulis2: 89, tulis3: 91, nilaiMaca: 87.67, nilaiTulis: 90.67, nilaiTotal: 89.17, catatan: 'Sangat fasih membaca aksara Sunda kuno', updatedAt: '2026-08-01T10:00:00.000Z' },
  { id: 'R-1-2', pesertaId: 'PST-1', juriId: 'JRI-2', juriNama: 'Dr. Hj. Neng Lilis, M.Hum.', maca1: 88, maca2: 87, maca3: 90, tulis1: 90, tulis2: 90, tulis3: 88, nilaiMaca: 88.33, nilaiTulis: 89.33, nilaiTotal: 88.83, catatan: 'Kerapian menulis patut diapresiasi', updatedAt: '2026-08-01T10:05:00.000Z' },
  { id: 'R-1-3', pesertaId: 'PST-1', juriId: 'JRI-3', juriNama: 'Asep Wijaya, S.Pd., M.A.', maca1: 92, maca2: 86, maca3: 89, tulis1: 91, tulis2: 88, tulis3: 90, nilaiMaca: 89.00, nilaiTulis: 89.67, nilaiTotal: 89.34, catatan: 'Luar biasa bagus', updatedAt: '2026-08-01T10:10:00.000Z' },
  // Participant 2
  { id: 'R-2-1', pesertaId: 'PST-2', juriId: 'JRI-1', juriNama: 'Drs. Cecep Supriadi, M.Pd.', maca1: 85, maca2: 80, maca3: 83, tulis1: 86, tulis2: 88, tulis3: 85, nilaiMaca: 82.67, nilaiTulis: 86.33, nilaiTotal: 84.50, catatan: 'Penulisan cukup rapi', updatedAt: '2026-08-01T10:15:00.000Z' },
  { id: 'R-2-2', pesertaId: 'PST-2', juriId: 'JRI-2', juriNama: 'Dr. Hj. Neng Lilis, M.Hum.', maca1: 87, maca2: 82, maca3: 84, tulis1: 88, tulis2: 85, tulis3: 87, nilaiMaca: 84.33, nilaiTulis: 86.67, nilaiTotal: 85.50, catatan: 'Membaca lancar', updatedAt: '2026-08-01T10:20:00.000Z' },
  { id: 'R-2-3', pesertaId: 'PST-2', juriId: 'JRI-3', juriNama: 'Asep Wijaya, S.Pd., M.A.', maca1: 86, maca2: 81, maca3: 85, tulis1: 87, tulis2: 86, tulis3: 88, nilaiMaca: 84.00, nilaiTulis: 87.00, nilaiTotal: 85.50, catatan: 'Bagus sekali', updatedAt: '2026-08-01T10:25:00.000Z' },
  // Participant 3
  { id: 'R-3-1', pesertaId: 'PST-3', juriId: 'JRI-1', juriNama: 'Drs. Cecep Supriadi, M.Pd.', maca1: 94, maca2: 92, maca3: 95, tulis1: 95, tulis2: 94, tulis3: 93, nilaiMaca: 93.67, nilaiTulis: 94.00, nilaiTotal: 93.84, catatan: 'Calon juara, pelafalan sangat indah', updatedAt: '2026-08-01T10:30:00.000Z' },
  { id: 'R-3-2', pesertaId: 'PST-3', juriId: 'JRI-2', juriNama: 'Dr. Hj. Neng Lilis, M.Hum.', maca1: 95, maca2: 91, maca3: 94, tulis1: 93, tulis2: 95, tulis3: 92, nilaiMaca: 93.33, nilaiTulis: 93.33, nilaiTotal: 93.33, catatan: 'Sangat ekspresif', updatedAt: '2026-08-01T10:35:00.000Z' },
  { id: 'R-3-3', pesertaId: 'PST-3', juriId: 'JRI-3', juriNama: 'Asep Wijaya, S.Pd., M.A.', maca1: 93, maca2: 93, maca3: 93, tulis1: 94, tulis2: 94, tulis3: 94, nilaiMaca: 93.00, nilaiTulis: 94.00, nilaiTotal: 93.50, catatan: 'Penulisan sangat presisi', updatedAt: '2026-08-01T10:40:00.000Z' },
  // Participant 4
  { id: 'R-4-1', pesertaId: 'PST-4', juriId: 'JRI-1', juriNama: 'Drs. Cecep Supriadi, M.Pd.', maca1: 82, maca2: 84, maca3: 80, tulis1: 81, tulis2: 83, tulis3: 85, nilaiMaca: 82.00, nilaiTulis: 83.00, nilaiTotal: 82.50, catatan: 'Cukup bagus', updatedAt: '2026-08-01T10:45:00.000Z' },
  { id: 'R-4-2', pesertaId: 'PST-4', juriId: 'JRI-2', juriNama: 'Dr. Hj. Neng Lilis, M.Hum.', maca1: 85, maca2: 83, maca3: 82, tulis1: 84, tulis2: 82, tulis3: 84, nilaiMaca: 83.33, nilaiTulis: 83.33, nilaiTotal: 83.33, catatan: 'Rarangkén cukup tepat', updatedAt: '2026-08-01T10:50:00.000Z' },
  { id: 'R-4-3', pesertaId: 'PST-4', juriId: 'JRI-3', juriNama: 'Asep Wijaya, S.Pd., M.A.', maca1: 84, maca2: 85, maca3: 81, tulis1: 83, tulis2: 84, tulis3: 83, nilaiMaca: 83.33, nilaiTulis: 83.33, nilaiTotal: 83.33, catatan: 'Kerapian sedang', updatedAt: '2026-08-01T10:55:00.000Z' },
];

const defaultSettings = {
  namaAcara: 'Festival Tunas Bahasa Ibu (FTBI) SD 2026',
  kecamatan: 'Ciparay',
  kabupaten: 'Bandung',
  tanggal: '2026-08-15',
  tempat: 'SDN Ciparay 1',
  ketuaPanitia: 'H. Dadang Hermawan, S.Pd.',
  nipPanitia: '197110121995031002',
  ketuaJuri: 'Drs. Cecep Supriadi, M.Pd.',
  nipJuri: '197508122002121003',
  modePenilaian: 'maca_nulis', // maca_nulis vs nembang
};

export default function App() {
  // --- STATE LISTS ---
  const [participants, setParticipants] = useState<any[]>(defaultParticipants);
  const [judges, setJudges] = useState<any[]>(defaultJudges);
  const [ratings, setRatings] = useState<any[]>(defaultRatings);
  const [settings, setSettings] = useState(defaultSettings);

  // --- INTERACTION & UI STATES ---
  const [currentView, setCurrentView] = useState<'dasbor' | 'peserta' | 'juri' | 'penilaian' | 'rekap' | 'peringkat' | 'pengaturan'>('dasbor');
  const [loggedInUser, setLoggedInUser] = useState<any | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // --- FORMS & DIALOG STATES ---
  const [loginForm, setLoginForm] = useState({ username: '', password: '', role: 'Juri' });
  const [loginError, setLoginError] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const [dialog, setDialog] = useState<{
    isOpen: boolean;
    type: 'success' | 'warning' | 'info' | 'error' | 'confirm';
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // CRUD MODALS
  const [participantModalOpen, setParticipantModalOpen] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState<any | null>(null);
  
  const [judgeModalOpen, setJudgeModalOpen] = useState(false);
  const [editingJudge, setEditingJudge] = useState<any | null>(null);

  // Active Judge Scoring Flow
  const [selectedScoringParticipant, setSelectedScoringParticipant] = useState<any | null>(null);

  // Print View Flow
  const [printOverlay, setPrintOverlay] = useState<'berita-acara' | 'piagam-juri' | 'piagam-peserta' | null>(null);
  const [printSelectedId, setPrintSelectedId] = useState<string>('');

  // Google Sheets integration state
  const [sheetsUrl, setSheetsUrl] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [copyStatus, setCopyStatus] = useState(false);

  // Ref for auto-logout tracking
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  // --- ALERTS & TOASTS TRIGGER ---
  const triggerToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const showAlert = (title: string, msg: string, type: 'success' | 'warning' | 'error' | 'info' | 'confirm', onConfirm?: () => void) => {
    setDialog({
      isOpen: true,
      type,
      title,
      message: msg,
      onConfirm: onConfirm || (() => {}),
    });
  };

  // --- DATA INITIALIZATION ---
  useEffect(() => {
    const storedP = localStorage.getItem('ftbi_participants');
    const storedJ = localStorage.getItem('ftbi_judges');
    const storedR = localStorage.getItem('ftbi_ratings');
    const storedS = localStorage.getItem('ftbi_settings');
    const storedU = localStorage.getItem('ftbi_user');
    const storedUrl = localStorage.getItem('ftbi_sheets_url');

    /* eslint-disable react-hooks/set-state-in-effect */
    if (storedP) setParticipants(JSON.parse(storedP));
    if (storedJ) setJudges(JSON.parse(storedJ));
    if (storedR) setRatings(JSON.parse(storedR));
    if (storedS) setSettings(JSON.parse(storedS));
    if (storedU) setLoggedInUser(JSON.parse(storedU));
    if (storedUrl) setSheetsUrl(storedUrl);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);


  // Save states helper
  const saveParticipantsToStateAndStorage = (data: any[]) => {
    setParticipants(data);
    localStorage.setItem('ftbi_participants', JSON.stringify(data));
  };

  const saveJudgesToStateAndStorage = (data: any[]) => {
    setJudges(data);
    localStorage.setItem('ftbi_judges', JSON.stringify(data));
  };

  const saveRatingsToStateAndStorage = (data: any[]) => {
    setRatings(data);
    localStorage.setItem('ftbi_ratings', JSON.stringify(data));
  };

  const saveSettingsToStateAndStorage = (data: any) => {
    setSettings(data);
    localStorage.setItem('ftbi_settings', JSON.stringify(data));
  };

  // --- AUTO LOGOUT SESSIONS (30 mins inactivity) ---
  const handleLogout = useCallback(() => {
    setLoggedInUser(null);
    setSelectedScoringParticipant(null);
    localStorage.removeItem('ftbi_user');
    triggerToast('Anda telah keluar dari aplikasi.', 'info');
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    if (loggedInUser) {
      // 30 minutes in ms = 30 * 60 * 1000 = 1,800,000
      inactivityTimerRef.current = setTimeout(() => {
        handleLogout();
        showAlert('Sesi Berakhir', 'Anda telah otomatis keluar karena tidak aktif selama 30 menit.', 'warning');
      }, 1800000);
    }
  }, [loggedInUser, handleLogout]);

  useEffect(() => {
    // Listen to user interactions to reset auto-logout timer
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    const handler = () => resetInactivityTimer();

    if (loggedInUser) {
      events.forEach(e => window.addEventListener(e, handler));
      resetInactivityTimer();
    }

    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      events.forEach(e => window.removeEventListener(e, handler));
    };
  }, [loggedInUser, resetInactivityTimer]);

  // --- AUTHENTICATION ---
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const usernameLower = loginForm.username.trim().toLowerCase();
    const password = loginForm.password.trim();

    if (loginForm.role === 'Admin') {
      if (usernameLower === 'admin' && password === 'admin123') {
        const adminUser = { id: 'ADM-1', nama: 'Administrator', username: 'admin', peran: 'Admin' };
        setLoggedInUser(adminUser);
        localStorage.setItem('ftbi_user', JSON.stringify(adminUser));
        triggerToast('Login Admin Berhasil!', 'success');
        setCurrentView('dasbor');
      } else {
        setLoginError('Kata sandi atau nama pengguna Admin salah!');
      }
    } else {
      // Find matching Juri
      const matchJuri = judges.find(
        j => j.username.toLowerCase() === usernameLower && j.password === password
      );

      if (matchJuri) {
        const juriUser = { ...matchJuri, peran: 'Juri' };
        setLoggedInUser(juriUser);
        localStorage.setItem('ftbi_user', JSON.stringify(juriUser));
        triggerToast(`Selamat datang Juri, ${matchJuri.nama}!`, 'success');
        setCurrentView('dasbor');
      } else {
        setLoginError('Kredensial Juri salah! Silakan hubungi admin.');
      }
    }
  };

  // --- GOOGLE SHEETS SYNC SYNC ---
  const syncWithGoogleSheets = async () => {
    if (!sheetsUrl) {
      showAlert('Koneksi Gagal', 'Harap masukkan URL Google Apps Script Web App di menu Pengaturan terlebih dahulu.', 'warning');
      return;
    }

    setSyncing(true);
    triggerToast('Menghubungkan ke Google Sheets...', 'info');

    try {
      // 1. Prepare payload
      const payload = {
        juri: judges,
        peserta: participants,
        penilaian: ratings,
        pengaturan: settings,
        logins: [
          { id: 'ADM-1', username: 'admin', password: 'admin123', peran: 'Admin', nama: 'Administrator' },
          ...judges.map(j => ({ id: j.id, username: j.username, password: j.password, peran: 'Juri', nama: j.nama }))
        ]
      };

      // Send POST request to Google Apps Script Web App
      const response = await fetch(`${sheetsUrl}?action=sync`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify(payload)
      });

      const resJson = await response.json();
      
      if (resJson.status === 'success') {
        showAlert('Koneksi Berhasil', 'Seluruh data lokal berhasil disinkronkan dua arah dengan Google Spreadsheet!', 'success');
        
        // If Google Sheets returns updated values, load them
        if (resJson.data) {
          if (resJson.data.peserta && resJson.data.peserta.length > 0) saveParticipantsToStateAndStorage(resJson.data.peserta);
          if (resJson.data.juri && resJson.data.juri.length > 0) saveJudgesToStateAndStorage(resJson.data.juri);
          if (resJson.data.penilaian && resJson.data.penilaian.length > 0) saveRatingsToStateAndStorage(resJson.data.penilaian);
          if (resJson.data.pengaturan) saveSettingsToStateAndStorage({ ...defaultSettings, ...resJson.data.pengaturan });
        }
      } else {
        throw new Error(resJson.message || 'Kesalahan Server Apps Script.');
      }
    } catch (err: any) {
      console.error('Sheets sync error:', err);
      showAlert(
        'Sinkronisasi Gagal', 
        `Gagal terhubung dengan server Google Spreadsheet. \n\nPastikan:\n1. URL Web App benar.\n2. Setelan penerapan di Apps Script adalah "Siapa Saja" (Anyone).\n3. Koneksi internet stabil.`, 
        'error'
      );
    } finally {
      setSyncing(false);
    }
  };

  // --- CRUD PARTICIPANTS METHODS ---
  const handleSaveParticipant = (data: any) => {
    if (editingParticipant) {
      const updated = participants.map(p => (p.id === data.id ? data : p));
      saveParticipantsToStateAndStorage(updated);
      triggerToast('Data peserta berhasil diubah!');
    } else {
      // Check duplicate no
      if (participants.some(p => p.nomor === data.nomor)) {
        showAlert('Nomor Terpakai', `Nomor peserta ${data.nomor} sudah digunakan oleh peserta lain.`, 'error');
        return;
      }
      const updated = [...participants, data];
      saveParticipantsToStateAndStorage(updated);
      triggerToast('Peserta baru berhasil ditambahkan!');
    }
    setEditingParticipant(null);
  };

  const handleDeleteParticipant = (id: string, name: string) => {
    showAlert('Hapus Peserta?', `Apakah Anda yakin ingin menghapus peserta ${name}? Semua nilai dari juri untuk peserta ini juga akan ikut terhapus.`, 'confirm', () => {
      const filteredP = participants.filter(p => p.id !== id);
      const filteredR = ratings.filter(r => r.pesertaId !== id);
      saveParticipantsToStateAndStorage(filteredP);
      saveRatingsToStateAndStorage(filteredR);
      triggerToast('Peserta berhasil dihapus.', 'info');
    });
  };

  // --- CRUD JUDGES METHODS ---
  const handleSaveJudge = (data: any) => {
    if (editingJudge) {
      const updated = judges.map(j => (j.id === data.id ? data : j));
      saveJudgesToStateAndStorage(updated);
      triggerToast('Data juri berhasil diubah!');
    } else {
      // Check duplicate username
      if (judges.some(j => j.username.toLowerCase() === data.username.toLowerCase()) || data.username.toLowerCase() === 'admin') {
        showAlert('Username Terpakai', `Username "${data.username}" sudah digunakan.`, 'error');
        return;
      }
      const updated = [...judges, data];
      saveJudgesToStateAndStorage(updated);
      triggerToast('Juri baru berhasil didaftarkan!');
    }
    setEditingJudge(null);
  };

  const handleDeleteJudge = (id: string, name: string) => {
    showAlert('Hapus Juri?', `Apakah Anda yakin ingin menghapus Juri "${name}"? Seluruh nilai yang diberikan oleh juri ini juga akan dihapus.`, 'confirm', () => {
      const filteredJ = judges.filter(j => j.id !== id);
      const filteredR = ratings.filter(r => r.juriId !== id);
      saveJudgesToStateAndStorage(filteredJ);
      saveRatingsToStateAndStorage(filteredR);
      triggerToast('Juri berhasil dihapus.', 'info');
    });
  };

  // --- RATINGS SUBMISSIONS ---
  const handleSaveRating = ({ ratingData, andNext }: { ratingData: any; andNext: boolean }) => {
    // Check if rating exists for this participant-juri pair
    const existIdx = ratings.findIndex(
      r => r.pesertaId === ratingData.pesertaId && r.juriId === ratingData.juriId
    );

    let updatedRatings = [...ratings];
    if (existIdx >= 0) {
      updatedRatings[existIdx] = ratingData;
    } else {
      updatedRatings.push(ratingData);
    }

    saveRatingsToStateAndStorage(updatedRatings);
    triggerToast('Nilai berhasil disimpan!', 'success');

    if (andNext) {
      // Find the next unrated participant for this juri
      const unrated = participants.filter(p => {
        const hasRated = updatedRatings.some(r => r.pesertaId === p.id && r.juriId === loggedInUser.id);
        return !hasRated && p.id !== ratingData.pesertaId;
      });

      if (unrated.length > 0) {
        setSelectedScoringParticipant(unrated[0]);
        triggerToast(`Beralih ke peserta berikutnya: ${unrated[0].nama}`, 'info');
      } else {
        setSelectedScoringParticipant(null);
        showAlert('Selesai!', 'Hebat! Anda telah menyelesaikan penilaian untuk semua peserta yang terdaftar.', 'success');
      }
    } else {
      setSelectedScoringParticipant(null);
    }
  };

  // Reset all ratings (Admin feature)
  const handleResetAllRatings = () => {
    showAlert('Atur Ulang Nilai?', 'PERINGATAN: Tindakan ini akan menghapus seluruh data nilai yang telah dimasukkan oleh semua Juri. Data tidak dapat dipulihkan!', 'confirm', () => {
      saveRatingsToStateAndStorage([]);
      triggerToast('Seluruh nilai berhasil dikosongkan.', 'info');
    });
  };

  // --- STATS CALCULATOR ---
  const totalParticipants = participants.length;
  const totalJudges = judges.length;

  // Calculate distinct participants that have been rated by at least one judge
  const ratedCount = participants.filter(p => ratings.some(r => r.pesertaId === p.id)).length;
  const unratedCount = totalParticipants - ratedCount;

  // Compute highest / lowest scores
  const allParticipantTotals = participants.map(p => {
    const pRatings = ratings.filter(r => r.pesertaId === p.id);
    if (pRatings.length === 0) return 0;
    return pRatings.reduce((sum, r) => sum + parseFloat(r.nilaiTotal || '0'), 0) / pRatings.length;
  }).filter(score => score > 0);

  const highestScore = allParticipantTotals.length > 0 ? Math.max(...allParticipantTotals).toFixed(2) : '0.00';
  const lowestScore = allParticipantTotals.length > 0 ? Math.min(...allParticipantTotals).toFixed(2) : '0.00';
  const averageScore = allParticipantTotals.length > 0 
    ? (allParticipantTotals.reduce((sum, val) => sum + val, 0) / allParticipantTotals.length).toFixed(2) 
    : '0.00';

  // Excel template exports
  const exportParticipantsExcel = () => {
    const headers = ['Nomor', 'Nama Lengkap', 'Jenis Kelamin (L/P)', 'Sekolah', 'Kecamatan', 'Cabang Lomba', 'Guru Pendamping'];
    const exportData = participants.map(p => ({
      nomor: p.nomor,
      nama: p.nama,
      gender: p.gender,
      sekolah: p.sekolah,
      kecamatan: p.kecamatan || '',
      cabang: p.cabangLomba,
      pendamping: p.pendamping || '',
    }));
    exportToCSV(exportData, `Daftar_Peserta_FTBI_2026_${settings.kecamatan}`, headers);
  };

  const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;

      try {
        const imported = parseCSV(text);
        if (imported.length === 0) {
          showAlert('Gagal Impor', 'Format file CSV tidak valid atau kosong. Harap gunakan template ekspor sebagai acuan.', 'error');
          return;
        }

        // Format to correct schema
        const formatted = imported.map((item: any, idx) => ({
          id: `PST-IMP-${Date.now()}-${idx}`,
          nomor: item.nomor || String(100 + idx),
          nama: item.nama || 'Tanpa Nama',
          gender: item.gender === 'P' || item.gender === 'Perempuan' ? 'P' : 'L',
          sekolah: item.sekolah || 'Sekolah Baru',
          kecamatan: item.kecamatan || settings.kecamatan,
          cabangLomba: item.cabangLomba || 'Maca jeung Nulis Aksara Sunda',
          pendamping: item.pendamping || '',
        }));

        const merged = [...participants];
        let addedCount = 0;
        formatted.forEach(f => {
          if (!merged.some(m => m.nomor === f.nomor)) {
            merged.push(f);
            addedCount++;
          }
        });

        saveParticipantsToStateAndStorage(merged);
        showAlert('Impor Berhasil', `Berhasil memasukkan ${addedCount} data peserta baru dari file CSV/Excel!`, 'success');
      } catch (err) {
        showAlert('Gagal Impor', 'Terjadi kesalahan saat mengolah file. Pastikan dokumen berformat CSV teks biasa.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const exportAllScoresExcel = () => {
    if (ratings.length === 0) {
      showAlert('Klaim Gagal', 'Belum ada data nilai yang diinputkan oleh juri.', 'warning');
      return;
    }
    const headers = ['Nomor', 'Nama Lengkap', 'Sekolah', 'Nama Juri', 'Maca 1', 'Maca 2', 'Maca 3', 'Tulis 1', 'Tulis 2', 'Tulis 3', 'Vokal', 'Penghayatan', 'Penampilan', 'Nilai Akhir', 'Waktu Penginputan'];
    const exportData = ratings.map(r => {
      const p = participants.find(part => part.id === r.pesertaId) || {};
      return {
        nomor: p.nomor || '',
        nama: p.nama || '',
        sekolah: p.sekolah || '',
        juri: r.juriNama,
        m1: r.maca1 || '',
        m2: r.maca2 || '',
        m3: r.maca3 || '',
        t1: r.tulis1 || '',
        t2: r.tulis2 || '',
        t3: r.tulis3 || '',
        v: r.vokal || '',
        pe: r.penghayatan || '',
        pn: r.penampilan || '',
        total: r.nilaiTotal?.toFixed(2) || '',
        waktu: r.updatedAt ? new Date(r.updatedAt).toLocaleString('id-ID') : '',
      };
    });
    exportToExcel(exportData, `Rekap_Nilai_Juri_FTBI_2026_${settings.kecamatan}`, headers);
  };

  const handleBackupDatabase = () => {
    try {
      const backupData = {
        participants,
        judges,
        ratings,
        settings,
        sheetsUrl,
        backupTime: new Date().toISOString(),
        version: "FTBI_2026_v1.0"
      };
      
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupData, null, 2)
      )}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", jsonString);
      
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadAnchor.setAttribute("download", `Backup_DB_FTBI_2026_${settings.kecamatan}_${dateStr}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
      
      triggerToast('Database berhasil diekspor/cadangkan!', 'success');
    } catch (error) {
      showAlert('Gagal Cadangkan', 'Terjadi kesalahan saat mengekspor database.', 'error');
    }
  };

  const handleRestoreDatabase = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const backup = JSON.parse(text);

        // Simple validation
        if (!backup.participants || !backup.judges || !backup.ratings) {
          showAlert('Gagal Memulihkan', 'Format file cadangan tidak valid. Struktur data utama tidak ditemukan.', 'error');
          return;
        }

        // Restore to states
        setParticipants(backup.participants);
        setJudges(backup.judges);
        setRatings(backup.ratings);
        if (backup.settings) setSettings(backup.settings);
        if (backup.sheetsUrl !== undefined) setSheetsUrl(backup.sheetsUrl);

        // Restore to localStorage
        localStorage.setItem('ftbi_participants', JSON.stringify(backup.participants));
        localStorage.setItem('ftbi_judges', JSON.stringify(backup.judges));
        localStorage.setItem('ftbi_ratings', JSON.stringify(backup.ratings));
        if (backup.settings) localStorage.setItem('ftbi_settings', JSON.stringify(backup.settings));
        if (backup.sheetsUrl !== undefined) localStorage.setItem('ftbi_sheets_url', backup.sheetsUrl);

        showAlert('Pemulihan Berhasil', 'Database lokal berhasil dipulihkan dari berkas cadangan!', 'success');
      } catch (err) {
        showAlert('Gagal Memulihkan', 'File tidak dapat dibaca atau rusak.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const copyAppsScriptCodeToClipboard = () => {
    navigator.clipboard.writeText(googleAppsScriptCode);
    setCopyStatus(true);
    triggerToast('Kode disalin ke papan klip!', 'success');
    setTimeout(() => setCopyStatus(false), 2000);
  };

  // Filter and search lists
  const filteredParticipants = participants.filter(p => {
    const s = searchTerm.toLowerCase();
    return (
      p.nama.toLowerCase().includes(s) ||
      p.sekolah.toLowerCase().includes(s) ||
      p.nomor.includes(s)
    );
  });

  const getParticipantRatingsSummary = (pId: string) => {
    const pRatings = ratings.filter(r => r.pesertaId === pId);
    if (pRatings.length === 0) return { status: 'Belum Dinilai', avg: '-' };
    const avg = pRatings.reduce((sum, r) => sum + parseFloat(r.nilaiTotal || '0'), 0) / pRatings.length;
    
    // Marked as fully rated if rated by all registered judges
    const isFullyRated = pRatings.length >= judges.length;
    return {
      status: isFullyRated ? 'Sudah Dinilai' : `Dinilai ${pRatings.length}/${judges.length} Juri`,
      avg: avg.toFixed(2),
      rawAvg: avg,
    };
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none overflow-x-hidden">
      
      {/* GLOBAL BACKGROUND TEXTURE FOR INDONESIAN/SUNDANESE TOUCH */}
      <div className="absolute inset-0 bg-repeat opacity-[0.015] pointer-events-none batik-bg" />

      {/* CUSTOM MODAL NOTIFIER */}
      <CustomDialog
        isOpen={dialog.isOpen}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        onConfirm={dialog.onConfirm}
        onClose={() => setDialog({ ...dialog, isOpen: false })}
      />

      {/* --- LOGIN PAGE --- */}
      {!loggedInUser ? (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-slate-900 via-indigo-950 to-blue-900 p-4 relative">
          <div className="absolute inset-0 opacity-10 pointer-events-none batik-bg" />
          
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-yellow-500/40 p-8 space-y-6 relative overflow-hidden"
          >
            {/* Cultural Golden Ornament Corner */}
            <div className="absolute top-0 right-0 bg-yellow-500 text-slate-900 text-[10px] font-bold py-1 px-4 rounded-bl-xl tracking-wider font-mono">
              FTBI 2026
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight font-serif leading-none">
                Aplikasi Juri Penilaian
              </h2>
              <h1 className="text-2xl font-black text-blue-900 font-serif leading-tight">
                FTBI SD TAHUN 2026
              </h1>
              <p className="text-xs font-semibold text-amber-600 tracking-wider uppercase">
                Festival Tunas Bahasa Ibu • Tingkat Kecamatan
              </p>
              <p className="text-[11px] text-slate-400 font-medium">
                Maca jeung Nulis Aksara Sunda
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm text-slate-600">
              {loginError && (
                <div className="p-3 bg-rose-50 border border-rose-500/10 text-rose-600 text-xs font-semibold rounded-lg text-center">
                  {loginError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">Nama Pengguna (Username)</label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan username"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-250 bg-slate-50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">Kata Sandi (Password)</label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-250 bg-slate-50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Peran Pengguna</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setLoginForm({ ...loginForm, role: 'Juri' })}
                    className={`py-2.5 px-4 text-center rounded-xl font-bold border border-solid transition-all cursor-pointer ${
                      loginForm.role === 'Juri'
                        ? 'bg-blue-900 text-white border-blue-900 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Dewan Juri
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginForm({ ...loginForm, role: 'Admin' })}
                    className={`py-2.5 px-4 text-center rounded-xl font-bold border border-solid transition-all cursor-pointer ${
                      loginForm.role === 'Admin'
                        ? 'bg-blue-900 text-white border-blue-900 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Administrator
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-extrabold rounded-xl shadow-lg transition-all cursor-pointer uppercase tracking-wider text-xs border border-transparent mt-2"
              >
                Masuk ke Aplikasi
              </button>
            </form>

            <div className="text-center text-[10px] text-slate-400">
              © 2026 Aplikasi Juri FTBI • Dikembangkan Secara Profesional
            </div>
          </motion.div>
        </div>
      ) : (
        /* --- APPLICATION DASHBOARD WRAPPER --- */
        <div className="flex-1 flex overflow-hidden min-h-screen relative">
          
          {/* TOAST SYSTEM */}
          {toast && (
            <div className="fixed top-5 right-5 z-[100] bg-slate-900 text-white border-l-4 border-yellow-500 rounded-lg p-3.5 shadow-2xl flex items-center gap-3 animate-bounce">
              <CheckCircle className="w-5 h-5 text-yellow-500 shrink-0" />
              <span className="text-xs font-bold">{toast.message}</span>
            </div>
          )}

          {/* SIDEBAR NAVIGATION */}
          <aside className={`bg-blue-900 text-white w-64 flex flex-col justify-between shrink-0 transition-all border-r border-blue-950 shadow-xl ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-64 absolute z-30 h-full'
          } md:relative md:translate-x-0`}>
            
            <div className="flex-1 flex flex-col justify-between">
              <div>
                {/* Brand Sidebar Header */}
                <div className="bg-blue-950 text-white px-6 py-5 border-b border-blue-800 flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-400 rounded-lg flex items-center justify-center text-blue-900 font-bold text-xl shadow-inner shrink-0">
                    <Award className="w-6 h-6 text-blue-900" />
                  </div>
                  <div>
                    <h3 className="font-serif font-black text-sm tracking-wide uppercase">FTBI JURI SD</h3>
                    <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest mt-0.5">KEC. {settings.kecamatan.toUpperCase()}</p>
                  </div>
                </div>

                {/* Logged in info */}
                <div className="bg-blue-950/40 p-4 border-b border-blue-800 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-500 border-2 border-white flex items-center justify-center font-bold text-slate-900 shadow-md">
                      {loggedInUser.nama[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white truncate">{loggedInUser.nama}</p>
                      <p className="text-[10px] text-blue-300 font-bold">{loggedInUser.peran}</p>
                    </div>
                  </div>
                </div>

                {/* Navigation Menu */}
                <nav className="p-4 space-y-1.5 text-sm">
                  <button
                    onClick={() => { setCurrentView('dasbor'); setSelectedScoringParticipant(null); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer font-semibold ${
                      currentView === 'dasbor' ? 'bg-blue-800 text-amber-400 shadow-md' : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dasbor
                  </button>

                  {/* Restrict Participant & Judge CRUD to Admin Only */}
                  {loggedInUser.peran === 'Admin' ? (
                    <>
                      <button
                        onClick={() => { setCurrentView('peserta'); setSelectedScoringParticipant(null); }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer font-semibold ${
                          currentView === 'peserta' ? 'bg-blue-800 text-amber-400 shadow-md' : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                        }`}
                      >
                        <Users className="w-4 h-4" />
                        Data Peserta
                      </button>

                      <button
                        onClick={() => { setCurrentView('juri'); setSelectedScoringParticipant(null); }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer font-semibold ${
                          currentView === 'juri' ? 'bg-blue-800 text-amber-400 shadow-md' : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                        }`}
                      >
                        <Shield className="w-4 h-4" />
                        Data Juri
                      </button>
                    </>
                  ) : null}

                  {/* Accessible to Juri & Admin */}
                  <button
                    onClick={() => { setCurrentView('penilaian'); setSelectedScoringParticipant(null); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer font-semibold ${
                      currentView === 'penilaian' ? 'bg-blue-800 text-amber-400 shadow-md' : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    Input Penilaian
                  </button>

                  <button
                    onClick={() => { setCurrentView('rekap'); setSelectedScoringParticipant(null); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer font-semibold ${
                      currentView === 'rekap' ? 'bg-blue-800 text-amber-400 shadow-md' : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    Rekap Nilai
                  </button>

                  <button
                    onClick={() => { setCurrentView('peringkat'); setSelectedScoringParticipant(null); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer font-semibold ${
                      currentView === 'peringkat' ? 'bg-blue-800 text-amber-400 shadow-md' : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    Daftar Peringkat
                  </button>

                  {loggedInUser.peran === 'Admin' ? (
                    <button
                      onClick={() => { setCurrentView('pengaturan'); setSelectedScoringParticipant(null); }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer font-semibold ${
                        currentView === 'pengaturan' ? 'bg-blue-800 text-amber-400 shadow-md' : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                      Pengaturan
                    </button>
                  ) : null}
                </nav>
              </div>

              {/* Logout Button in sidebar footer */}
              <div className="p-4 border-t border-blue-800">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-blue-200 hover:text-white hover:bg-blue-800/60 transition-all cursor-pointer font-semibold text-xs uppercase tracking-wider"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar / Logout
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN PAGE CONTAINER */}
          <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-slate-50 relative bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]">
            
            {/* TOP BAR / HEADER */}
            <header className="no-print bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-xs sticky top-0 z-20">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-1.5 text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer md:hidden animate-fade-in"
                >
                  <Menu className="w-4 h-4" />
                </button>
                
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <span>🏠</span>
                    <span>/</span>
                    <span className="text-blue-900 font-black">
                      {currentView === 'dasbor' && 'Dasbor'}
                      {currentView === 'peserta' && 'Data Peserta'}
                      {currentView === 'juri' && 'Data Juri'}
                      {currentView === 'penilaian' && 'Penilaian'}
                      {currentView === 'rekap' && 'Rekap Nilai'}
                      {currentView === 'peringkat' && 'Peringkat'}
                      {currentView === 'pengaturan' && 'Pengaturan'}
                    </span>
                  </div>
                  <h1 className="text-sm font-black text-slate-800 uppercase tracking-tight leading-none mt-1">
                    {currentView === 'dasbor' && 'Dasbor Analitik Lomba'}
                    {currentView === 'peserta' && 'Data Peserta Lomba'}
                    {currentView === 'juri' && 'Data Juri Penilai'}
                    {currentView === 'penilaian' && (selectedScoringParticipant ? 'Formulir Penilaian' : 'Daftar Penilaian Juri')}
                    {currentView === 'rekap' && 'Rekapitulasi Nilai Akhir'}
                    {currentView === 'peringkat' && 'Klasemen Peringkat Juara'}
                    {currentView === 'pengaturan' && 'Pengaturan Acara & Database'}
                  </h1>
                </div>
              </div>

              {/* Action sync and status badge on header */}
              <div className="flex items-center gap-4 md:gap-5">
                <div className="hidden sm:block text-right">
                  <p className="text-[9px] uppercase tracking-wider text-slate-400 font-black">Status Database</p>
                  {sheetsUrl ? (
                    <p className="text-[11px] text-green-600 font-extrabold flex items-center justify-end gap-1 mt-0.5">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Google Sheets Connected
                    </p>
                  ) : (
                    <p className="text-[11px] text-amber-600 font-extrabold flex items-center justify-end gap-1 mt-0.5">
                      <span className="w-2 h-2 bg-amber-500 rounded-full"></span> Offline Local Storage
                    </p>
                  )}
                </div>

                {sheetsUrl && (
                  <>
                    <div className="hidden sm:block h-8 w-px bg-slate-200"></div>
                    <button
                      onClick={syncWithGoogleSheets}
                      disabled={syncing}
                      className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-lg text-xs shadow-md transition-all cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                      {syncing ? 'Menyinkronkan...' : 'Sinkronisasi Data'}
                    </button>
                  </>
                )}
              </div>
            </header>

            {/* CONTENT INNER WRAPPER */}
            <div className="p-6 md:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6">
              
              {/* === VIEW 1: DASHBOARD VIEW === */}
              {currentView === 'dasbor' && (
                <div className="space-y-6">
                  
                  {/* Festival banner info */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative overflow-hidden">
                    <div className="space-y-1.5 z-10 max-w-xl">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                        INFO ACARA
                      </span>
                      <h2 className="text-lg font-black text-slate-800 leading-tight">{settings.namaAcara}</h2>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" /> Kecamatan {settings.kecamatan}, Kabupaten {settings.kabupaten}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Pelaksanaan: {settings.tanggal} (Tempat: {settings.tempat})</span>
                      </div>
                    </div>
                    <div className="z-10 flex gap-2">
                      <button
                        onClick={() => setPrintOverlay('berita-acara')}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors shadow-xs"
                      >
                        <FileText className="w-4 h-4" />
                        Berita Acara
                      </button>
                    </div>
                  </div>

                  {/* STATISTICAL ROW CARDS */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
                    <div className="bg-white border-l-4 border-blue-600 rounded-xl shadow-sm p-5 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Peserta</p>
                        <h3 className="text-2xl font-black text-slate-800 font-mono">{totalParticipants}</h3>
                        <div className="text-[10px] text-slate-500 mt-1">Siswa Terdaftar</div>
                      </div>
                      <div className="text-3xl opacity-20">👥</div>
                    </div>

                    <div className="bg-white border-l-4 border-amber-500 rounded-xl shadow-sm p-5 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sudah Dinilai</p>
                        <h3 className="text-2xl font-black text-slate-800 font-mono">{ratedCount}</h3>
                        <div className="text-[10px] text-slate-500 mt-1">{totalParticipants - ratedCount} Belum Dinilai</div>
                      </div>
                      <div className="text-3xl opacity-20">✅</div>
                    </div>

                    <div className="bg-white border-l-4 border-emerald-500 rounded-xl shadow-sm p-5 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nilai Rata-rata</p>
                        <h3 className="text-2xl font-black text-emerald-600 font-mono">{averageScore}</h3>
                        <div className="text-[10px] text-slate-500 mt-1">Poin Kumulatif</div>
                      </div>
                      <div className="text-3xl opacity-20">📈</div>
                    </div>

                    <div className="bg-white border-l-4 border-indigo-600 rounded-xl shadow-sm p-5 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Skor Ekstrem</p>
                        <div className="flex items-baseline gap-2 font-mono mt-0.5">
                          <span className="text-xl font-extrabold text-indigo-700">{highestScore}</span>
                          <span className="text-xs text-slate-350">/</span>
                          <span className="text-sm font-semibold text-slate-500">{lowestScore}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1">Tertinggi / Terendah</div>
                      </div>
                      <div className="text-3xl opacity-20">🏆</div>
                    </div>
                  </div>

                  {/* Visual charts rendered dynamically */}
                  <AnalyticsCharts
                    participants={participants}
                    ratings={ratings}
                    judgesCount={totalJudges}
                  />
                </div>
              )}

              {/* === VIEW 2: PARTICIPANTS VIEW === */}
              {currentView === 'peserta' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
                    {/* Search & Inputs */}
                    <div className="flex items-center gap-2 flex-1 max-w-md">
                      <div className="relative w-full">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          placeholder="Cari peserta berdasarkan nama, sekolah..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 bg-slate-50 rounded-lg outline-none focus:border-blue-500 transition-all font-medium"
                        />
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => { setEditingParticipant(null); setParticipantModalOpen(true); }}
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs cursor-pointer transition-colors shadow-xs"
                      >
                        <Plus className="w-4 h-4" />
                        Tambah Peserta
                      </button>

                      <button
                        onClick={exportParticipantsExcel}
                        className="flex items-center gap-1 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-lg text-xs cursor-pointer transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Ekspor Excel
                      </button>

                      <label className="flex items-center gap-1 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-lg text-xs cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        Impor Excel
                        <input
                          type="file"
                          accept=".csv"
                          onChange={handleExcelImport}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Participants Table List */}
                  <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm text-slate-600">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-150 text-slate-400 font-bold text-xs uppercase">
                            <th className="py-3 px-4 text-center">No</th>
                            <th className="py-3 px-4">Nama Lengkap</th>
                            <th className="py-3 px-4 text-center">JK</th>
                            <th className="py-3 px-4">Asal Sekolah</th>
                            <th className="py-3 px-4">Guru Pendamping</th>
                            <th className="py-3 px-4 text-center">Status</th>
                            <th className="py-3 px-4 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {filteredParticipants.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="text-center py-10 text-slate-400 italic">
                                Tidak ada data peserta yang cocok.
                              </td>
                            </tr>
                          ) : (
                            filteredParticipants.map((p, idx) => {
                              const stats = getParticipantRatingsSummary(p.id);
                              return (
                                <tr key={p.id} className="hover:bg-slate-50/50">
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-800">{p.nomor}</td>
                                  <td className="py-3.5 px-4 text-slate-900 font-bold">{p.nama}</td>
                                  <td className="py-3.5 px-4 text-center">
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      p.gender === 'L' ? 'bg-blue-50 text-blue-600' : 'bg-pink-50 text-pink-600'
                                    }`}>
                                      {p.gender}
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-4 text-slate-700">{p.sekolah}</td>
                                  <td className="py-3.5 px-4 text-slate-500">{p.pendamping || '-'}</td>
                                  <td className="py-3.5 px-4 text-center">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      stats.status === 'Sudah Dinilai' 
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' 
                                        : 'bg-amber-50 text-amber-700 border border-amber-200/50'
                                    }`}>
                                      {stats.status}
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-4 text-right space-x-1">
                                    <button
                                      onClick={() => { setEditingParticipant(p); setParticipantModalOpen(true); }}
                                      className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-md cursor-pointer transition-colors"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteParticipant(p.id, p.nama)}
                                      className="p-1 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-md cursor-pointer transition-colors"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <ParticipantForm
                    key={editingParticipant ? editingParticipant.id : 'new-participant'}
                    isOpen={participantModalOpen}
                    onClose={() => setParticipantModalOpen(false)}
                    onSave={handleSaveParticipant}
                    editingParticipant={editingParticipant}
                  />
                </div>
              )}

              {/* === VIEW 3: JUDGES VIEW === */}
              {currentView === 'juri' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
                    <p className="text-xs text-slate-500 font-semibold uppercase">Kelola Akun Dewan Juri FTBI</p>
                    <button
                      onClick={() => { setEditingJudge(null); setJudgeModalOpen(true); }}
                      className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs cursor-pointer transition-colors shadow-xs"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah Juri Baru
                    </button>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
                    <table className="w-full border-collapse text-left text-sm text-slate-600">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-slate-400 font-bold text-xs uppercase">
                          <th className="py-3 px-4">Nama Dewan Juri</th>
                          <th className="py-3 px-4">NIP</th>
                          <th className="py-3 px-4">Asal Instansi</th>
                          <th className="py-3 px-4">No. HP</th>
                          <th className="py-3 px-4">Kredensial Login</th>
                          <th className="py-3 px-4 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {judges.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-10 text-slate-400 italic">
                              Belum ada Juri yang terdaftar.
                            </td>
                          </tr>
                        ) : (
                          judges.map((j) => (
                            <tr key={j.id} className="hover:bg-slate-50/50">
                              <td className="py-3.5 px-4 text-slate-900 font-extrabold">{j.nama}</td>
                              <td className="py-3.5 px-4 font-mono text-xs">{j.nip || '-'}</td>
                              <td className="py-3.5 px-4 text-slate-600">{j.instansi || '-'}</td>
                              <td className="py-3.5 px-4 text-slate-500">{j.hp || '-'}</td>
                              <td className="py-3.5 px-4 font-mono text-xs text-blue-600">
                                User: <span className="font-bold">{j.username}</span> | Pass: <span className="font-semibold">{j.password}</span>
                              </td>
                              <td className="py-3.5 px-4 text-right space-x-1">
                                <button
                                  onClick={() => { setEditingJudge(j); setJudgeModalOpen(true); }}
                                  className="p-1 text-slate-500 hover:text-amber-600 hover:bg-slate-100 rounded-md cursor-pointer transition-colors"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteJudge(j.id, j.nama)}
                                  className="p-1 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-md cursor-pointer transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <JudgeForm
                    key={editingJudge ? editingJudge.id : 'new-judge'}
                    isOpen={judgeModalOpen}
                    onClose={() => setJudgeModalOpen(false)}
                    onSave={handleSaveJudge}
                    editingJudge={editingJudge}
                  />
                </div>
              )}

              {/* === VIEW 4: SCORING / PENILAIAN WORKSPACE === */}
              {currentView === 'penilaian' && (() => {
                if (selectedScoringParticipant) {
                  // Find if juri has already scored this participant
                  const savedRating = ratings.find(
                    r => r.pesertaId === selectedScoringParticipant.id && r.juriId === loggedInUser.id
                  );

                  return (
                    <ScoringCard
                      key={selectedScoringParticipant.id}
                      participant={selectedScoringParticipant}
                      currentJuri={loggedInUser}
                      savedRating={savedRating}
                      modePenilaian={settings.modePenilaian as any}
                      onSaveRating={handleSaveRating}
                      onBack={() => setSelectedScoringParticipant(null)}
                      onShowAlert={showAlert}
                    />
                  );
                }

                return (
                  <div className="space-y-4">
                    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Lembar Penilaian Digital Lomba</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Pilih salah satu peserta di bawah untuk mengisi atau memperbarui perolehan nilai mereka.</p>
                      </div>
                      
                      {/* Search box for scoring */}
                      <input
                        type="text"
                        placeholder="Cari peserta untuk dinilai..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="px-4 py-2 text-xs border border-slate-200 bg-slate-50 rounded-lg outline-none focus:border-blue-500 transition-all font-medium max-w-xs w-full"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {participants
                        .filter(p => {
                          const s = searchTerm.toLowerCase();
                          return p.nama.toLowerCase().includes(s) || p.sekolah.toLowerCase().includes(s) || p.nomor.includes(s);
                        })
                        .map(p => {
                          // Find current judge score
                          const rating = ratings.find(r => r.pesertaId === p.id && r.juriId === loggedInUser.id);
                          const isRated = !!rating;

                          return (
                            <div
                              key={p.id}
                              className={`bg-white rounded-xl border shadow-xs p-5 flex flex-col justify-between space-y-4 relative overflow-hidden ${
                                isRated ? 'border-emerald-200 bg-emerald-50/10' : 'border-slate-100'
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex justify-between items-start">
                                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-800">
                                    NO. {p.nomor}
                                  </span>
                                  {isRated ? (
                                    <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/50">
                                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                                      Sudah Dinilai
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-amber-700 font-extrabold bg-amber-50 px-2 py-0.5 rounded border border-amber-200/50">
                                      Belum Dinilai
                                    </span>
                                  )}
                                </div>

                                <div>
                                  <h4 className="font-bold text-slate-800 text-sm truncate">{p.nama}</h4>
                                  <p className="text-xs text-slate-500 truncate">{p.sekolah}</p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                                {isRated ? (
                                  <div className="text-left">
                                    <span className="text-[9px] font-bold text-slate-400 block">NILAI ANDA</span>
                                    <span className="font-mono text-base font-extrabold text-emerald-700">
                                      {rating.nilaiTotal.toFixed(2)}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400 italic">Nilai kosong</span>
                                )}

                                <button
                                  onClick={() => setSelectedScoringParticipant(p)}
                                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                                    isRated 
                                      ? 'border border-slate-200 text-slate-600 bg-white hover:bg-slate-50' 
                                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                                  }`}
                                >
                                  {isRated ? 'Ubah Nilai' : 'Input Nilai'}
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                );
              })()}

              {/* === VIEW 5: REKAPITULASI NILAI TABLE === */}
              {currentView === 'rekap' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Master Rekapitulasi Penilaian Seluruh Juri</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Berikut adalah daftar lengkap nilai gabungan dari seluruh dewan juri yang bertugas.</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={exportAllScoresExcel}
                        className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-lg text-xs cursor-pointer transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Unduh Excel
                      </button>

                      {loggedInUser.peran === 'Admin' && (
                        <button
                          onClick={handleResetAllRatings}
                          className="flex items-center gap-1.5 px-3 py-1.5 border border-rose-200 hover:bg-rose-50 text-rose-600 font-bold rounded-lg text-xs cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Atur Ulang Nilai
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm text-slate-600">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-150 text-slate-400 font-bold text-xs uppercase">
                            <th className="py-3 px-4 text-center">No</th>
                            <th className="py-3 px-4">Nama Lengkap Peserta</th>
                            <th className="py-3 px-4">Sekolah</th>
                            
                            {/* Columns for each registered judge */}
                            {judges.map(juri => (
                              <th key={juri.id} className="py-3 px-4 text-center font-semibold text-slate-700">
                                {juri.nama.split(',')[0]} {/* Short name */}
                              </th>
                            ))}

                            <th className="py-3 px-4 text-right font-bold text-slate-800">Rata-rata Akhir</th>
                            <th className="py-3 px-4 text-center">Status Lomba</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {participants.map(p => {
                            const stats = getParticipantRatingsSummary(p.id);
                            return (
                              <tr key={p.id} className="hover:bg-slate-50/50">
                                <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-800">{p.nomor}</td>
                                <td className="py-3.5 px-4 text-slate-900 font-bold">{p.nama}</td>
                                <td className="py-3.5 px-4 text-slate-600">{p.sekolah}</td>
                                
                                {/* Values for each judge */}
                                {judges.map(juri => {
                                  const r = ratings.find(rat => rat.pesertaId === p.id && rat.juriId === juri.id);
                                  return (
                                    <td key={juri.id} className="py-3.5 px-4 text-center font-mono text-slate-500 text-xs">
                                      {r ? r.nilaiTotal.toFixed(2) : '-'}
                                    </td>
                                  );
                                })}

                                <td className="py-3.5 px-4 text-right font-mono font-black text-base text-blue-700">
                                  {stats.avg}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    stats.status === 'Sudah Dinilai' 
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                                  }`}>
                                    {stats.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* === VIEW 6: AUTOMATIC RANKINGS VIEW === */}
              {currentView === 'peringkat' && (() => {
                // Calculate ranking details for all participants
                const ranked = participants.map(p => {
                  const pRatings = ratings.filter(r => r.pesertaId === p.id);
                  if (pRatings.length === 0) {
                    return { ...p, score: 0, scoreMaca: 0, scoreTulis: 0, scoreTiga: 0 };
                  }
                  
                  const scoreMaca = pRatings.reduce((sum, r) => sum + parseFloat(r.nilaiMaca || '0'), 0) / pRatings.length;
                  const scoreTulis = pRatings.reduce((sum, r) => sum + parseFloat(r.nilaiTulis || '0'), 0) / pRatings.length;
                  const scoreTiga = pRatings.reduce((sum, r) => {
                    const r3 = r.tulis3 || r.penampilan || 0;
                    return sum + parseFloat(String(r3));
                  }, 0) / pRatings.length;
                  
                  const avgScore = pRatings.reduce((sum, r) => sum + parseFloat(r.nilaiTotal || '0'), 0) / pRatings.length;
                  
                  return {
                    ...p,
                    score: avgScore,
                    scoreMaca,  // Maps to "Nilai Bahasa"
                    scoreTulis, // Maps to "Nilai Isi"
                    scoreTiga,  // Maps to "Nilai Penampilan"
                  };
                }).sort((a, b) => {
                  // Cascade rules:
                  if (b.score !== a.score) return b.score - a.score; // 1. Nilai Akhir
                  if (b.scoreMaca !== a.scoreMaca) return b.scoreMaca - a.scoreMaca; // 2. Nilai Bahasa
                  if (b.scoreTulis !== a.scoreTulis) return b.scoreTulis - a.scoreTulis; // 3. Nilai Isi
                  if (b.scoreTiga !== a.scoreTiga) return b.scoreTiga - a.scoreTiga; // 4. Nilai Penampilan
                  return parseInt(a.nomor) - parseInt(b.nomor); // 5. Nomor peserta lebih kecil
                });

                const getWinnerBadgeClass = (idx: number) => {
                  if (idx === 0) return 'bg-amber-100 text-amber-700 border border-amber-200';
                  if (idx === 1) return 'bg-slate-150 text-slate-700 border border-slate-300';
                  if (idx === 2) return 'bg-orange-100 text-orange-700 border border-orange-200';
                  return 'bg-blue-50 text-blue-800 border border-blue-100';
                };

                const getWinnerLabel = (idx: number) => {
                  const titles = ['Juara I (Emas)', 'Juara II (Perak)', 'Juara III (Perunggu)', 'Juara Harapan I', 'Juara Harapan II', 'Juara Harapan III'];
                  return titles[idx] || `Peringkat ${idx + 1}`;
                };

                return (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Daftar Peringkat Kejuaraan Otomatis</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Klasemen penentuan pemenang dihitung presisi berdasarkan seluruh aturan pemecah seri (tie-breaker).</p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setPrintOverlay('berita-acara')}
                          className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors"
                        >
                          <FileText className="w-4 h-4" />
                          Cetak Berita Acara
                        </button>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm text-slate-600">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-150 text-slate-400 font-bold text-xs uppercase">
                              <th className="py-3 px-4 text-center">Rank</th>
                              <th className="py-3 px-4 text-center font-mono">No. Peserta</th>
                              <th className="py-3 px-4">Nama Lengkap</th>
                              <th className="py-3 px-4">Asal Sekolah</th>
                              
                              {/* Tie-Breaker Breakdown columns */}
                              <th className="py-3 px-4 text-center">Nilai Bahasa (Maca)</th>
                              <th className="py-3 px-4 text-center">Nilai Isi (Tulis)</th>
                              <th className="py-3 px-4 text-center">Nilai Penampilan</th>
                              
                              <th className="py-3 px-4 text-right font-bold text-slate-900">Nilai Akhir</th>
                              <th className="py-3 px-4 text-center">Piagam</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {ranked.map((p, idx) => (
                              <tr key={p.id} className={`hover:bg-slate-50/50 ${idx < 3 ? 'bg-amber-500/[0.02]' : ''}`}>
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black ${getWinnerBadgeClass(idx)}`}>
                                    {getWinnerLabel(idx)}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900 text-sm">{p.nomor}</td>
                                <td className="py-3.5 px-4 text-slate-900 font-bold">{p.nama}</td>
                                <td className="py-3.5 px-4 text-slate-600">{p.sekolah}</td>
                                
                                <td className="py-3.5 px-4 text-center font-mono text-slate-500 text-xs">
                                  {p.score > 0 ? p.scoreMaca.toFixed(2) : '-'}
                                </td>
                                <td className="py-3.5 px-4 text-center font-mono text-slate-500 text-xs">
                                  {p.score > 0 ? p.scoreTulis.toFixed(2) : '-'}
                                </td>
                                <td className="py-3.5 px-4 text-center font-mono text-slate-500 text-xs">
                                  {p.score > 0 ? p.scoreTiga.toFixed(2) : '-'}
                                </td>

                                <td className="py-3.5 px-4 text-right font-mono font-black text-lg text-blue-700">
                                  {p.score > 0 ? p.score.toFixed(2) : '0,00'}
                                </td>
                                
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    onClick={() => { setPrintSelectedId(p.id); setPrintOverlay('piagam-peserta'); }}
                                    className="px-2.5 py-1 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-bold rounded-md text-[10px] cursor-pointer transition-colors uppercase tracking-wider shadow-xs"
                                  >
                                    Piagam
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* === VIEW 7: APPLICATION SETTINGS VIEW === */}
              {currentView === 'pengaturan' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  
                  {/* Form 1: Acara & Penandatangan */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
                    <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                      <Settings className="w-5 h-5 text-blue-600" />
                      <h3 className="text-base font-bold text-slate-800">Identitas Acara & Penandatangan</h3>
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); saveSettingsToStateAndStorage(settings); triggerToast('Pengaturan identitas berhasil disimpan!'); }} className="space-y-4 text-sm text-slate-600">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Nama Festival / Acara *</label>
                          <input
                            type="text"
                            required
                            value={settings.namaAcara}
                            onChange={(e) => setSettings({ ...settings, namaAcara: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Kecamatan *</label>
                          <input
                            type="text"
                            required
                            value={settings.kecamatan}
                            onChange={(e) => setSettings({ ...settings, kecamatan: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Kabupaten *</label>
                          <input
                            type="text"
                            required
                            value={settings.kabupaten}
                            onChange={(e) => setSettings({ ...settings, kabupaten: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Tanggal Pelaksanaan *</label>
                          <input
                            type="date"
                            required
                            value={settings.tanggal}
                            onChange={(e) => setSettings({ ...settings, tanggal: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all cursor-pointer bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Tempat Pelaksanaan *</label>
                          <input
                            type="text"
                            required
                            value={settings.tempat}
                            onChange={(e) => setSettings({ ...settings, tempat: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all"
                          />
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-4 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Ketua Panitia *</label>
                            <input
                              type="text"
                              required
                              value={settings.ketuaPanitia}
                              onChange={(e) => setSettings({ ...settings, ketuaPanitia: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">NIP Ketua Panitia</label>
                            <input
                              type="text"
                              value={settings.nipPanitia}
                              onChange={(e) => setSettings({ ...settings, nipPanitia: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Ketua Dewan Juri *</label>
                            <input
                              type="text"
                              required
                              value={settings.ketuaJuri}
                              onChange={(e) => setSettings({ ...settings, ketuaJuri: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">NIP Ketua Dewan Juri</label>
                            <input
                              type="text"
                              value={settings.nipJuri}
                              onChange={(e) => setSettings({ ...settings, nipJuri: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:border-blue-500 outline-none transition-all font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Model / Kriteria Lomba Aktif</label>
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, modePenilaian: 'maca_nulis' })}
                              className={`p-3 text-left rounded-xl border border-solid transition-all cursor-pointer ${
                                settings.modePenilaian === 'maca_nulis'
                                  ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-inner'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <p className="font-bold text-xs uppercase leading-none">Maca jeung Nulis</p>
                              <p className="text-[10px] text-slate-400 mt-1">Bobot: Membaca 50% & Menulis 50%</p>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, modePenilaian: 'nembang' })}
                              className={`p-3 text-left rounded-xl border border-solid transition-all cursor-pointer ${
                                settings.modePenilaian === 'nembang'
                                  ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-inner'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <p className="font-bold text-xs uppercase leading-none">Nembang/Ngawih</p>
                              <p className="text-[10px] text-slate-400 mt-1">Bobot: Vokal 40%, Penghayatan 35%, Penamp. 25%</p>
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-xs cursor-pointer transition-colors"
                      >
                        Simpan Pengaturan Acara
                      </button>
                    </form>
                  </div>

                  {/* Form 2: Sheets Database Connector & Script Importer */}
                  <div className="space-y-6">
                    
                    {/* Cloud synchronization card */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                      <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                        <RefreshCw className="w-5 h-5 text-emerald-600" />
                        <h3 className="text-base font-bold text-slate-800">Sinkronisasi Database Google Spreadsheet</h3>
                      </div>

                      <p className="text-xs text-slate-500 leading-normal">
                        Aplikasi ini dapat disinkronkan secara mulus dengan Google Sheets Anda melalui perantara Google Apps Script. Data juri, peserta, nilai, dan pengaturan akan tersimpan aman.
                      </p>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase font-mono">Google Apps Script Web App URL</label>
                          <input
                            type="url"
                            placeholder="https://script.google.com/macros/s/.../exec"
                            value={sheetsUrl}
                            onChange={(e) => { setSheetsUrl(e.target.value); localStorage.setItem('ftbi_sheets_url', e.target.value); }}
                            className="w-full text-xs px-3 py-2 border border-slate-250 bg-slate-50 rounded-lg outline-none font-mono focus:border-emerald-500 focus:bg-white"
                          />
                        </div>

                        {sheetsUrl && (
                          <button
                            onClick={syncWithGoogleSheets}
                            disabled={syncing}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white font-bold rounded-lg text-xs cursor-pointer transition-colors shadow-xs"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                            {syncing ? 'Menyinkronkan...' : 'Mulai Sinkronisasi Dua Arah'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Apps Script Code Generator */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <h4 className="text-sm font-bold text-slate-800">Kode Google Apps Script</h4>
                        <button
                          onClick={copyAppsScriptCodeToClipboard}
                          className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md text-xs cursor-pointer transition-colors"
                        >
                          {copyStatus ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          {copyStatus ? 'Disalin!' : 'Salin Kode'}
                        </button>
                      </div>

                      <p className="text-xs text-slate-500 leading-normal">
                        Salin seluruh kode Apps Script di bawah, lalu tempelkan di editor skrip Google Spreadsheet Anda. Skrip akan secara otomatis membuat tab-tab sheet database yang diperlukan.
                      </p>

                      <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-900 text-slate-200 text-[10px] max-h-48 overflow-y-auto font-mono p-3 leading-normal">
                        <pre className="whitespace-pre">{googleAppsScriptCode}</pre>
                      </div>
                    </div>

                    {/* Database Backup & Restore Card */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                      <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                        <Database className="w-5 h-5 text-blue-600" />
                        <h3 className="text-base font-bold text-slate-800">Pencadangan & Pemulihan Database</h3>
                      </div>

                      <p className="text-xs text-slate-500 leading-normal">
                        Simpan seluruh salinan database Anda (daftar peserta, juri, penilaian, dan pengaturan) ke dalam file lokal komputer untuk menghindari kehilangan data yang tidak disengaja.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <button
                          onClick={handleBackupDatabase}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs cursor-pointer transition-colors shadow-xs"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Simpan / Backup DB
                        </button>

                        <div className="relative">
                          <input
                            type="file"
                            id="restore-db-upload"
                            accept=".json"
                            onChange={handleRestoreDatabase}
                            className="hidden"
                          />
                          <label
                            htmlFor="restore-db-upload"
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs cursor-pointer transition-colors shadow-xs text-center"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            Unggah / Restore DB
                          </label>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              )}

            </div>
          </main>
          
          {/* PRINT SHEET MODAL CONTAINER */}
          {printOverlay && (
            <PrintViews
              type={printOverlay}
              onClose={() => setPrintOverlay(null)}
              pengaturan={settings}
              participants={participants}
              ratings={ratings}
              judges={judges}
              selectedId={printSelectedId}
            />
          )}

        </div>
      )}

    </div>
  );
}
