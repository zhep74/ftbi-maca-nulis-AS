'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Award, BookOpen, PenTool, CheckCircle, Clock } from 'lucide-react';

interface AnalyticsChartsProps {
  participants: any[];
  ratings: any[];
  judgesCount: number;
}

export default function AnalyticsCharts({ participants, ratings, judgesCount }: AnalyticsChartsProps) {
  // 1. Calculate ratings progress
  const totalSlots = participants.length * judgesCount;
  const currentScores = ratings.length;
  const progressPercent = totalSlots > 0 ? Math.round((currentScores / totalSlots) * 100) : 0;

  // 2. Average Scores by Criteria
  let macaAvg = 0;
  let tulisAvg = 0;
  let macaCount = 0;
  let tulisCount = 0;

  ratings.forEach(r => {
    if (r.nilaiMaca) {
      macaAvg += parseFloat(r.nilaiMaca);
      macaCount++;
    }
    if (r.nilaiTulis) {
      tulisAvg += parseFloat(r.nilaiTulis);
      tulisCount++;
    }
  });

  const finalMacaAvg = macaCount > 0 ? (macaAvg / macaCount).toFixed(2) : '0';
  const finalTulisAvg = tulisCount > 0 ? (tulisAvg / tulisCount).toFixed(2) : '0';

  // 3. Top Schools calculation
  const schoolScores: { [key: string]: { total: number; count: number } } = {};
  
  // Aggregate ratings per participant
  const participantAggregates = participants.map(p => {
    const pRatings = ratings.filter(r => r.pesertaId === p.id);
    if (pRatings.length === 0) return { ...p, score: 0 };
    const avgScore = pRatings.reduce((sum, r) => sum + parseFloat(r.nilaiTotal || '0'), 0) / pRatings.length;
    return { ...p, score: avgScore };
  });

  participantAggregates.forEach(p => {
    if (p.score > 0) {
      if (!schoolScores[p.sekolah]) {
        schoolScores[p.sekolah] = { total: 0, count: 0 };
      }
      schoolScores[p.sekolah].total += p.score;
      schoolScores[p.sekolah].count += 1;
    }
  });

  const topSchools = Object.keys(schoolScores)
    .map(school => ({
      name: school,
      avg: schoolScores[school].total / schoolScores[school].count,
    }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Chart 1: Progres Penilaian */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between">
        <div>
          <h4 className="text-base font-bold text-slate-800 mb-1">Kemajuan Evaluasi Juri</h4>
          <p className="text-xs text-slate-500 mb-4">Persentase total entri penilaian yang masuk dari seluruh juri.</p>
        </div>
        
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* Background Circle */}
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-slate-100 fill-none"
                strokeWidth="10"
              />
              <motion.circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-blue-600 fill-none"
                strokeWidth="10"
                strokeDasharray={402}
                initial={{ strokeDashoffset: 402 }}
                animate={{ strokeDashoffset: 402 - (402 * progressPercent) / 100 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                strokeLinecap="round"
              />
            </svg>
            <div className="flex flex-col items-center">
              <span className="text-3xl font-extrabold text-slate-800">{progressPercent}%</span>
              <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">Selesai</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center text-xs mt-2 border-t border-slate-50 pt-3">
          <div>
            <div className="flex items-center justify-center text-blue-600 font-bold gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{currentScores}</span>
            </div>
            <div className="text-slate-400 mt-0.5">Sudah Diisi</div>
          </div>
          <div>
            <div className="flex items-center justify-center text-slate-500 font-bold gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{Math.max(0, totalSlots - currentScores)}</span>
            </div>
            <div className="text-slate-400 mt-0.5">Belum Diisi</div>
          </div>
        </div>
      </div>

      {/* Chart 2: Rata-rata Nilai Aspek */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between">
        <div>
          <h4 className="text-base font-bold text-slate-800 mb-1">Rata-rata Nilai per Aspek</h4>
          <p className="text-xs text-slate-500 mb-4">Perbandingan rata-rata nilai membaca vs menulis aksara Sunda.</p>
        </div>

        <div className="space-y-6 py-2">
          {/* Membaca */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2 text-slate-700 font-semibold">
                <BookOpen className="w-4 h-4 text-blue-500" />
                <span>Membaca Aksara Sunda</span>
              </div>
              <span className="font-extrabold text-blue-600 text-base">{finalMacaAvg}</span>
            </div>
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, parseFloat(finalMacaAvg))}%` }}
                transition={{ duration: 0.8 }}
                className="h-full bg-blue-500 rounded-full"
              />
            </div>
            <p className="text-[10px] text-slate-400">Bobot total aspek: 50%</p>
          </div>

          {/* Menulis */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2 text-slate-700 font-semibold">
                <PenTool className="w-4 h-4 text-amber-500" />
                <span>Menulis Aksara Sunda</span>
              </div>
              <span className="font-extrabold text-amber-600 text-base">{finalTulisAvg}</span>
            </div>
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, parseFloat(finalTulisAvg))}%` }}
                transition={{ duration: 0.8 }}
                className="h-full bg-amber-500 rounded-full"
              />
            </div>
            <p className="text-[10px] text-slate-400">Bobot total aspek: 50%</p>
          </div>
        </div>

        <div className="text-center text-[11px] text-slate-400 border-t border-slate-50 pt-3">
          Nilai maksimum per aspek: 100 poin
        </div>
      </div>

      {/* Chart 3: Top Sekolah */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between">
        <div>
          <h4 className="text-base font-bold text-slate-800 mb-1">Peringkat Sekolah (Top 5)</h4>
          <p className="text-xs text-slate-500 mb-3">5 Sekolah dengan perolehan rata-rata nilai akumulatif tertinggi.</p>
        </div>

        <div className="space-y-3 py-1 flex-1 flex flex-col justify-center">
          {topSchools.length === 0 ? (
            <div className="text-center py-6 text-sm text-slate-400 italic">
              Belum ada data nilai terkumpul
            </div>
          ) : (
            topSchools.map((school, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  idx === 0 ? 'bg-amber-100 text-amber-600' :
                  idx === 1 ? 'bg-slate-200 text-slate-700' :
                  idx === 2 ? 'bg-orange-100 text-orange-600' :
                  'bg-slate-100 text-slate-500'
                }`}>
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-700 truncate">{school.name}</div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full mt-1">
                    <div 
                      className="h-full bg-yellow-500 rounded-full" 
                      style={{ width: `${Math.min(100, school.avg)}%` }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-extrabold text-slate-800">{school.avg.toFixed(2)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="text-center text-[10px] text-slate-400 border-t border-slate-50 pt-2 flex items-center justify-center gap-1">
          <Award className="w-3 h-3 text-yellow-500" />
          <span>Berdasarkan nilai seluruh peserta perwakilan sekolah</span>
        </div>
      </div>
    </div>
  );
}
