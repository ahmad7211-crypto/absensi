import React, { useState } from 'react';
import { getPresensiSiswa, getSiswa, getKelas, getTodayDate, getSettings } from '../lib/storage';
import { Printer, Calendar, FileSpreadsheet, Download } from 'lucide-react';

export const LaporanView: React.FC = () => {
  const [startDate, setStartDate] = useState(getTodayDate());
  const [endDate, setEndDate] = useState(getTodayDate());
  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  const presensiList = getPresensiSiswa();
  const siswaList = getSiswa();
  const kelasList = getKelas();
  const settings = getSettings();

  const filteredPresensi = presensiList.filter((p) => {
    const inDateRange = p.tanggal >= startDate && p.tanggal <= endDate;
    const s = siswaList.find((item) => item.id === p.id_siswa);
    const inClass = selectedClassId === 'all' || s?.id_kelas === selectedClassId;
    return inDateRange && inClass;
  });

  const totalHadir = filteredPresensi.filter((p) => p.status === 'Hadir').length;
  const totalTerlambat = filteredPresensi.filter((p) => p.status === 'Terlambat').length;
  const totalSakit = filteredPresensi.filter((p) => p.status === 'Sakit').length;
  const totalIzin = filteredPresensi.filter((p) => p.status === 'Izin').length;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Filter Control Header - Hidden when printing */}
      <div className="print:hidden bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Laporan Presensi Kehadiran PDF</h1>
          <p className="text-xs text-slate-500">Generate dan cetak laporan rekap rekapitulasi kehadiran siswa</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500">Mulai:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500">Selesai:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer"
            />
          </div>

          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Kelas</option>
            {kelasList.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama_kelas}
              </option>
            ))}
          </select>

          <button
            onClick={handlePrint}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Laporan PDF
          </button>
        </div>
      </div>

      {/* Printable Report Layout */}
      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-lg space-y-6 print:shadow-none print:border-none print:p-0">
        
        {/* Report Header */}
        <div className="border-b-2 border-slate-900 pb-4 text-center">
          <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">{settings.school_name}</h2>
          <h3 className="text-sm font-bold uppercase text-slate-700 mt-0.5">
            LAPORAN REKAPITULASI PRESENSI KEHADIRAN SISWA
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Periode: <strong>{startDate}</strong> s/d <strong>{endDate}</strong> | Tahun Ajaran {settings.school_year}
          </p>
        </div>

        {/* Executive Summary Stats */}
        <div className="grid grid-cols-4 gap-4 text-center font-bold">
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="text-[10px] text-emerald-800 uppercase">Hadir Tepat</div>
            <div className="text-lg text-emerald-600">{totalHadir}</div>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="text-[10px] text-amber-800 uppercase">Terlambat</div>
            <div className="text-lg text-amber-600">{totalTerlambat}</div>
          </div>
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="text-[10px] text-blue-800 uppercase">Sakit</div>
            <div className="text-lg text-blue-600">{totalSakit}</div>
          </div>
          <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl">
            <div className="text-[10px] text-indigo-800 uppercase">Izin</div>
            <div className="text-lg text-indigo-600">{totalIzin}</div>
          </div>
        </div>

        {/* Detailed Records Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-700 font-bold border border-slate-300">
              <tr>
                <th className="p-2 border border-slate-300">Tanggal</th>
                <th className="p-2 border border-slate-300">NIS</th>
                <th className="p-2 border border-slate-300">Nama Siswa</th>
                <th className="p-2 border border-slate-300">Kelas</th>
                <th className="p-2 border border-slate-300">Masuk</th>
                <th className="p-2 border border-slate-300">Pulang</th>
                <th className="p-2 border border-slate-300">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredPresensi.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400 border border-slate-300">
                    Tidak ada catatan presensi pada rentang tanggal ini.
                  </td>
                </tr>
              ) : (
                filteredPresensi.map((record) => {
                  const s = siswaList.find((item) => item.id === record.id_siswa);
                  const k = kelasList.find((item) => item.id === s?.id_kelas);
                  return (
                    <tr key={record.id} className="border border-slate-200">
                      <td className="p-2 font-mono border border-slate-200">{record.tanggal}</td>
                      <td className="p-2 font-mono border border-slate-200">{s?.nis}</td>
                      <td className="p-2 font-bold text-slate-900 border border-slate-200">{s?.nama}</td>
                      <td className="p-2 border border-slate-200">{k?.nama_kelas || '-'}</td>
                      <td className="p-2 font-mono border border-slate-200">{record.jam_masuk || '-'}</td>
                      <td className="p-2 font-mono border border-slate-200">{record.jam_pulang || '-'}</td>
                      <td className="p-2 font-bold border border-slate-200">{record.status}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Signatures */}
        <div className="pt-12 flex justify-between text-xs font-semibold text-center">
          <div>
            <p>Kepala Sekolah,</p>
            <div className="h-16"></div>
            <p className="font-bold underline">H. Ahmad Fauzi, M.Pd.</p>
            <p className="text-[10px] text-slate-500">NIP: 197501011999031001</p>
          </div>

          <div>
            <p>Petugas Absensi / Admin,</p>
            <div className="h-16"></div>
            <p className="font-bold underline">Siti Rahmawati, S.Pd.</p>
            <p className="text-[10px] text-slate-500">NIP: 198803222012022002</p>
          </div>
        </div>

      </div>

    </div>
  );
};
