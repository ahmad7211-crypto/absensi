import React, { useState } from 'react';
import { getHariLibur, saveHariLibur, addAuditLog } from '../lib/storage';
import { HariLibur } from '../types';
import { Plus, CalendarOff, Trash2, Sparkles, X } from 'lucide-react';

export const HariLiburView: React.FC = () => {
  const [holidays, setHolidays] = useState<HariLibur[]>(getHariLibur());
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [tanggalMulai, setTanggalMulai] = useState(new Date().toISOString().split('T')[0]);
  const [tanggalSelesai, setTanggalSelesai] = useState(new Date().toISOString().split('T')[0]);
  const [keterangan, setKeterangan] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newH: HariLibur = {
      id: 'hl_' + Date.now(),
      tanggal_mulai: tanggalMulai,
      tanggal_selesai: tanggalSelesai,
      keterangan,
    };
    const updated = [newH, ...holidays];
    saveHariLibur(updated);
    setHolidays(updated);
    addAuditLog('Admin', 'CREATE_HOLIDAY', 'HariLibur', `Added holiday ${keterangan}`);
    setIsModalOpen(false);
    setKeterangan('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Hapus tanggal libur ini?')) {
      const updated = holidays.filter((h) => h.id !== id);
      saveHariLibur(updated);
      setHolidays(updated);
      addAuditLog('Admin', 'DELETE_HOLIDAY', 'HariLibur', `Deleted holiday ID ${id}`);
    }
  };

  // Auto-generate Weekends for Current Month
  const handleGenerateWeekends = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const newHolidays: HariLibur[] = [];
    const date = new Date(year, month, 1);

    while (date.getMonth() === month) {
      const day = date.getDay();
      if (day === 0 || day === 6) {
        // Sunday (0) or Saturday (6)
        const dStr = date.toISOString().split('T')[0];
        if (!holidays.some((h) => dStr >= h.tanggal_mulai && dStr <= h.tanggal_selesai)) {
          newHolidays.push({
            id: 'hl_auto_' + Date.now() + Math.random(),
            tanggal_mulai: dStr,
            tanggal_selesai: dStr,
            keterangan: day === 0 ? 'Hari Minggu' : 'Hari Sabtu (Akhir Pekan)',
          });
        }
      }
      date.setDate(date.getDate() + 1);
    }

    if (newHolidays.length > 0) {
      const updated = [...newHolidays, ...holidays];
      saveHariLibur(updated);
      setHolidays(updated);
      addAuditLog('Admin', 'AUTO_GENERATE_WEEKENDS', 'HariLibur', `Generated ${newHolidays.length} weekend holidays`);
      alert(`Berhasil menambahkan ${newHolidays.length} tanggal akhir pekan ke daftar hari libur!`);
    } else {
      alert('Semua tanggal akhir pekan bulan ini sudah ada di daftar hari libur.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Manajemen Hari Libur Sekolah</h1>
          <p className="text-xs text-slate-500">Scanner otomatis menolak presensi pada tanggal yang ditandai libur</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerateWeekends}
            className="bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            Auto-Generate Weekend Bulan Ini
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Hari Libur
          </button>
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Tanggal Mulai</th>
                <th className="p-3">Tanggal Selesai</th>
                <th className="p-3">Keterangan / Nama Hari Libur</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {holidays.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400">
                    Belum ada tanggal libur yang ditambahkan.
                  </td>
                </tr>
              ) : (
                holidays.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-800">{item.tanggal_mulai}</td>
                    <td className="p-3 font-mono font-bold text-slate-800">{item.tanggal_selesai}</td>
                    <td className="p-3 font-semibold text-slate-900">{item.keterangan}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer inline-block"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm">Tambah Hari Libur Baru</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Selesai</label>
                  <input
                    type="date"
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan Hari Libur</label>
                <input
                  type="text"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Contoh: Libur Hari Raya Nyepi"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  Simpan Hari Libur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
