import React, { useState, useEffect } from 'react';
import {
  getSiswa,
  getPresensiSiswa,
  getKelas,
  getTodayDate,
  getPerizinan,
  approvePerizinan,
  rejectPerizinan,
  savePresensiSiswa,
  getGuru,
} from '../lib/storage';
import { UserCheck, Clock, Calendar, UserX, Download, QrCode, FileCheck2, Check, X, ShieldAlert } from 'lucide-react';
import { UserAccount, StatusKehadiran } from '../types';

interface WaliKelasDashboardViewProps {
  currentUser: UserAccount;
  onOpenScanner: () => void;
  onNavigate: (view: string) => void;
}

export const WaliKelasDashboardView: React.FC<WaliKelasDashboardViewProps> = ({
  currentUser,
  onOpenScanner,
  onNavigate,
}) => {
  const [todayDate] = useState(getTodayDate());
  const [kelasList] = useState(getKelas());
  const [guruList] = useState(getGuru());
  const [siswaList, setSiswaList] = useState(getSiswa());
  const [presensiList, setPresensiList] = useState(getPresensiSiswa());
  const [perizinanList, setPerizinanList] = useState(getPerizinan());

  // Find linked teacher profile & homeroom class
  const teacherProfile = guruList.find((g) => g.id === currentUser.id_guru) || guruList[0];
  const assignedKelas = kelasList.find((k) => k.id_wali_kelas === teacherProfile?.id) || kelasList[0];

  const classStudents = siswaList.filter((s) => s.id_kelas === assignedKelas?.id);
  const classStudentIds = new Set(classStudents.map((s) => s.id));

  // Attendance records for this class today
  const classTodayRecords = presensiList.filter((p) => p.tanggal === todayDate && classStudentIds.has(p.id_siswa));

  const hadirCount = classTodayRecords.filter((p) => p.status === 'Hadir').length;
  const terlambatCount = classTodayRecords.filter((p) => p.status === 'Terlambat').length;
  const sakitIzinCount = classTodayRecords.filter((p) => p.status === 'Sakit' || p.status === 'Izin').length;
  const scannedIds = new Set(classTodayRecords.map((p) => p.id_siswa));
  const belumScanCount = classStudents.length - scannedIds.size;

  // Pending leave requests for class students
  const classStudentNISSet = new Set(classStudents.map((s) => s.nis));
  const pendingLeaveRequests = perizinanList.filter(
    (p) => p.target_type === 'siswa' && classStudentNISSet.has(p.nis_or_nip) && p.status === 'Pending'
  );

  const handleApprove = (id: string) => {
    approvePerizinan(id, teacherProfile.nama);
    setPerizinanList(getPerizinan());
    setPresensiList(getPresensiSiswa());
  };

  const handleReject = (id: string) => {
    rejectPerizinan(id, teacherProfile.nama);
    setPerizinanList(getPerizinan());
  };

  const updateStudentStatus = (siswaId: string, newStatus: StatusKehadiran) => {
    const existing = presensiList.find((p) => p.id_siswa === siswaId && p.tanggal === todayDate);
    let updated;
    if (existing) {
      updated = presensiList.map((p) => (p.id === existing.id ? { ...p, status: newStatus } : p));
    } else {
      updated = [
        {
          id: 'ps_' + Date.now(),
          id_siswa: siswaId,
          tanggal: todayDate,
          status: newStatus,
          late_minutes: 0,
          poin_keterlambatan: 0,
        },
        ...presensiList,
      ];
    }
    savePresensiSiswa(updated);
    setPresensiList(updated);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white rounded-3xl p-6 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold px-3 py-1 rounded-full">
            Dashboard Wali Kelas
          </span>
          <h1 className="text-2xl font-extrabold mt-2">
            Kelas {assignedKelas?.nama_kelas || 'X RPL 1'}
          </h1>
          <p className="text-xs text-emerald-100 mt-1">
            Wali Kelas: <strong>{teacherProfile?.nama}</strong> | Jumlah Siswa: <strong>{classStudents.length} Orang</strong>
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onNavigate('cetak-qr')}
            className="bg-white text-teal-900 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            Cetak Kartu QR Kelas
          </button>
          <button
            onClick={onOpenScanner}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            Scan Presensi
          </button>
        </div>
      </div>

      {/* Class Attendance Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">Hadir Tepat</span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{hadirCount}</div>
          </div>
          <UserCheck className="w-8 h-8 text-emerald-500 p-1.5 bg-emerald-50 rounded-xl" />
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">Terlambat</span>
            <div className="text-2xl font-extrabold text-amber-500 mt-1">{terlambatCount}</div>
          </div>
          <Clock className="w-8 h-8 text-amber-500 p-1.5 bg-amber-50 rounded-xl" />
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">Sakit / Izin</span>
            <div className="text-2xl font-extrabold text-blue-600 mt-1">{sakitIzinCount}</div>
          </div>
          <Calendar className="w-8 h-8 text-blue-600 p-1.5 bg-blue-50 rounded-xl" />
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">Belum Scan / Alfa</span>
            <div className="text-2xl font-extrabold text-rose-500 mt-1">{belumScanCount}</div>
          </div>
          <UserX className="w-8 h-8 text-rose-500 p-1.5 bg-rose-50 rounded-xl" />
        </div>
      </div>

      {/* Pending Leave Request Approvals for this class */}
      {pendingLeaveRequests.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-amber-200 shadow-xs">
          <h3 className="font-bold text-amber-900 text-sm flex items-center gap-2 mb-3">
            <FileCheck2 className="w-5 h-5 text-amber-600" />
            <span>Pengajuan Izin Digital Perlu Verifikasi Wali Kelas ({pendingLeaveRequests.length})</span>
          </h3>

          <div className="space-y-3">
            {pendingLeaveRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 bg-amber-50/60 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-amber-950">{req.nama} ({req.tipe})</div>
                  <div className="text-slate-600 mt-0.5">
                    Tanggal: <strong>{req.tanggal_mulai} s/d {req.tanggal_selesai}</strong> | Alasan: "{req.alasan}"
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApprove(req.id)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Setujui
                  </button>
                  <button
                    onClick={() => handleReject(req.id)}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Roster Table for Class Students */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Daftar Presensi Siswa Kelas Hari Ini</h3>
            <p className="text-xs text-slate-500">Ubah status presensi siswa secara manual bila diperlukan</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Siswa</th>
                <th className="p-3">NIS</th>
                <th className="p-3">Jam Masuk</th>
                <th className="p-3">Status Hari Ini</th>
                <th className="p-3">Poin Keterlambatan</th>
                <th className="p-3 text-right">Ubah Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classStudents.map((siswa) => {
                const record = classTodayRecords.find((p) => p.id_siswa === siswa.id);
                const currentStatus: StatusKehadiran = record ? record.status : 'Belum Scan';

                return (
                  <tr key={siswa.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-bold text-slate-800">{siswa.nama}</td>
                    <td className="p-3 font-mono text-slate-600">{siswa.nis}</td>
                    <td className="p-3 font-mono text-slate-600">{record?.jam_masuk || '-'}</td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          currentStatus === 'Hadir'
                            ? 'bg-emerald-100 text-emerald-800'
                            : currentStatus === 'Terlambat'
                            ? 'bg-amber-100 text-amber-800'
                            : currentStatus === 'Sakit' || currentStatus === 'Izin'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {currentStatus}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-amber-600">{siswa.poin_keterlambatan} Poin</td>
                    <td className="p-3 text-right">
                      <select
                        value={currentStatus}
                        onChange={(e) => updateStudentStatus(siswa.id, e.target.value as StatusKehadiran)}
                        className="bg-slate-100 border border-slate-300 text-slate-800 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none cursor-pointer"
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
