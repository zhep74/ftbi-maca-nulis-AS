'use client';

import React, { useState } from 'react';
import { BookOpen, PenTool, Award, Save, RotateCcw, ArrowLeft, ArrowRight, Music, AlertCircle } from 'lucide-react';

interface ScoringCardProps {
  participant: any;
  currentJuri: any;
  savedRating: any | null;
  modePenilaian: 'maca_nulis' | 'nembang';
  onSaveRating: (data: any) => void;
  onBack: () => void;
  onShowAlert: (title: string, msg: string, type: 'success' | 'warning' | 'error') => void;
}

export default function ScoringCard({
  participant,
  currentJuri,
  savedRating,
  modePenilaian,
  onSaveRating,
  onBack,
  onShowAlert,
}: ScoringCardProps) {
  // Drive initial state directly from savedRating on mount (guaranteed by key={participant.id})
  const [maca1, setMaca1] = useState<number | ''>(savedRating?.maca1 !== undefined ? savedRating.maca1 : '');
  const [maca2, setMaca2] = useState<number | ''>(savedRating?.maca2 !== undefined ? savedRating.maca2 : '');
  const [maca3, setMaca3] = useState<number | ''>(savedRating?.maca3 !== undefined ? savedRating.maca3 : '');
  
  const [tulis1, setTulis1] = useState<number | ''>(savedRating?.tulis1 !== undefined ? savedRating.tulis1 : '');
  const [tulis2, setTulis2] = useState<number | ''>(savedRating?.tulis2 !== undefined ? savedRating.tulis2 : '');
  const [tulis3, setTulis3] = useState<number | ''>(savedRating?.tulis3 !== undefined ? savedRating.tulis3 : '');

  const [vokal, setVokal] = useState<number | ''>(savedRating?.vokal !== undefined ? savedRating.vokal : '');
  const [penghayatan, setPenghayatan] = useState<number | ''>(savedRating?.penghayatan !== undefined ? savedRating.penghayatan : '');
  const [penampilan, setPenampilan] = useState<number | ''>(savedRating?.penampilan !== undefined ? savedRating.penampilan : '');

  const [catatan, setCatatan] = useState(savedRating?.catatan || '');

  const handleReset = () => {
    setMaca1('');
    setMaca2('');
    setMaca3('');
    setTulis1('');
    setTulis2('');
    setTulis3('');
    setVokal('');
    setPenghayatan('');
    setPenampilan('');
    setCatatan('');
  };

  // Safe averages
  const getMacaAverage = () => {
    if (maca1 === '' || maca2 === '' || maca3 === '') return 0;
    return (Number(maca1) + Number(maca2) + Number(maca3)) / 3;
  };

  const getTulisAverage = () => {
    if (tulis1 === '' || tulis2 === '' || tulis3 === '') return 0;
    return (Number(tulis1) + Number(tulis2) + Number(tulis3)) / 3;
  };

  // Live total calculation
  const getLiveTotal = () => {
    if (modePenilaian === 'maca_nulis') {
      const avgMaca = getMacaAverage();
      const avgTulis = getTulisAverage();
      if (avgMaca === 0 || avgTulis === 0) return 0;
      return (avgMaca * 0.5) + (avgTulis * 0.5);
    } else {
      if (vokal === '' || penghayatan === '' || penampilan === '') return 0;
      return (Number(vokal) * 0.4) + (Number(penghayatan) * 0.35) + (Number(penampilan) * 0.25);
    }
  };

  const validateScore = (val: number | ''): boolean => {
    if (val === '') return false;
    const num = Number(val);
    return num >= 1 && num <= 100;
  };

  const handleInputChange = (valStr: string, setter: (v: number | '') => void) => {
    if (valStr === '') {
      setter('');
      return;
    }
    const val = parseInt(valStr, 10);
    if (isNaN(val)) return;
    setter(val);
  };

  const handleSave = (andNext: boolean = false) => {
    if (modePenilaian === 'maca_nulis') {
      if (maca1 === '' || maca2 === '' || maca3 === '' || tulis1 === '' || tulis2 === '' || tulis3 === '') {
        onShowAlert('Penilaian Belum Lengkap', 'Masih ada nilai yang belum diisi.', 'warning');
        return;
      }
      if (!validateScore(maca1) || !validateScore(maca2) || !validateScore(maca3) || 
          !validateScore(tulis1) || !validateScore(tulis2) || !validateScore(tulis3)) {
        onShowAlert('Rentang Nilai Salah', 'Semua indikator nilai wajib diisi antara rentang 1 s.d 100.', 'error');
        return;
      }
    } else {
      if (vokal === '' || penghayatan === '' || penampilan === '') {
        onShowAlert('Penilaian Belum Lengkap', 'Masih ada nilai yang belum diisi.', 'warning');
        return;
      }
      if (!validateScore(vokal) || !validateScore(penghayatan) || !validateScore(penampilan)) {
        onShowAlert('Rentang Nilai Salah', 'Semua indikator nilai wajib diisi antara rentang 1 s.d 100.', 'error');
        return;
      }
    }

    const totalScore = getLiveTotal();
    const macaAvg = getMacaAverage();
    const tulisAvg = getTulisAverage();

    const ratingData = {
      id: savedRating?.id || `RAT-${participant.id}-${currentJuri.id}`,
      pesertaId: participant.id,
      juriId: currentJuri.id,
      juriNama: currentJuri.nama,
      catatan,
      updatedAt: new Date().toISOString(),
      nilaiTotal: totalScore,
      
      ...(modePenilaian === 'maca_nulis' ? {
        maca1: Number(maca1),
        maca2: Number(maca2),
        maca3: Number(maca3),
        tulis1: Number(tulis1),
        tulis2: Number(tulis2),
        tulis3: Number(tulis3),
        nilaiMaca: macaAvg,
        nilaiTulis: tulisAvg,
      } : {
        vokal: Number(vokal),
        penghayatan: Number(penghayatan),
        penampilan: Number(penampilan),
      })
    };

    onSaveRating({ ratingData, andNext });
  };

  const liveTotal = getLiveTotal();

  return (
    <div className="space-y-6">
      {/* Participant Card Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-xl p-6 shadow-md border-b-4 border-yellow-500 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-400 text-slate-900 mb-2 font-mono">
            NO. PESERTA {participant.nomor}
          </span>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-wide">{participant.nama}</h2>
          <p className="text-slate-300 font-medium text-sm">SD: {participant.sekolah} | Kec: {participant.kecamatan || '-'}</p>
        </div>
        <div className="bg-white/10 p-3 rounded-lg border border-white/10 md:text-right">
          <p className="text-xs text-slate-300 uppercase tracking-wider font-bold">Mata Lomba / Cabang</p>
          <p className="font-bold text-yellow-400 text-sm mt-0.5">{participant.cabangLomba}</p>
        </div>
      </div>

      {/* Main Form Fields */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SCORING INPUTS (Left col) */}
        <div className="lg:col-span-2 space-y-6">
          
          {modePenilaian === 'maca_nulis' ? (
            <>
              {/* Aspek 1: Membaca Aksara Sunda (50%) */}
              <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-800">1. Aspek Membaca Aksara Sunda (Bobot 50%)</h3>
                </div>

                <div className="space-y-5 text-sm">
                  {/* Indikator 1 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold text-slate-700">Ketepatan membaca teks</label>
                      <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                    </div>
                    <div className="flex gap-4 items-center">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={maca1 || 0}
                        onChange={(e) => setMaca1(parseInt(e.target.value))}
                        className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <input
                        type="number"
                        placeholder="0"
                        min="1"
                        max="100"
                        value={maca1}
                        onChange={(e) => handleInputChange(e.target.value, setMaca1)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-blue-700 font-mono outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* Indikator 2 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold text-slate-700">Kecepatan membaca teks</label>
                      <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                    </div>
                    <div className="flex gap-4 items-center">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={maca2 || 0}
                        onChange={(e) => setMaca2(parseInt(e.target.value))}
                        className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <input
                        type="number"
                        placeholder="0"
                        min="1"
                        max="100"
                        value={maca2}
                        onChange={(e) => handleInputChange(e.target.value, setMaca2)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-blue-700 font-mono outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* Indikator 3 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold text-slate-700">Intonasi dan ekspresi membaca</label>
                      <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                    </div>
                    <div className="flex gap-4 items-center">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={maca3 || 0}
                        onChange={(e) => setMaca3(parseInt(e.target.value))}
                        className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <input
                        type="number"
                        placeholder="0"
                        min="1"
                        max="100"
                        value={maca3}
                        onChange={(e) => handleInputChange(e.target.value, setMaca3)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-blue-700 font-mono outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Aspek 2: Menulis Aksara Sunda (50%) */}
              <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <PenTool className="w-5 h-5 text-amber-600" />
                  <h3 className="text-base font-bold text-slate-800">2. Aspek Menulis Aksara Sunda (Bobot 50%)</h3>
                </div>

                <div className="space-y-5 text-sm">
                  {/* Indikator 1 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold text-slate-700">Ketepatan bentuk tulisan</label>
                      <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                    </div>
                    <div className="flex gap-4 items-center">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={tulis1 || 0}
                        onChange={(e) => setTulis1(parseInt(e.target.value))}
                        className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-600"
                      />
                      <input
                        type="number"
                        placeholder="0"
                        min="1"
                        max="100"
                        value={tulis1}
                        onChange={(e) => handleInputChange(e.target.value, setTulis1)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-amber-700 font-mono outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Indikator 2 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold text-slate-700">Tipografi (kerapian & keseimbangan)</label>
                      <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                    </div>
                    <div className="flex gap-4 items-center">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={tulis2 || 0}
                        onChange={(e) => setTulis2(parseInt(e.target.value))}
                        className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-600"
                      />
                      <input
                        type="number"
                        placeholder="0"
                        min="1"
                        max="100"
                        value={tulis2}
                        onChange={(e) => handleInputChange(e.target.value, setTulis2)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-amber-700 font-mono outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Indikator 3 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold text-slate-700">Efektivitas (penggunaan rarangkén)</label>
                      <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                    </div>
                    <div className="flex gap-4 items-center">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={tulis3 || 0}
                        onChange={(e) => setTulis3(parseInt(e.target.value))}
                        className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-600"
                      />
                      <input
                        type="number"
                        placeholder="0"
                        min="1"
                        max="100"
                        value={tulis3}
                        onChange={(e) => handleInputChange(e.target.value, setTulis3)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-amber-700 font-mono outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* ASPEK ALT: NEMBANG / NGAWIH */
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Music className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-800">Kriteria Lomba Nembang/Ngawih</h3>
              </div>

              <div className="space-y-5 text-sm">
                {/* Vokal 40% */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="font-semibold text-slate-700">Aspek Vokal (Bobot 40%)</label>
                    <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                  </div>
                  <div className="flex gap-4 items-center">
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={vokal || 0}
                      onChange={(e) => setVokal(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <input
                      type="number"
                      placeholder="0"
                      min="1"
                      max="100"
                      value={vokal}
                      onChange={(e) => handleInputChange(e.target.value, setVokal)}
                      className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-indigo-700 font-mono outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Penghayatan 35% */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="font-semibold text-slate-700">Aspek Penghayatan (Bobot 35%)</label>
                    <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                  </div>
                  <div className="flex gap-4 items-center">
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={penghayatan || 0}
                      onChange={(e) => setPenghayatan(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <input
                      type="number"
                      placeholder="0"
                      min="1"
                      max="100"
                      value={penghayatan}
                      onChange={(e) => handleInputChange(e.target.value, setPenghayatan)}
                      className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-indigo-700 font-mono outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Penampilan 25% */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="font-semibold text-slate-700">Aspek Penampilan (Bobot 25%)</label>
                    <span className="text-xs text-slate-400 font-medium">(1 - 100)</span>
                  </div>
                  <div className="flex gap-4 items-center">
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={penampilan || 0}
                      onChange={(e) => setPenampilan(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <input
                      type="number"
                      placeholder="0"
                      min="1"
                      max="100"
                      value={penampilan}
                      onChange={(e) => handleInputChange(e.target.value, setPenampilan)}
                      className="w-16 px-2 py-1 border border-slate-200 rounded-md text-center font-bold text-indigo-700 font-mono outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Catatan / Feedback Juri */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-3">
            <label className="block text-sm font-bold text-slate-700">Catatan / Komentar Juri (Opsional)</label>
            <textarea
              rows={3}
              placeholder="Berikan masukan konstruktif untuk peserta..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all resize-none"
            />
          </div>
        </div>

        {/* RESULTS SUMMARY */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between h-full space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Award className="w-5 h-5 text-yellow-600" />
                <h3 className="text-base font-bold text-slate-800 font-serif">Kalkulasi Hasil</h3>
              </div>

              {/* Aspect breakdowns in Maca Nulis mode */}
              {modePenilaian === 'maca_nulis' && (
                <div className="space-y-3 text-sm border-b border-slate-100 pb-4">
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Rata-rata Membaca:</span>
                    <span className="font-mono font-bold text-slate-800">{getMacaAverage().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Rata-rata Menulis:</span>
                    <span className="font-mono font-bold text-slate-800">{getTulisAverage().toFixed(2)}</span>
                  </div>
                </div>
              )}

              {/* LIVE ACCUMULATED TOTAL */}
              <div className="text-center bg-blue-50/50 rounded-xl p-5 border border-blue-500/10 space-y-1">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Akumulasi Nilai Akhir</span>
                <div className="text-4xl font-black text-blue-900 font-mono tracking-tight">
                  {liveTotal > 0 ? liveTotal.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0,00'}
                </div>
                <p className="text-[10px] text-slate-400">Terhitung otomatis berdasarkan bobot pedoman</p>
              </div>
            </div>

            {/* Validation warning helper */}
            {liveTotal === 0 && (
              <div className="flex gap-2 p-3 bg-amber-50 rounded-lg border border-amber-500/10 text-xs text-amber-700 leading-normal">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Seluruh formulir penilaian harus diisi lengkap dengan angka di rentang 1 - 100 untuk menyimpan.</span>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="space-y-2 pt-4">
              <button
                onClick={() => handleSave(false)}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all"
              >
                <Save className="w-4 h-4" />
                Simpan Nilai
              </button>
              
              <button
                onClick={() => handleSave(true)}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all"
              >
                <ArrowRight className="w-4 h-4" />
                Simpan & Lanjut
              </button>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  onClick={handleReset}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium rounded-lg text-xs cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Mengatur Ulang
                </button>
                <button
                  onClick={onBack}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium rounded-lg text-xs cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Kembali
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
