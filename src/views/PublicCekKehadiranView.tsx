import React, { useState } from 'react';
import { getSiswa, getPresensiSiswa, getKelas } from '../lib/storage';
import { Siswa, PresensiSiswa, Kelas } from '../types';
import { Search, GraduationCap, Calendar, UserCheck, Clock, UserX, ArrowLeft, Award } from 'lucide-react';

interface PublicCekKehadiranViewProps {
  onBackToDashboard?: () => void;
}

export const PublicCekKehadiranView: React.FC<PublicCekKehadiranViewProps> = ({ onBackToDashboard }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSiswa, setSelectedSiswa] = useState<Siswa | null>(null);
  const [studentHistory, setStudentHistory] = useState<PresensiSiswa[]>([]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    const allSiswa = getSiswa();
    const found = allSiswa.find((s) => s.nis.toLowerCase() === q || s.nama.toLowerCase().includes(q));

    if (found) {
      setSelectedSiswa(found);
      const history = getPresensiSiswa().filter((p) => p.id_siswa === found.id);
      setStudentHistory(history);
    } else {
      setSelectedSiswa(null);
      setStudentHistory([]);
    }
  };

  const kelasList = getKelas();
  const kelasObj = selectedSiswa ? kelasList.find((k) => k.id === selectedSiswa.id_kelas) : null;

  const totalHadir = studentHistory.filter((p) => p.status === 'Hadir').length;
  const totalTerlambat = studentHistory.filter((p) => p.status === 'Terlambat').length;
  const totalSakitIzin = studentHistory.filter((p) => p.status === 'Sakit' || p.status === 'Izin').length;

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        {onBackToDashboard && (
          <button
            onClick={onBackToDashboard}
            className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Dashboard
          </button>
        )}
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Portal Orang Tua & Siswa
        </span>
      </div>

      {/* Main Search Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-1">
            <GraduationCap className="w-4 h-4" />
            <span>Pencarian Kehadiran Mandiri</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Cek Rekap Kehadiran Siswa</h2>
          <p className="text-xs text-slate-500 mt-1">
            Ketikkan NIS (Nomor Induk Siswa) atau Nama Lengkap siswa untuk melihat riwayat absensi.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Contoh: 20241001 atau Aditya Pratama"
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            required
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Cari Siswa
          </button>
        </form>

        {selectedSiswa && (
          <div className="space-y-6 pt-4 border-t border-slate-100">
            
            {/* Student Profile Box */}
            <div className="p-5 bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-[10px] font-bold px-2 py-0.5 rounded-md">
                  Profil Siswa Terdaftar
                </span>
                <h3 className="text-lg font-bold mt-1">{selectedSiswa.nama}</h3>
                <p className="text-xs text-slate-300">
                  NIS: <strong>{selectedSiswa.nis}</strong> | Kelas: <strong>{kelasObj?.nama_kelas || '-'}</strong> | Gender: {selectedSiswa.jenis_kelamin}
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl text-right shrink-0 border border-white/10">
                <div className="text-[10px] uppercase font-bold text-slate-300">Akumulasi Poin Keterlambatan</div>
                <div className="text-xl font-black text-amber-400 mt-0.5 flex items-center justify-end gap-1">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span>{selectedSiswa.poin_keterlambatan} Poin</span>
                </div>
              </div>
            </div>

            {/* Attendance Stats Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                <span className="text-[10px] font-bold text-emerald-800 uppercase">Hadir Tepat</span>
                <div className="text-xl font-black text-emerald-600 mt-0.5">{totalHadir}</div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-center">
                <span className="text-[10px] font-bold text-amber-800 uppercase">Terlambat</span>
                <div className="text-xl font-black text-amber-600 mt-0.5">{totalTerlambat}</div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-center">
                <span className="text-[10px] font-bold text-blue-800 uppercase">Sakit / Izin</span>
                <div className="text-xl font-black text-blue-600 mt-0.5">{totalSakitIzin}</div>
              </div>
            </div>

            {/* Attendance History Table */}
            <div>
              <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Riwayat Presensi Terbaru:</h4>
              {studentHistory.length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center">Belum ada riwayat presensi tercatat untuk siswa ini.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Tanggal</th>
                        <th className="p-3">Jam Masuk</th>
                        <th className="p-3">Jam Pulang</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {studentHistory.map((item) => (
                        <tr key={item.id}>
                          <td className="p-3 font-semibold text-slate-800">{item.tanggal}</td>
                          <td className="p-3 font-mono">{item.jam_masuk || '-'}</td>
                          <td className="p-3 font-mono">{item.jam_pulang || '-'}</td>
                          <td className="p-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                item.status === 'Hadir'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : item.status === 'Terlambat'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="p-3 text-slate-500">{item.keterangan || (item.late_minutes ? `Terlambat ${item.late_minutes}m` : '-')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}
      </div>

    </div>
  );
};
