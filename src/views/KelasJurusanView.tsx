import React, { useState } from 'react';
import { getJurusan, saveJurusan, getKelas, saveKelas, getGuru, addAuditLog } from '../lib/storage';
import { Jurusan, Kelas, Guru } from '../types';
import { Plus, Edit2, Trash2, Building2, GraduationCap, UserCheck, X } from 'lucide-react';

export const KelasJurusanView: React.FC = () => {
  const [jurusanList, setJurusanList] = useState<Jurusan[]>(getJurusan());
  const [kelasList, setKelasList] = useState<Kelas[]>(getKelas());
  const [guruList] = useState<Guru[]>(getGuru());

  // Jurusan Form State
  const [isJurusanModalOpen, setIsJurusanModalOpen] = useState(false);
  const [editingJurusan, setEditingJurusan] = useState<Jurusan | null>(null);
  const [namaJurusan, setNamaJurusan] = useState('');
  const [kodeJurusan, setKodeJurusan] = useState('');

  // Kelas Form State
  const [isKelasModalOpen, setIsKelasModalOpen] = useState(false);
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);
  const [tingkat, setTingkat] = useState<'X' | 'XI' | 'XII'>('X');
  const [idJurusan, setIdJurusan] = useState('');
  const [indexKelas, setIndexKelas] = useState('1');
  const [idWaliKelas, setIdWaliKelas] = useState('');

  // JURUSAN HANDLERS
  const handleOpenJurusan = (j?: Jurusan) => {
    if (j) {
      setEditingJurusan(j);
      setNamaJurusan(j.nama_jurusan);
      setKodeJurusan(j.kode_jurusan);
    } else {
      setEditingJurusan(null);
      setNamaJurusan('');
      setKodeJurusan('');
    }
    setIsJurusanModalOpen(true);
  };

  const handleSaveJurusan = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingJurusan) {
      const updated = jurusanList.map((j) =>
        j.id === editingJurusan.id ? { ...j, nama_jurusan: namaJurusan, kode_jurusan: kodeJurusan } : j
      );
      saveJurusan(updated);
      setJurusanList(updated);
      addAuditLog('Admin', 'UPDATE_JURUSAN', 'Jurusan', `Updated jurusan ${kodeJurusan}`);
    } else {
      const newJ: Jurusan = {
        id: 'j_' + Date.now(),
        nama_jurusan: namaJurusan,
        kode_jurusan: kodeJurusan,
      };
      const updated = [...jurusanList, newJ];
      saveJurusan(updated);
      setJurusanList(updated);
      addAuditLog('Admin', 'CREATE_JURUSAN', 'Jurusan', `Created jurusan ${kodeJurusan}`);
    }
    setIsJurusanModalOpen(false);
  };

  const handleDeleteJurusan = (id: string) => {
    if (confirm('Hapus jurusan ini?')) {
      const updated = jurusanList.filter((j) => j.id !== id);
      saveJurusan(updated);
      setJurusanList(updated);
    }
  };

  // KELAS HANDLERS
  const handleOpenKelas = (k?: Kelas) => {
    if (k) {
      setEditingKelas(k);
      setTingkat(k.tingkat);
      setIdJurusan(k.id_jurusan);
      setIndexKelas(k.index_kelas);
      setIdWaliKelas(k.id_wali_kelas || '');
    } else {
      setEditingKelas(null);
      setTingkat('X');
      setIdJurusan(jurusanList[0]?.id || '');
      setIndexKelas('1');
      setIdWaliKelas('');
    }
    setIsKelasModalOpen(true);
  };

  const handleSaveKelas = (e: React.FormEvent) => {
    e.preventDefault();
    const jObj = jurusanList.find((j) => j.id === idJurusan);
    const namaKelasGenerated = `${tingkat} ${jObj ? jObj.kode_jurusan : 'UMUM'} ${indexKelas}`;

    if (editingKelas) {
      const updated = kelasList.map((k) =>
        k.id === editingKelas.id
          ? {
              ...k,
              tingkat,
              id_jurusan: idJurusan,
              index_kelas: indexKelas,
              nama_kelas: namaKelasGenerated,
              id_wali_kelas: idWaliKelas || undefined,
            }
          : k
      );
      saveKelas(updated);
      setKelasList(updated);
      addAuditLog('Admin', 'UPDATE_KELAS', 'Kelas', `Updated kelas ${namaKelasGenerated}`);
    } else {
      const newK: Kelas = {
        id: 'k_' + Date.now(),
        tingkat,
        id_jurusan: idJurusan,
        index_kelas: indexKelas,
        nama_kelas: namaKelasGenerated,
        id_wali_kelas: idWaliKelas || undefined,
      };
      const updated = [...kelasList, newK];
      saveKelas(updated);
      setKelasList(updated);
      addAuditLog('Admin', 'CREATE_KELAS', 'Kelas', `Created kelas ${namaKelasGenerated}`);
    }
    setIsKelasModalOpen(false);
  };

  const handleDeleteKelas = (id: string) => {
    if (confirm('Hapus kelas ini?')) {
      const updated = kelasList.filter((k) => k.id !== id);
      saveKelas(updated);
      setKelasList(updated);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Manajemen Kelas & Jurusan</h1>
        <p className="text-xs text-slate-500 mt-0.5">Kelola data keahlian jurusan, rombel kelas, dan penugasan Wali Kelas</p>
      </div>

      {/* JURUSAN SECTION */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-slate-900 text-sm">Daftar Jurusan Keahlian</h2>
          </div>
          <button
            onClick={() => handleOpenJurusan()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Jurusan
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {jurusanList.map((j) => (
            <div key={j.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md font-mono">
                  {j.kode_jurusan}
                </span>
                <div className="font-bold text-xs text-slate-800 mt-1">{j.nama_jurusan}</div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenJurusan(j)}
                  className="p-1 hover:bg-slate-200 rounded text-slate-600 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteJurusan(j.id)}
                  className="p-1 hover:bg-rose-100 rounded text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KELAS SECTION */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-600" />
            <h2 className="font-bold text-slate-900 text-sm">Daftar Rombongan Belajar (Kelas) & Wali Kelas</h2>
          </div>
          <button
            onClick={() => handleOpenKelas()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Kelas
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Nama Kelas</th>
                <th className="p-3">Tingkat</th>
                <th className="p-3">Jurusan</th>
                <th className="p-3">Index</th>
                <th className="p-3">Wali Kelas Assigned</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {kelasList.map((k) => {
                const jObj = jurusanList.find((j) => j.id === k.id_jurusan);
                const waliObj = guruList.find((g) => g.id === k.id_wali_kelas);
                return (
                  <tr key={k.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{k.nama_kelas}</td>
                    <td className="p-3 font-semibold text-slate-700">{k.tingkat}</td>
                    <td className="p-3 font-mono text-blue-700">{jObj?.nama_jurusan || '-'}</td>
                    <td className="p-3 font-mono">{k.index_kelas}</td>
                    <td className="p-3">
                      {waliObj ? (
                        <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-emerald-600" />
                          {waliObj.nama}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Belum ditentukan</span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={() => handleOpenKelas(k)}
                        className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer inline-block"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteKelas(k.id)}
                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer inline-block"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* JURUSAN MODAL */}
      {isJurusanModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingJurusan ? 'Edit Jurusan' : 'Tambah Jurusan Baru'}
              </h3>
              <button onClick={() => setIsJurusanModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJurusan} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kode Jurusan (Singkatan)</label>
                <input
                  type="text"
                  value={kodeJurusan}
                  onChange={(e) => setKodeJurusan(e.target.value)}
                  placeholder="Contoh: RPL"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Jurusan</label>
                <input
                  type="text"
                  value={namaJurusan}
                  onChange={(e) => setNamaJurusan(e.target.value)}
                  placeholder="Contoh: Rekayasa Perangkat Lunak"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsJurusanModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* KELAS MODAL */}
      {isKelasModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm">{editingKelas ? 'Edit Kelas' : 'Tambah Kelas Baru'}</h3>
              <button onClick={() => setIsKelasModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveKelas} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tingkat</label>
                  <select
                    value={tingkat}
                    onChange={(e) => setTingkat(e.target.value as 'X' | 'XI' | 'XII')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="X">X</option>
                    <option value="XI">XI</option>
                    <option value="XII">XII</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jurusan</label>
                  <select
                    value={idJurusan}
                    onChange={(e) => setIdJurusan(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {jurusanList.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.kode_jurusan}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Index</label>
                  <input
                    type="text"
                    value={indexKelas}
                    onChange={(e) => setIndexKelas(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tugaskan Guru Sebagai Wali Kelas</label>
                <select
                  value={idWaliKelas}
                  onChange={(e) => setIdWaliKelas(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Pilih Guru Wali Kelas --</option>
                  {guruList.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama} ({g.mata_pelajaran})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsKelasModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
                >
                  Simpan Kelas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
