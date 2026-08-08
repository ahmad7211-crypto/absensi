import React, { useState } from 'react';
import { getPresensiGuru, savePresensiGuru, getGuru, getTodayDate, addAuditLog } from '../lib/storage';
import { PresensiGuru, StatusKehadiran } from '../types';
import { Calendar, Search } from 'lucide-react';

export const PresensiGuruView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [searchQuery, setSearchQuery] = useState('');
  const [presensiList, setPresensiList] = useState<PresensiGuru[]>(getPresensiGuru());
  const guruList = getGuru();

  const filteredGuru = guruList.filter(
    (g) => g.nama.toLowerCase().includes(searchQuery.toLowerCase()) || g.nip.includes(searchQuery)
  );

  const updateStatus = (guruId: string, newStatus: StatusKehadiran) => {
    const existing = presensiList.find((p) => p.id_guru === guruId && p.tanggal === selectedDate);
    let updated;

    if (existing) {
      updated = presensiList.map((p) => (p.id === existing.id ? { ...p, status: newStatus } : p));
    } else {
      const newRecord: PresensiGuru = {
        id: 'pg_' + Date.now(),
        id_guru: guruId,
        tanggal: selectedDate,
        status: newStatus,
        late_minutes: 0,
      };
      updated = [newRecord, ...presensiList];
    }

    savePresensiGuru(updated);
    setPresensiList(updated);
    addAuditLog('Admin', 'MANUAL_ATTENDANCE_UPDATE', 'PresensiGuru', `Updated status for guru ID ${guruId} to ${newStatus}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Rekap Presensi Guru</h1>
          <p className="text-xs text-slate-500">Lihat & kelola status kehadiran guru/staf pengajar</p>
        </div>

        <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
          <Calendar className="w-4 h-4 text-indigo-600 ml-1" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari Nama Guru atau NIP..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Nama Guru</th>
                <th className="p-3">NIP</th>
                <th className="p-3">Mata Pelajaran</th>
                <th className="p-3">Jam Masuk</th>
                <th className="p-3">Jam Pulang</th>
                <th className="p-3">Status Saat Ini</th>
                <th className="p-3 text-right">Ubah Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredGuru.map((guru) => {
                const record = presensiList.find((p) => p.id_guru === guru.id && p.tanggal === selectedDate);
                const currentStatus: StatusKehadiran = record ? record.status : 'Belum Scan';

                return (
                  <tr key={guru.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{guru.nama}</td>
                    <td className="p-3 font-mono text-slate-600">{guru.nip}</td>
                    <td className="p-3 font-semibold text-indigo-700">{guru.mata_pelajaran}</td>
                    <td className="p-3 font-mono">{record?.jam_masuk || '-'}</td>
                    <td className="p-3 font-mono">{record?.jam_pulang || '-'}</td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          currentStatus === 'Hadir'
                            ? 'bg-emerald-100 text-emerald-800'
                            : currentStatus === 'Terlambat'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {currentStatus}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <select
                        value={currentStatus}
                        onChange={(e) => updateStatus(guru.id, e.target.value as StatusKehadiran)}
                        className="bg-slate-100 border border-slate-300 text-slate-800 rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none cursor-pointer"
                      >
                        <option value="Hadir">Hadir</option>
                        <option value="Terlambat">Terlambat</option>
                        <option value="Sakit">Sakit</option>
                        <option value="Izin">Izin</option>
                        <option value="Tanpa Keterangan">Tanpa Keterangan</option>
                        <option value="Belum Scan">Belum Scan</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
