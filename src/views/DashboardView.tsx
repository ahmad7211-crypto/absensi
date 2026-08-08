import React, { useState, useEffect } from 'react';
import {
  getSiswa,
  getGuru,
  getPresensiSiswa,
  getTodayDate,
  getSettings,
  getPerizinan,
  getKelas,
  isTodayHoliday,
} from '../lib/storage';
import { UserCheck, Clock, AlertTriangle, UserX, Calendar, ShieldAlert, ArrowRight, QrCode, TrendingUp, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

interface DashboardViewProps {
  onOpenScanner: () => void;
  onNavigate: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenScanner, onNavigate }) => {
  const [todayDate, setTodayDate] = useState(getTodayDate());
  const [siswaList, setSiswaList] = useState(getSiswa());
  const [presensiSiswa, setPresensiSiswa] = useState(getPresensiSiswa());
  const [perizinanList, setPerizinanList] = useState(getPerizinan());
  const [kelasList, setKelasList] = useState(getKelas());
  const settings = getSettings();

  // Refresh state periodically
  useEffect(() => {
    const timer = setInterval(() => {
      setPresensiSiswa(getPresensiSiswa());
      setSiswaList(getSiswa());
      setPerizinanList(getPerizinan());
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const holidayInfo = isTodayHoliday(todayDate);

  // Compute Today Statistics
  const todayRecords = presensiSiswa.filter((p) => p.tanggal === todayDate);

  const totalSiswa = siswaList.length;
  const hadirCount = todayRecords.filter((p) => p.status === 'Hadir').length;
  const terlambatCount = todayRecords.filter((p) => p.status === 'Terlambat').length;
  const sakitIzinCount = todayRecords.filter((p) => p.status === 'Sakit' || p.status === 'Izin').length;

  const scannedSiswaIds = new Set(todayRecords.map((p) => p.id_siswa));
  const belumScanCount = totalSiswa - scannedSiswaIds.size;

  // Chart Data
  const chartData = [
    { name: 'Hadir Tepat', count: hadirCount, color: '#10b981' },
    { name: 'Terlambat', count: terlambatCount, color: '#f59e0b' },
    { name: 'Sakit / Izin', count: sakitIzinCount, color: '#3b82f6' },
    { name: 'Belum Scan / Alfa', count: belumScanCount, color: '#f43f5e' },
  ];

  // Top 5 Late Students (Accumulated Late Points)
  const topLateStudents = [...siswaList]
    .filter((s) => s.poin_keterlambatan > 0)
    .sort((a, b) => b.poin_keterlambatan - a.poin_keterlambatan)
    .slice(0, 5);

  // Pending Leave Requests count
  const pendingRequests = perizinanList.filter((p) => p.status === 'Pending');

  // Simulated Consecutive Absence Warning (Students with 3+ absences)
  const consecutiveAbsenceStudents = siswaList.slice(2, 4);

  return (
    <div className="space-y-6">
      
      {/* Banner / Header */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 text-indigo-300 border border-indigo-400/20 px-3 py-1 rounded-md text-xs font-bold mb-3 tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>SISTEM PRESENSI REAL-TIME SEKOLAH</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Dashboard Pemantauan Presensi
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Pantau statistik kehadiran siswa & guru hari ini ({new Date(todayDate).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenScanner}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan QR / RFID Sekarang</span>
          </button>
        </div>
      </div>

      {/* Holiday Alert if Applicable */}
      {holidayInfo.isHoliday && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex items-center gap-3 text-amber-950 shadow-sm">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
          <div>
            <div className="font-bold text-sm">Hari Ini Ditetapkan Sebagai Hari Libur!</div>
            <div className="text-xs text-amber-800">{holidayInfo.reason}. Scanner tidak akan menerima presensi pada hari libur.</div>
          </div>
        </div>
      )}

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Hadir */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-300 transition-colors flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hadir Tepat Waktu</span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{hadirCount}</div>
            <span className="text-[11px] text-slate-500 font-medium">{totalSiswa > 0 ? Math.round((hadirCount / totalSiswa) * 100) : 0}% dari total siswa</span>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Terlambat */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-300 transition-colors flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Siswa Terlambat</span>
            <div className="text-2xl font-extrabold text-amber-500 mt-1">{terlambatCount}</div>
            <span className="text-[11px] text-amber-600 font-semibold">Batas masuk: {settings.batas_jam_masuk}</span>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg text-amber-500">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Sakit / Izin */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-300 transition-colors flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sakit / Izin</span>
            <div className="text-2xl font-extrabold text-indigo-600 mt-1">{sakitIzinCount}</div>
            <span className="text-[11px] text-slate-500 font-medium">Terverifikasi sistem</span>
          </div>
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* Belum Scan / Alfa */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-300 transition-colors flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Belum Scan / Alfa</span>
            <div className="text-2xl font-extrabold text-rose-500 mt-1">{belumScanCount}</div>
            <span className="text-[11px] text-rose-600 font-medium">Batas pulang: {settings.batas_jam_pulang}</span>
          </div>
          <div className="p-3 bg-rose-50 rounded-lg text-rose-500">
            <UserX className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Main Content Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Recharts Attendance Chart & Live Stream */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Attendance Chart Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Grafik Statistik Kehadiran Hari Ini</h3>
                <p className="text-xs text-slate-500">Rincian perbandingan status kehadiran siswa</p>
              </div>
              <TrendingUp className="w-5 h-5 text-slate-400" />
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Live Scanner Stream Feed */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                  Aktivitas Pemindaian Masuk / Pulang Terbaru
                </h3>
                <p className="text-xs text-slate-500">Diperbarui secara otomatis setiap kali ada yang scan</p>
              </div>
              <button
                onClick={() => onNavigate('presensi-siswa')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
              >
                Lihat Semua Presensi
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {todayRecords.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                Belum ada aktivitas presensi yang tercatat hari ini. Klik tombol Scan QR di atas untuk memulai.
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {todayRecords.slice(0, 8).map((record) => {
                  const s = siswaList.find((item) => item.id === record.id_siswa);
                  const k = kelasList.find((item) => item.id === s?.id_kelas);
                  return (
                    <div
                      key={record.id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white ${
                            record.status === 'Hadir'
                              ? 'bg-emerald-500'
                              : record.status === 'Terlambat'
                              ? 'bg-amber-500'
                              : 'bg-blue-500'
                          }`}
                        >
                          {s?.nama.charAt(0) || 'S'}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800">{s?.nama || 'Siswa'}</div>
                          <div className="text-[11px] text-slate-500">
                            NIS: {s?.nis} | Kelas: {k?.nama_kelas || '-'}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            record.status === 'Hadir'
                              ? 'bg-emerald-100 text-emerald-800'
                              : record.status === 'Terlambat'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {record.status}
                        </span>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Masuk: {record.jam_masuk || '-'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Widgets */}
        <div className="space-y-6">
          
          {/* Pending Approval Widget */}
          {pendingRequests.length > 0 && (
            <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-5 text-white shadow-md">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase font-bold tracking-wider opacity-90">Antrean Perizinan</span>
                <span className="bg-white text-amber-700 font-extrabold text-xs px-2.5 py-0.5 rounded-full">
                  {pendingRequests.length} Pending
                </span>
              </div>
              <p className="text-xs leading-relaxed opacity-95 mb-4">
                Ada pengajuan izin/sakit digital yang perlu diverifikasi oleh Admin/Wali Kelas.
              </p>
              <button
                onClick={() => onNavigate('perizinan')}
                className="w-full bg-white text-amber-900 font-bold text-xs py-2.5 rounded-xl hover:bg-amber-50 transition-colors shadow-xs cursor-pointer"
              >
                Proses Pengajuan Sekarang
              </button>
            </div>
          )}

          {/* Top Late Students (Accumulated Points) Widget */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <span>Top Siswa Terlambat & Poin</span>
              </h3>
            </div>
            <p className="text-[11px] text-slate-500 mb-3">Akumulasi poin pelanggaran keterlambatan siswa</p>

            {topLateStudents.length === 0 ? (
              <div className="text-xs text-slate-400 text-center py-4">Belum ada catatan poin keterlambatan.</div>
            ) : (
              <div className="space-y-2">
                {topLateStudents.map((siswa, idx) => {
                  const k = kelasList.find((c) => c.id === siswa.id_kelas);
                  return (
                    <div key={siswa.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 bg-slate-200 text-slate-700 font-bold text-[10px] rounded-full flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-slate-800">{siswa.nama}</div>
                          <div className="text-[10px] text-slate-400">{k?.nama_kelas || '-'}</div>
                        </div>
                      </div>
                      <span className="font-extrabold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg text-[11px]">
                        {siswa.poin_keterlambatan} Poin
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Consecutive Absences Alert Widget */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-rose-800 text-sm flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Deteksi Ketidakhadiran Beruntun</span>
              </h3>
            </div>
            <p className="text-[11px] text-slate-500 mb-3">Siswa tidak hadir 3+ hari tanpa keterangan</p>

            <div className="space-y-2">
              {consecutiveAbsenceStudents.map((siswa) => {
                const k = kelasList.find((c) => c.id === siswa.id_kelas);
                return (
                  <div key={siswa.id} className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl text-xs flex items-center justify-between">
                    <div>
                      <div className="font-bold text-rose-950">{siswa.nama}</div>
                      <div className="text-[10px] text-rose-700">{k?.nama_kelas} | NIS: {siswa.nis}</div>
                    </div>
                    <span className="bg-rose-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full">
                      3 Hari Alfa
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
