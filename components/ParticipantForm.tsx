'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, UserPlus, Save } from 'lucide-react';

interface ParticipantFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  editingParticipant: any | null;
}

export default function ParticipantForm({ isOpen, onClose, onSave, editingParticipant }: ParticipantFormProps) {
  const [formData, setFormData] = useState(() => ({
    nomor: editingParticipant?.nomor || '',
    nama: editingParticipant?.nama || '',
    gender: editingParticipant?.gender || 'L',
    sekolah: editingParticipant?.sekolah || '',
    kecamatan: editingParticipant?.kecamatan || '',
    cabangLomba: editingParticipant?.cabangLomba || 'Maca jeung Nulis Aksara Sunda',
    pendamping: editingParticipant?.pendamping || '',
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nomor || !formData.nama || !formData.sekolah) {
      alert('Nomor, Nama, dan Sekolah wajib diisi!');
      return;
    }
    onSave({
      ...formData,
      id: editingParticipant ? editingParticipant.id : `PST-${Date.now()}`,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
          onClick={onClose}
        />

        {/* Modal Panel */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-150"
        >
          {/* Header */}
          <div className="bg-blue-900 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-yellow-400" />
              <h3 className="text-base font-bold">
                {editingParticipant ? 'Ubah Data Peserta' : 'Tambah Peserta Baru'}
              </h3>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full cursor-pointer transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">No. Peserta *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 001"
                  value={formData.nomor}
                  onChange={(e) => setFormData({ ...formData, nomor: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-mono"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama lengkap"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Jenis Kelamin</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all cursor-pointer bg-white"
                >
                  <option value="L">Laki-laki (L)</option>
                  <option value="P">Perempuan (P)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Kecamatan</label>
                <input
                  type="text"
                  placeholder="Nama Kecamatan"
                  value={formData.kecamatan}
                  onChange={(e) => setFormData({ ...formData, kecamatan: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Asal Sekolah *</label>
                <input
                  type="text"
                  required
                  placeholder="Nama Sekolah Dasar"
                  value={formData.sekolah}
                  onChange={(e) => setFormData({ ...formData, sekolah: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Nama Guru Pendamping</label>
                <input
                  type="text"
                  placeholder="Nama pendamping sekolah"
                  value={formData.pendamping}
                  onChange={(e) => setFormData({ ...formData, pendamping: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Mata Lomba / Cabang</label>
              <input
                type="text"
                disabled
                value={formData.cabangLomba}
                className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-slate-500 select-none cursor-not-allowed font-medium"
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-xs hover:shadow-sm transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Data
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
