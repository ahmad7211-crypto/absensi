import React, { useState } from 'react';
import { getGuru, saveGuru, addAuditLog } from '../lib/storage';
import { Guru } from '../types';
import { Plus, Search, Edit2, Trash2, Download, Upload, QrCode, X } from 'lucide-react';
import QRCode from 'qrcode';

export const GuruView: React.FC = () => {
  const [guruList, setGuruList] = useState<Guru[]>(getGuru());
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGuru, setEditingGuru] = useState<Guru | null>(null);

  const [nip, setNip] = useState('');
  const [nama, setNama] = useState('');
  const [mataPelajaran, setMataPelajaran] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [rfidCode, setRfidCode] = useState('');
  const [noHp, setNoHp] = useState('');

  // QR Modal
  const [qrModalData, setQrModalData] = useState<{ guru: Guru; qrUrl: string } | null>(null);

  // CSV Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');

  const filteredGuru = guruList.filter(
    (g) => g.nama.toLowerCase().includes(searchQuery.toLowerCase()) || g.nip.includes(searchQuery)
  );

  const handleOpenForm = (guru?: Guru) => {
    if (guru) {
      setEditingGuru(guru);
      setNip(guru.nip);
      setNama(guru.nama);
      setMataPelajaran(guru.mata_pelajaran);
      setJenisKelamin(guru.jenis_kelamin);
      setRfidCode(guru.rfid_code || '');
      setNoHp(guru.no_hp);
    } else {
      setEditingGuru(null);
      setNip('');
      setNama('');
      setMataPelajaran('');
      setJenisKelamin('Laki-laki');
      setRfidCode('');
      setNoHp('08');
    }
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGuru) {
      const updated = guruList.map((g) =>
        g.id === editingGuru.id
          ? { ...g, nip, nama, mata_pelajaran: mataPelajaran, jenis_kelamin: jenisKelamin, rfid_code: rfidCode, no_hp: noHp }
          : g
      );
      saveGuru(updated);
      setGuruList(updated);
      addAuditLog('Admin', 'UPDATE_GURU', 'Guru', `Updated guru ${nama} (${nip})`);
    } else {
      const newGuru: Guru = {
        id: 'g_' + Date.now(),
        nip,
        nama,
        mata_pelajaran: mataPelajaran,
        jenis_kelamin: jenisKelamin,
        rfid_code: rfidCode || `RF-${Math.floor(880000 + Math.random() * 10000)}`,
        no_hp: noHp,
      };
      const updated = [newGuru, ...guruList];
      saveGuru(updated);
      setGuruList(updated);
      addAuditLog('Admin', 'CREATE_GURU', 'Guru', `Created guru ${nama} (${nip})`);
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data guru ini?')) {
      const updated = guruList.filter((g) => g.id !== id);
      saveGuru(updated);
      setGuruList(updated);
      addAuditLog('Admin', 'DELETE_GURU', 'Guru', `Deleted guru ID: ${id}`);
    }
  };

  const handleShowQr = async (guru: Guru) => {
    try {
      const url = await QRCode.toDataURL(guru.nip, { width: 300, margin: 2 });
      setQrModalData({ guru, qrUrl: url });
    } catch (e) {
      console.error(e);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['id', 'nip', 'nama', 'mata_pelajaran', 'jenis_kelamin', 'rfid_code', 'no_hp'];
    const rows = guruList.map((g) =>
      [g.id, g.nip, `"${g.nama}"`, `"${g.mata_pelajaran}"`, g.jenis_kelamin, g.rfid_code || '', g.no_hp].join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `data_guru_export_${Date.now()}.csv`;
    a.click();
  };

  // CSV Import Parse
  const handleImportCSVSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvText.trim()) return;

    const lines = csvText.trim().split('\n');
    const newItems: Guru[] = [];

    lines.forEach((line, idx) => {
      if (idx === 0 && line.toLowerCase().includes('nip')) return; // Header
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length >= 3) {
        const nipVal = cols[0];
        const namaVal = cols[1];
        const mapelVal = cols[2] || 'Pengajar';
        const jkVal = (cols[3] || '').toLowerCase().includes('p') ? 'Perempuan' : 'Laki-laki';
        const rfidVal = cols[4] || `RF-${Math.floor(880000 + Math.random() * 10000)}`;
        const hpVal = cols[5] || '081234567890';

        newItems.push({
          id: 'g_imp_' + Date.now() + Math.random(),
          nip: nipVal,
          nama: namaVal,
          mata_pelajaran: mapelVal,
          jenis_kelamin: jkVal,
          rfid_code: rfidVal,
          no_hp: hpVal,
        });
      }
    });

    if (newItems.length > 0) {
      const updated = [...newItems, ...guruList];
      saveGuru(updated);
      setGuruList(updated);
      addAuditLog('Admin', 'IMPORT_CSV_GURU', 'Guru', `Imported ${newItems.length} teachers via CSV`);
      setIsImportModalOpen(false);
      setCsvText('');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Manajemen Data Guru</h1>
          <p className="text-xs text-slate-500">Kelola data guru pengajar, kode RFID, dan akun wali kelas</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Import CSV
          </button>

          <button
            onClick={handleExportCSV}
            className="bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>

          <button
            onClick={() => handleOpenForm()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Guru
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari Nama Guru atau NIP..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">NIP</th>
                <th className="p-3">Nama Guru</th>
                <th className="p-3">Mata Pelajaran</th>
                <th className="p-3">Gender</th>
                <th className="p-3">Kode RFID</th>
                <th className="p-3">No. WhatsApp</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredGuru.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    Data guru tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredGuru.map((guru) => (
                  <tr key={guru.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-mono font-bold text-slate-800">{guru.nip}</td>
                    <td className="p-3 font-bold text-slate-900">{guru.nama}</td>
                    <td className="p-3 font-semibold text-blue-700">{guru.mata_pelajaran}</td>
                    <td className="p-3 text-slate-600">{guru.jenis_kelamin}</td>
                    <td className="p-3 font-mono text-xs text-indigo-600">{guru.rfid_code || '-'}</td>
                    <td className="p-3 font-mono text-slate-600">{guru.no_hp}</td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={() => handleShowQr(guru)}
                        title="Lihat QR Code"
                        className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer inline-block"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenForm(guru)}
                        title="Edit"
                        className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer inline-block"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(guru.id)}
                        title="Hapus"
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

      {/* FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingGuru ? 'Edit Data Guru' : 'Tambah Guru Baru'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">NIP Guru</label>
                <input
                  type="text"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Guru & Gelar</label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mata Pelajaran</label>
                  <input
                    type="text"
                    value={mataPelajaran}
                    onChange={(e) => setMataPelajaran(e.target.value)}
                    placeholder="Contoh: Matematika"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Kelamin</label>
                  <select
                    value={jenisKelamin}
                    onChange={(e) => setJenisKelamin(e.target.value as 'Laki-laki' | 'Perempuan')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kode RFID Card (Opsional)</label>
                <input
                  type="text"
                  value={rfidCode}
                  onChange={(e) => setRfidCode(e.target.value)}
                  placeholder="Contoh: RF-882191"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp Guru</label>
                <input
                  type="text"
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR MODAL */}
      {qrModalData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Kartu QR Guru</span>
              <button onClick={() => setQrModalData(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 inline-block">
              <img src={qrModalData.qrUrl} alt="QR Code" className="w-48 h-48 mx-auto rounded-xl" />
            </div>

            <div>
              <h3 className="font-bold text-base text-slate-900">{qrModalData.guru.nama}</h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">NIP: {qrModalData.guru.nip}</p>
            </div>

            <a
              href={qrModalData.qrUrl}
              download={`QR_GURU_${qrModalData.guru.nip}_${qrModalData.guru.nama}.png`}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </a>
          </div>
        </div>
      )}

      {/* CSV IMPORT MODAL */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Import Massal Data Guru (CSV)</h3>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Paste teks CSV dengan format: <br />
              <code className="bg-slate-100 p-1 rounded font-mono text-[11px] block mt-1">
                NIP,Nama,MataPelajaran,JenisKelamin,RFID,NoHP
              </code>
            </p>

            <form onSubmit={handleImportCSVSubmit} className="space-y-3">
              <textarea
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                rows={6}
                placeholder="199001012020011001,Dr. Hendra,Fisika,Laki-laki,RF-882199,08123456780"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  Proses Import
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
