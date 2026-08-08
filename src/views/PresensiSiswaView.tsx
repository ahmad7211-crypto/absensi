import React, { useState } from 'react';
import { getPresensiSiswa, savePresensiSiswa, getSiswa, getKelas, getTodayDate, addAuditLog, getSettings } from '../lib/storage';
import { PresensiSiswa, StatusKehadiran } from '../types';
import { Calendar, Filter, UserCheck, Search, Edit2, Save } from 'lucide-react';

export const PresensiSiswaView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [selectedKelas, setSelectedKelas] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [presensiList, setPresensiList] = useState<PresensiSiswa[]>(getPresensiSiswa());
  const siswaList = getSiswa();
  const kelasList = getKelas();
  const settings = getSettings();

  // Filter students based on class & search
  const filteredSiswa = siswaList.filter((s) => {
    const matchClass = selectedKelas === 'all' || s.id_kelas === selectedKelas;
    const matchSearch = s.nama.toLowerCase().includes(searchQuery.toLowerCase()) || s.nis.includes(searchQuery);
    return matchClass && matchSearch;
  });

  const updateStatus = (siswaId: string, newStatus: StatusKehadiran) => {
    const existing = presensiList.find((p) => p.id_siswa === siswaId && p.tanggal === selectedDate);
    let updated;

    if (existing) {
      updated = presensiList.map((p) => (p.id === existing.id ? { ...p, status: newStatus } : p));
    } else {
      const newRecord: PresensiSiswa = {
        id: 'ps_' + Date.now(),
        id_siswa: siswaId,
        tanggal: selectedDate,
        status: newStatus,
        late_minutes: 0,
        poin_keterlambatan: 0,
      };
      updated = [newRecord, ...presensiList];
    }

    savePresensiSiswa(updated);
    setPresensiList(updated);
    addAuditLog('Admin', 'MANUAL_ATTENDANCE_UPDATE', 'PresensiSiswa', `Updated status for siswa ID ${siswaId} to ${newStatus}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Rekap Presensi Siswa</h1>
          <p className="text-xs text-slate-500">Lihat & sesuaikan status kehadiran siswa secara manual</p>
        </div>

        <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
          <Calendar className="w-4 h-4 text-blue-600 ml-1" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari Nama / NIS Siswa..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedKelas}
            onChange={(e) => setSelectedKelas(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Kelas</option>
            {kelasList.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama_kelas}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="Hadir">Hadir</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Sakit">Sakit</option>
            <option value="Izin">Izin</option>
            <option value="Tanpa Keterangan">Tanpa Keterangan (Alfa)</option>
            <option value="Belum Scan">Belum Scan</option>
          </select>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Nama Siswa</th>
                <th className="p-3">NIS</th>
                <th className="p-3">Kelas</th>
                <th className="p-3">Jam Masuk</th>
                <th className="p-3">Jam Pulang</th>
                <th className="p-3">Status Saat Ini</th>
                <th className="p-3">Keterangan / Terlambat</th>
                <th className="p-3 text-right">Ubah Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSiswa.map((siswa) => {
                const k = kelasList.find((c) => c.id === siswa.id_kelas);
                const record = presensiList.find((p) => p.id_siswa === siswa.id && p.tanggal === selectedDate);
                const currentStatus: StatusKehadiran = record ? record.status : 'Belum Scan';

                if (selectedStatus !== 'all' && currentStatus !== selectedStatus) return null;

                return (
                  <tr key={siswa.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{siswa.nama}</td>
                    <td className="p-3 font-mono text-slate-600">{siswa.nis}</td>
                    <td className="p-3 font-semibold text-blue-700">{k?.nama_kelas || '-'}</td>
                    <td className="p-3 font-mono">{record?.jam_masuk || '-'}</td>
                    <td className="p-3 font-mono">{record?.jam_pulang || '-'}</td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          currentStatus === 'Hadir'
                            ? 'bg-emerald-100 text-emerald-800'
                            : currentStatus === 'Terlambat'
                            ? 'bg-amber-100 text-amber-800'
                            : currentStatus === 'Sakit' || currentStatus === 'Izin'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {currentStatus}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">
                      {record?.keterangan || (record?.late_minutes ? `${record.late_minutes} Menit` : '-')}
                    </td>
                    <td className="p-3 text-right">
                      <select
                        value={currentStatus}
                        onChange={(e) => updateStatus(siswa.id, e.target.value as StatusKehadiran)}
                        className="bg-slate-100 border border-slate-300 text-slate-800 rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none cursor-pointer"
                      >
                        <option value="Hadir">Hadir</option>
                        <option value="Terlambat">Terlambat</option>
                        <option value="Sakit">Sakit</option>
                        <option value="Izin">Izin</option>
                        <option value="Tanpa Keterangan">Tanpa Keterangan (Alfa)</option>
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
