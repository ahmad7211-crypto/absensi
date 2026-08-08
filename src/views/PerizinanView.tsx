import React, { useState } from 'react';
import { getPerizinan, approvePerizinan, rejectPerizinan } from '../lib/storage';
import { Perizinan } from '../types';
import { FileCheck2, Check, X, FileText } from 'lucide-react';

export const PerizinanView: React.FC = () => {
  const [perizinanList, setPerizinanList] = useState<Perizinan[]>(getPerizinan());
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredList = perizinanList.filter((p) => filterStatus === 'all' || p.status === filterStatus);

  const handleApprove = (id: string) => {
    approvePerizinan(id, 'Admin / Verifikator');
    setPerizinanList(getPerizinan());
  };

  const handleReject = (id: string) => {
    rejectPerizinan(id, 'Admin / Verifikator');
    setPerizinanList(getPerizinan());
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Manajemen Pengajuan Izin / Sakit</h1>
          <p className="text-xs text-slate-500">Verifikasi dan setujui surat pengajuan ketidakhadiran digital</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Status ({perizinanList.length})</option>
            <option value="Pending">Pending ({perizinanList.filter((p) => p.status === 'Pending').length})</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredList.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-slate-400 text-xs border border-slate-200">
            Tidak ada pengajuan izin ditemukan.
          </div>
        ) : (
          filteredList.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                      item.target_type === 'siswa' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {item.target_type}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm">{item.nama}</h3>
                  <span className="text-xs font-mono text-slate-500">({item.nis_or_nip})</span>
                </div>

                <div className="text-xs text-slate-600">
                  Jenis: <strong className="text-indigo-700">{item.tipe}</strong> | Tanggal:{' '}
                  <strong>{item.tanggal_mulai} s/d {item.tanggal_selesai}</strong>
                </div>

                <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                  "{item.alasan}"
                </p>

                <div className="text-[10px] text-slate-400 pt-1">
                  Diajukan pada: {item.created_at} | Lampiran: <span className="font-mono text-blue-600 underline">{item.bukti_file || 'Tidak ada'}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0">
                {item.status === 'Pending' ? (
                  <>
                    <button
                      onClick={() => handleApprove(item.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Check className="w-4 h-4" />
                      Setujui
                    </button>
                    <button
                      onClick={() => handleReject(item.id)}
                      className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <X className="w-4 h-4" />
                      Tolak
                    </button>
                  </>
                ) : (
                  <span
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl ${
                      item.status === 'Disetujui' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    Status: {item.status}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
