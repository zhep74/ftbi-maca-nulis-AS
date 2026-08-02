'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield, Save } from 'lucide-react';

interface JudgeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  editingJudge: any | null;
}

export default function JudgeForm({ isOpen, onClose, onSave, editingJudge }: JudgeFormProps) {
  const [formData, setFormData] = useState(() => ({
    nama: editingJudge?.nama || '',
    nip: editingJudge?.nip || '',
    instansi: editingJudge?.instansi || '',
    hp: editingJudge?.hp || '',
    username: editingJudge?.username || '',
    password: editingJudge?.password || '',
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama || !formData.username || !formData.password) {
      alert('Nama Juri, Username, dan Kata Sandi wajib diisi!');
      return;
    }
    onSave({
      ...formData,
      id: editingJudge ? editingJudge.id : `JRI-${Date.now()}`,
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
          <div className="bg-amber-600 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-yellow-300" />
              <h3 className="text-base font-bold">
                {editingJudge ? 'Ubah Data Juri' : 'Tambah Juri Baru'}
              </h3>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full cursor-pointer transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Nama Juri *</label>
              <input
                type="text"
                required
                placeholder="Nama lengkap juri dengan gelar"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">NIP (Opsional)</label>
                <input
                  type="text"
                  placeholder="Masukkan NIP jika PNS"
                  value={formData.nip}
                  onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">No. Handphone</label>
                <input
                  type="text"
                  placeholder="Contoh: 08123456789"
                  value={formData.hp}
                  onChange={(e) => setFormData({ ...formData, hp: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Asal Instansi</label>
              <input
                type="text"
                placeholder="Sekolah asal atau instansi dewan juri"
                value={formData.instansi}
                onChange={(e) => setFormData({ ...formData, instansi: e.target.value })}
                className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Nama Pengguna (Username) *</label>
                <input
                  type="text"
                  required
                  placeholder="Username untuk login"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Kata Sandi (Password) *</label>
                <input
                  type="password"
                  required
                  placeholder="Password untuk login"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-mono"
                />
              </div>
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
                className="flex items-center gap-2 px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shadow-xs hover:shadow-sm transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Data Juri
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
