'use client';

import React from 'react';
import { X, Printer, ShieldCheck, Award, FileText, ExternalLink } from 'lucide-react';

interface PrintViewsProps {
  type: 'berita-acara' | 'piagam-juri' | 'piagam-peserta';
  onClose: () => void;
  pengaturan: {
    namaAcara: string;
    kecamatan: string;
    kabupaten: string;
    tanggal: string;
    tempat: string;
    ketuaPanitia: string;
    nipPanitia: string;
    ketuaJuri: string;
    nipJuri: string;
    modePenilaian: string;
  };
  participants: any[];
  ratings: any[];
  judges: any[];
  selectedId?: string; // Participant or Judge ID for Piagam printing
}

// Format name to Title Case (proper EYD lowercase rules)
function formatEYDName(name: string): string {
  if (!name) return '';
  return name
    .trim()
    .toLowerCase()
    .split(' ')
    .map(word => {
      // Keep academic titles intact like S.Pd., M.Pd., H., Dr., Dra., Drs.
      if (word.startsWith('s.p') || word.startsWith('m.p') || word.includes('.') || word.startsWith('h.')) {
        // Find dots and capitalize letters following them
        return word.split('.').map(part => {
          if (!part) return '';
          return part.charAt(0).toUpperCase() + part.slice(1);
        }).join('.');
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export default function PrintViews({ type, onClose, pengaturan, participants, ratings, judges, selectedId }: PrintViewsProps) {
  
  const handlePrintNewWindow = () => {
    let documentContentHtml = '';
    let documentTitle = '';

    const formattedDateVal = formattedDate(pengaturan.tanggal);
    const signaturePanitiaName = formatEYDName(pengaturan.ketuaPanitia);
    const signatureJuriName = formatEYDName(pengaturan.ketuaJuri);

    if (type === 'berita-acara') {
      documentTitle = `Berita Acara - ${pengaturan.namaAcara}`;
      const winnerListHtml = getJuaraList().map((j, idx) => `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px; font-weight: bold; font-family: sans-serif;">${j.peringkat}</td>
          <td style="padding: 10px; text-align: center; font-family: monospace;">${j.nomor}</td>
          <td style="padding: 10px; font-weight: 600; font-family: sans-serif;">${j.nama}</td>
          <td style="padding: 10px; color: #4a5568; font-family: sans-serif;">${j.sekolah}</td>
          <td style="padding: 10px; text-align: right; font-weight: 800; color: #1d4ed8; font-family: monospace;">${j.nilai}</td>
        </tr>
      `).join('');

      documentContentHtml = `
        <div class="print-card w-full max-w-4xl bg-white text-slate-900 shadow-xl border border-slate-200 p-12 flex flex-col justify-between min-h-[1050px]">
          <div class="space-y-6">
            <!-- Header -->
            <div class="text-center border-b-4 border-double border-slate-800 pb-4 space-y-1">
              <h2 class="text-2xl font-bold tracking-wide uppercase">BERITA ACARA HASIL PENILAIAN JURI</h2>
              <h3 class="text-lg font-bold uppercase">${pengaturan.namaAcara}</h3>
              <p class="text-sm font-semibold text-slate-700">Tingkat Kecamatan ${pengaturan.kecamatan} - Kabupaten ${pengaturan.kabupaten}</p>
              <p class="text-xs text-slate-500">Tempat: ${pengaturan.tempat} | Tanggal: ${formattedDateVal}</p>
            </div>

            <!-- Content Text -->
            <div class="text-base space-y-4 leading-relaxed text-justify mt-8">
              <p>
                Pada hari ini <strong>${formattedDateVal}</strong> bertempat di <strong>${pengaturan.tempat}</strong>, telah dilaksanakan Penilaian Lomba <strong>Cabang Maca jeung Nulis Aksara Sunda</strong> tingkat Sekolah Dasar (SD) dalam rangka kegiatan <strong>${pengaturan.namaAcara}</strong> Tingkat Kecamatan ${pengaturan.kecamatan}, Kabupaten ${pengaturan.kabupaten}.
              </p>
              <p>
                Berdasarkan hasil penilaian kumulatif dari Dewan Juri yang bertugas secara mandiri dan rahasia, dengan melakukan perhitungan gabungan serta kriteria pemecah seri (tie-breaker) yang ketat sesuai dengan ketentuan pedoman penyelenggaraan FTBI, maka ditetapkan nama-nama peserta terbaik berikut sebagai pemenang:
              </p>
            </div>

            <!-- Juara Table -->
            <table class="w-full border-collapse text-base my-6">
              <thead>
                <tr style="background-color: #f8fafc; border-top: 2px solid #1e293b; border-bottom: 2px solid #1e293b;">
                  <th style="padding: 12px 10px; text-align: left; font-weight: bold;">Peringkat Kejuaraan</th>
                  <th style="padding: 12px 10px; text-align: center; font-weight: bold;">No. Peserta</th>
                  <th style="padding: 12px 10px; text-align: left; font-weight: bold;">Nama Lengkap Peserta</th>
                  <th style="padding: 12px 10px; text-align: left; font-weight: bold;">Asal Sekolah</th>
                  <th style="padding: 12px 10px; text-align: right; font-weight: bold;">Nilai Akhir</th>
                </tr>
              </thead>
              <tbody>
                ${winnerListHtml}
              </tbody>
            </table>

            <div class="text-base text-justify mt-4">
              <p>
                Demikian berita acara ini dibuat secara jujur, objektif, dan transparan tanpa ada intervensi dari pihak manapun untuk dipergunakan sebagaimana mestinya. Keputusan Dewan Juri bersifat mutlak dan tidak dapat diganggu gugat.
              </p>
            </div>

            <!-- Signature Block -->
            <div class="grid grid-cols-2 gap-8 pt-12 text-base mt-10">
              <div class="text-center space-y-24">
                <div class="space-y-1">
                  <p class="text-slate-500">Mengetahui,</p>
                  <p class="font-bold">Ketua Panitia Pelaksana</p>
                </div>
                <div class="space-y-0.5">
                  <p class="font-bold border-b border-slate-800 inline-block px-4 pb-0.5">
                    ${signaturePanitiaName}
                  </p>
                  ${pengaturan.nipPanitia ? `<p class="text-xs text-slate-500">NIP. ${pengaturan.nipPanitia}</p>` : ''}
                </div>
              </div>

              <div class="text-center space-y-24">
                <div class="space-y-1">
                  <p class="text-slate-500">${pengaturan.kecamatan}, ${formattedDateVal}</p>
                  <p class="font-bold">Ketua Dewan Juri</p>
                </div>
                <div class="space-y-0.5">
                  <p class="font-bold border-b border-slate-800 inline-block px-4 pb-0.5">
                    ${signatureJuriName}
                  </p>
                  ${pengaturan.nipJuri ? `<p class="text-xs text-slate-500">NIP. ${pengaturan.nipJuri}</p>` : ''}
                </div>
              </div>
            </div>

            <!-- Footnote -->
            <div class="flex justify-between items-center text-xs text-slate-400 border-t border-slate-100 pt-8 mt-16">
              <span class="flex items-center gap-1">
                🛡️ Sistem Penilaian Digital Terverifikasi - FTBI SD 2026
              </span>
              <span>Kode Cetak: BA-FTBI-26-${pengaturan.kecamatan.toUpperCase()}</span>
            </div>
          </div>
        </div>
      `;
    } else {
      // Certificate (Piagam)
      const isJuri = type === 'piagam-juri';
      const target = isJuri 
        ? judges.find(j => j.id === selectedId) || judges[0]
        : participants.find(p => p.id === selectedId) || participants[0];

      if (!target) {
        alert('Data tidak ditemukan untuk mencetak piagam.');
        return;
      }

      documentTitle = `Piagam - ${target.nama}`;

      const rankIndex = rankedParticipants.findIndex(p => p.id === target.id);
      const isWinner = rankIndex >= 0 && rankIndex < 6;
      const participantRoleText = isWinner 
        ? `sebagai ${getJuaraLabel(rankIndex)}` 
        : 'sebagai Peserta';

      const roleDescription = isJuri ? `
        Atas dedikasi, integritas, dan pengabdian luar biasa sebagai <strong>Dewan Juri</strong> pada kegiatan <strong>${pengaturan.namaAcara}</strong> Tingkat Kecamatan ${pengaturan.kecamatan}, Kabupaten ${pengaturan.kabupaten} untuk Cabang Lomba <strong>Maca jeung Nulis Aksara Sunda</strong>.
      ` : `
        Atas prestasi luar biasa yang dicapai <strong>${participantRoleText}</strong> dalam kegiatan <strong>${pengaturan.namaAcara}</strong> Tingkat Kecamatan ${pengaturan.kecamatan}, Kabupaten ${pengaturan.kabupaten} untuk Cabang Lomba <strong>Maca jeung Nulis Aksara Sunda</strong>.
      `;

      const subInfo = isJuri
        ? `NIP. ${target.nip || '-'} | Asal Instansi: ${target.instansi}`
        : `No. Peserta: ${target.nomor} | Asal Sekolah: ${target.sekolah}`;

      documentContentHtml = `
        <div class="print-card w-full max-w-4xl bg-white text-slate-900 shadow-xl border border-slate-200 p-8 md:p-12 flex flex-col justify-between min-h-[750px] relative">
          <div class="certificate-border h-full flex flex-col justify-between min-h-[680px] batik-bg">
            <div class="absolute top-4 left-4 text-yellow-600/25 select-none font-serif text-3xl">❀</div>
            <div class="absolute top-4 right-4 text-yellow-600/25 select-none font-serif text-3xl">❀</div>
            <div class="absolute bottom-4 left-4 text-yellow-600/25 select-none font-serif text-3xl">❀</div>
            <div class="absolute bottom-4 right-4 text-yellow-600/25 select-none font-serif text-3xl">❀</div>

            <!-- Certificate Header -->
            <div class="text-center space-y-4 mt-6">
              <div class="flex justify-center mb-1">
                <div class="relative p-2.5 rounded-full border-2 border-yellow-500 bg-amber-50 inline-block">
                  <span class="text-3xl">🏆</span>
                </div>
              </div>
              <div class="space-y-1">
                <h1 class="font-serif text-3xl font-extrabold tracking-widest text-slate-800">PIAGAM PENGHARGAAN</h1>
                <p class="text-xs font-mono tracking-widest text-slate-500 uppercase">NOMOR: 421.1/${isJuri ? 'JRI' : 'PST'}-FTBI/2026</p>
              </div>
            </div>

            <!-- Certificate Body -->
            <div class="text-center space-y-6 max-w-2xl mx-auto my-10">
              <p class="text-sm italic text-slate-600 font-serif">Diberikan penghargaan setinggi-tingginya kepada:</p>
              
              <div class="space-y-1">
                <h2 class="text-2xl font-bold font-serif text-slate-900 border-b-2 border-yellow-500/30 inline-block px-8 pb-1">
                  ${formatEYDName(target.nama)}
                </h2>
                <p class="text-xs text-slate-500 font-mono">
                  ${subInfo}
                </p>
              </div>

              <p class="text-sm text-slate-700 leading-relaxed font-sans max-w-xl mx-auto text-center">
                ${roleDescription}
              </p>
            </div>

            <!-- Certificate Signatures -->
            <div class="grid grid-cols-3 gap-4 text-xs items-end pt-6">
              <!-- Committee Chair -->
              <div class="text-center space-y-12">
                <p class="font-bold text-slate-700">Ketua Panitia Pelaksana</p>
                <div class="space-y-0.5">
                  <p class="font-bold border-b border-slate-400 inline-block px-2 pb-0.5">
                    ${signaturePanitiaName}
                  </p>
                  ${pengaturan.nipPanitia ? `<p class="text-[10px] text-slate-500">NIP. ${pengaturan.nipPanitia}</p>` : ''}
                </div>
              </div>

              <!-- QR Code Verification -->
              <div class="text-center flex flex-col items-center justify-center space-y-2">
                <div class="w-14 h-14 border border-slate-300 p-1 bg-white rounded-md flex items-center justify-center shadow-xs">
                  <svg class="w-full h-full text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="2" y="2" width="6" height="6" />
                    <rect x="16" y="2" width="6" height="6" />
                    <rect x="2" y="16" width="6" height="6" />
                    <path d="M10 2h4M10 6h4M2 10v4M6 10v4M18 10v4M22 10v4M10 18v4M14 18v4M18 18h4M18 22h4" />
                  </svg>
                </div>
                <span class="text-[9px] font-mono text-slate-400 tracking-wider">VERIFIKASI DIGITAL</span>
              </div>

              <!-- Jury Chair -->
              <div class="text-center space-y-12">
                <p class="font-bold text-slate-700">Ketua Dewan Juri</p>
                <div class="space-y-0.5">
                  <p class="font-bold border-b border-slate-400 inline-block px-2 pb-0.5">
                    ${signatureJuriName}
                  </p>
                  ${pengaturan.nipJuri ? `<p class="text-[10px] text-slate-500">NIP. ${pengaturan.nipJuri}</p>` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const printHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${documentTitle}</title>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
          <style>
            @media print {
              .no-print { display: none !important; }
              body { background: white !important; color: black !important; padding: 0 !important; margin: 0 !important; }
              .print-card { box-shadow: none !important; border: none !important; max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
              .certificate-border {
                border: 8px double #c5a059 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                box-shadow: none !important;
              }
            }
            body {
              font-family: 'Times New Roman', Times, serif, sans-serif;
              background-color: #f8fafc;
            }
            .batik-bg {
              background-color: #f8fafc;
              background-image: radial-gradient(#d4af37 0.5px, transparent 0.5px), radial-gradient(#d4af37 0.5px, #f8fafc 0.5px);
              background-size: 20px 20px;
              background-position: 0 0, 10px 10px;
            }
            .certificate-border {
              border: 10px double #d4af37;
              padding: 30px;
              position: relative;
              background-color: #ffffff;
              box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
            }
            .certificate-border::before {
              content: "";
              position: absolute;
              top: 5px;
              left: 5px;
              right: 5px;
              bottom: 5px;
              border: 2px solid #d4af37;
              pointer-events: none;
            }
          </style>
        </head>
        <body class="p-6 md:p-12 flex flex-col items-center justify-center min-h-screen">
          <!-- Floating toolbar -->
          <div class="no-print w-full max-w-4xl bg-slate-800 text-white rounded-xl px-6 py-4 flex items-center justify-between shadow-lg mb-6">
            <div>
              <h2 class="text-sm font-bold font-sans">Pratinjau Dokumen Resmi (Halaman Baru)</h2>
              <p class="text-xs text-slate-400 font-sans">Gunakan tombol cetak di sebelah kanan untuk menyimpan sebagai PDF atau mencetak langsung lewat fitur bawaan Chrome.</p>
            </div>
            <button onclick="window.print()" class="px-5 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-bold rounded-lg cursor-pointer transition-colors shadow-sm text-xs flex items-center gap-2 font-sans">
              <span>🖨️</span> Cetak Dokumen / Simpan PDF
            </button>
          </div>

          <!-- Printable Document Container -->
          <div class="flex justify-center w-full">
            ${documentContentHtml}
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printHtml);
      printWindow.document.close();
    } else {
      alert('Popup diblokir oleh browser! Harap aktifkan izin pop-up untuk situs ini agar halaman cetak dapat terbuka di jendela baru.');
    }
  };

  const formattedDate = (dateStr: string) => {
    if (!dateStr) return '';
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    } catch {
      return dateStr;
    }
  };

  // 1. Calculate ratings for rankings
  const rankedParticipants = participants.map(p => {
    const pRatings = ratings.filter(r => r.pesertaId === p.id);
    if (pRatings.length === 0) {
      return { ...p, score: 0, scoreMaca: 0, scoreTulis: 0, scoreTiga: 0 };
    }
    
    // Average scores
    const scoreMaca = pRatings.reduce((sum, r) => sum + parseFloat(r.nilaiMaca || '0'), 0) / pRatings.length;
    const scoreTulis = pRatings.reduce((sum, r) => sum + parseFloat(r.nilaiTulis || '0'), 0) / pRatings.length;
    const scoreTiga = pRatings.reduce((sum, r) => {
      // Use secondary criteria for tie breakers if applicable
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
    if (b.score !== a.score) {
      return b.score - a.score; // Nilai Akhir terbesar
    }
    if (b.scoreMaca !== a.scoreMaca) {
      return b.scoreMaca - a.scoreMaca; // Nilai Bahasa (Maca)
    }
    if (b.scoreTulis !== a.scoreTulis) {
      return b.scoreTulis - a.scoreTulis; // Nilai Isi (Tulis)
    }
    if (b.scoreTiga !== a.scoreTiga) {
      return b.scoreTiga - a.scoreTiga; // Nilai Penampilan
    }
    // Nomor peserta lebih kecil menang
    return parseInt(a.nomor) - parseInt(b.nomor);
  });

  // Get Juara details
  const getJuaraLabel = (index: number) => {
    const labels = [
      'Juara I',
      'Juara II',
      'Juara III',
      'Harapan I',
      'Harapan II',
      'Harapan III'
    ];
    return labels[index] || `Peringkat ${index + 1}`;
  };

  const getJuaraList = () => {
    return rankedParticipants.slice(0, 6).map((p, idx) => ({
      peringkat: getJuaraLabel(idx),
      nomor: p.nomor,
      nama: p.nama,
      sekolah: p.sekolah,
      nilai: p.score.toFixed(2),
    }));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-xs flex flex-col items-center py-10 px-4">
      {/* Control Panel (no-print) */}
      <div className="no-print w-full max-w-4xl bg-slate-800 text-white rounded-t-xl px-6 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          {type === 'berita-acara' && <FileText className="w-6 h-6 text-yellow-500" />}
          {(type === 'piagam-juri' || type === 'piagam-peserta') && <Award className="w-6 h-6 text-yellow-500" />}
          <div>
            <h2 className="text-lg font-bold">Pratinjau Cetak</h2>
            <p className="text-xs text-slate-400">Pastikan setelan cetak browser mengaktifkan &quot;Background graphics&quot; untuk hasil maksimal.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintNewWindow}
            className="flex items-center gap-2 px-4 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-bold rounded-lg cursor-pointer transition-colors shadow-sm text-xs"
          >
            <ExternalLink className="w-4 h-4" />
            Buka di Halaman Baru (Cetak PDF)
          </button>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700/50 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Printable Sheet Paper Area */}
      <div className="w-full max-w-4xl bg-white text-slate-900 shadow-2xl p-8 md:p-12 print-area flex flex-col justify-between min-h-[1100px] border border-slate-200">
        
        {/* VIEW 1: BERITA ACARA */}
        {type === 'berita-acara' && (
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center border-b-4 border-double border-slate-800 pb-4 space-y-1">
              <h2 className="text-2xl font-extrabold tracking-wide uppercase">BERITA ACARA HASIL PENILAIAN JURI</h2>
              <h3 className="text-lg font-bold uppercase">{pengaturan.namaAcara}</h3>
              <p className="text-sm font-semibold text-slate-700">Tingkat Kecamatan {pengaturan.kecamatan} - Kabupaten {pengaturan.kabupaten}</p>
              <p className="text-xs text-slate-500">Tempat: {pengaturan.tempat} | Tanggal: {formattedDate(pengaturan.tanggal)}</p>
            </div>

            {/* Content Text */}
            <div className="text-sm space-y-4 leading-relaxed text-justify">
              <p>
                Pada hari ini <strong>{formattedDate(pengaturan.tanggal)}</strong> bertempat di <strong>{pengaturan.tempat}</strong>, telah dilaksanakan Penilaian Lomba <strong>Cabang Maca jeung Nulis Aksara Sunda</strong> tingkat Sekolah Dasar (SD) dalam rangka kegiatan <strong>{pengaturan.namaAcara}</strong> Tingkat Kecamatan {pengaturan.kecamatan}, Kabupaten {pengaturan.kabupaten}.
              </p>
              <p>
                Berdasarkan hasil penilaian kumulatif dari Dewan Juri yang bertugas secara mandiri dan rahasia, dengan melakukan perhitungan gabungan serta kriteria pemecah seri (tie-breaker) yang ketat sesuai dengan ketentuan pedoman penyelenggaraan FTBI, maka ditetapkan nama-nama peserta terbaik berikut sebagai pemenang:
              </p>
            </div>

            {/* Juara Table */}
            <table className="w-full border-collapse text-sm my-4">
              <thead>
                <tr className="bg-slate-100 border-y-2 border-slate-800">
                  <th className="py-2.5 px-3 text-left font-bold">Peringkat Kejuaraan</th>
                  <th className="py-2.5 px-3 text-center font-bold">No. Peserta</th>
                  <th className="py-2.5 px-3 text-left font-bold">Nama Lengkap Peserta</th>
                  <th className="py-2.5 px-3 text-left font-bold">Asal Sekolah</th>
                  <th className="py-2.5 px-3 text-right font-bold">Nilai Akhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {getJuaraList().map((j, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-bold text-slate-800">{j.peringkat}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-semibold">{j.nomor}</td>
                    <td className="py-2.5 px-3 font-semibold">{j.nama}</td>
                    <td className="py-2.5 px-3 text-slate-700">{j.sekolah}</td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-blue-700">{j.nilai}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-sm text-justify">
              <p>
                Demikian berita acara ini dibuat secara jujur, objektif, dan transparan tanpa ada intervensi dari pihak manapun untuk dipergunakan sebagaimana mestinya. Keputusan Dewan Juri bersifat mutlak dan tidak dapat diganggu gugat.
              </p>
            </div>

            {/* Signature Block */}
            <div className="grid grid-cols-2 gap-8 pt-10 text-sm">
              <div className="text-center space-y-20">
                <div className="space-y-1">
                  <p className="text-slate-500">Mengetahui,</p>
                  <p className="font-bold">Ketua Panitia Pelaksana</p>
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold border-b border-slate-800 inline-block px-4 pb-0.5">
                    {formatEYDName(pengaturan.ketuaPanitia)}
                  </p>
                  {pengaturan.nipPanitia && (
                    <p className="text-xs text-slate-600">NIP. {pengaturan.nipPanitia}</p>
                  )}
                </div>
              </div>

              <div className="text-center space-y-20">
                <div className="space-y-1">
                  <p className="text-slate-500">{pengaturan.kecamatan}, {formattedDate(pengaturan.tanggal)}</p>
                  <p className="font-bold">Ketua Dewan Juri</p>
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold border-b border-slate-800 inline-block px-4 pb-0.5">
                    {formatEYDName(pengaturan.ketuaJuri)}
                  </p>
                  {pengaturan.nipJuri && (
                    <p className="text-xs text-slate-600">NIP. {pengaturan.nipJuri}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Footnote */}
            <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 pt-8 mt-12">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                Sistem Penilaian Digital Terverifikasi - FTBI SD 2026
              </span>
              <span>Kode Cetak: BA-FTBI-26-{pengaturan.kecamatan.toUpperCase()}</span>
            </div>
          </div>
        )}

        {/* VIEW 2 & 3: CERTIFICATES PIAGAM */}
        {(type === 'piagam-juri' || type === 'piagam-peserta') && (() => {
          const isJuri = type === 'piagam-juri';
          const target = isJuri 
            ? judges.find(j => j.id === selectedId) || judges[0]
            : participants.find(p => p.id === selectedId) || participants[0];

          if (!target) {
            return (
              <div className="text-center py-20 text-slate-400 italic">
                Data tidak ditemukan untuk mencetak piagam. Silakan pilih peserta/juri terlebih dahulu.
              </div>
            );
          }

          // Calculate ranking details for participants
          const rankIndex = rankedParticipants.findIndex(p => p.id === target.id);
          const isWinner = rankIndex >= 0 && rankIndex < 6;
          const participantRoleText = isWinner 
            ? `sebagai ${getJuaraLabel(rankIndex)}` 
            : 'sebagai Peserta';

          return (
            <div className="certificate-border h-full flex flex-col justify-between min-h-[680px] batik-bg">
              {/* Gold Floral Corners (Mock SVG styling inside corners) */}
              <div className="absolute top-4 left-4 text-yellow-600/25 select-none font-serif text-3xl">❀</div>
              <div className="absolute top-4 right-4 text-yellow-600/25 select-none font-serif text-3xl">❀</div>
              <div className="absolute bottom-4 left-4 text-yellow-600/25 select-none font-serif text-3xl">❀</div>
              <div className="absolute bottom-4 right-4 text-yellow-600/25 select-none font-serif text-3xl">❀</div>

              {/* Certificate Header */}
              <div className="text-center space-y-4 mt-6">
                <div className="flex justify-center mb-1">
                  <div className="relative p-2.5 rounded-full border-2 border-yellow-500 bg-amber-50">
                    <Award className="w-10 h-10 text-yellow-600" />
                  </div>
                </div>
                <div className="space-y-1">
                  <h1 className="font-serif text-3xl font-extrabold tracking-widest text-slate-800">PIAGAM PENGHARGAAN</h1>
                  <p className="text-xs font-mono tracking-widest text-slate-500 uppercase">NOMOR: 421.1/{(isJuri ? 'JRI' : 'PST')}-FTBI/2026</p>
                </div>
              </div>

              {/* Certificate Body */}
              <div className="text-center space-y-6 max-w-2xl mx-auto my-10">
                <p className="text-sm italic text-slate-600 font-serif">Diberikan penghargaan setinggi-tingginya kepada:</p>
                
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold font-serif text-slate-900 border-b-2 border-yellow-500/30 inline-block px-8 pb-1">
                    {formatEYDName(target.nama)}
                  </h2>
                  <p className="text-xs text-slate-500 font-mono">
                    {isJuri 
                      ? `NIP. ${target.nip || '-'} | Asal Instansi: ${target.instansi}`
                      : `No. Peserta: ${target.nomor} | Asal Sekolah: ${target.sekolah}`
                    }
                  </p>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed font-sans max-w-xl mx-auto">
                  {isJuri ? (
                    <span>
                      Atas dedikasi, integritas, dan pengabdian luar biasa sebagai <strong>Dewan Juri</strong> pada kegiatan <strong>{pengaturan.namaAcara}</strong> Tingkat Kecamatan {pengaturan.kecamatan}, Kabupaten {pengaturan.kabupaten} untuk Cabang Lomba <strong>Maca jeung Nulis Aksara Sunda</strong>.
                    </span>
                  ) : (
                    <span>
                      Atas prestasi luar biasa yang dicapai <strong>{participantRoleText}</strong> dalam kegiatan <strong>{pengaturan.namaAcara}</strong> Tingkat Kecamatan {pengaturan.kecamatan}, Kabupaten {pengaturan.kabupaten} untuk Cabang Lomba <strong>Maca jeung Nulis Aksara Sunda</strong>.
                    </span>
                  )}
                </p>
              </div>

              {/* Certificate Signatures */}
              <div className="grid grid-cols-3 gap-4 text-xs items-end pt-6">
                {/* Committee Chair */}
                <div className="text-center space-y-12">
                  <p className="font-bold text-slate-700">Ketua Panitia Pelaksana</p>
                  <div className="space-y-0.5">
                    <p className="font-bold border-b border-slate-400 inline-block px-2">
                      {formatEYDName(pengaturan.ketuaPanitia)}
                    </p>
                    {pengaturan.nipPanitia && (
                      <p className="text-[10px] text-slate-500">NIP. {pengaturan.nipPanitia}</p>
                    )}
                  </div>
                </div>

                {/* QR Code Verification (Mockup) */}
                <div className="text-center flex flex-col items-center justify-center space-y-2">
                  <div className="w-14 h-14 border border-slate-300 p-1 bg-white rounded-md flex items-center justify-center shadow-xs">
                    {/* Visual QR Code Representation using elegant vectors */}
                    <svg className="w-full h-full text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="2" width="6" height="6" />
                      <rect x="16" y="2" width="6" height="6" />
                      <rect x="2" y="16" width="6" height="6" />
                      <path d="M10 2h4M10 6h4M2 10v4M6 10v4M18 10v4M22 10v4M10 18v4M14 18v4M18 18h4M18 22h4" />
                    </svg>
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 tracking-wider">VERIFIKASI DIGITAL</span>
                </div>

                {/* Jury Chair */}
                <div className="text-center space-y-12">
                  <p className="font-bold text-slate-700">Ketua Dewan Juri</p>
                  <div className="space-y-0.5">
                    <p className="font-bold border-b border-slate-400 inline-block px-2">
                      {formatEYDName(pengaturan.ketuaJuri)}
                    </p>
                    {pengaturan.nipJuri && (
                      <p className="text-[10px] text-slate-500">NIP. {pengaturan.nipJuri}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      </div>
    </div>
  );
}
