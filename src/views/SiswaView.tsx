import React, { useState } from 'react';
import { getSiswa, saveSiswa, getKelas, addAuditLog } from '../lib/storage';
import { Siswa, Kelas } from '../types';
import { Plus, Search, Edit2, Trash2, Download, Upload, QrCode, FileSpreadsheet, X, Check } from 'lucide-react';
import QRCode from 'qrcode';

interface SiswaViewProps {
  onNavigateToPrint?: () => void;
}

export const SiswaView: React.FC<SiswaViewProps> = ({ onNavigateToPrint }) => {
  const [siswaList, setSiswaList] = useState<Siswa[]>(getSiswa());
  const [kelasList] = useState<Kelas[]>(getKelas());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSiswa, setEditingSiswa] = useState<Siswa | null>(null);

  // Form Fields
  const [nis, setNis] = useState('');
  const [nama, setNama] = useState('');
  const [idKelas, setIdKelas] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [rfidCode, setRfidCode] = useState('');
  const [noHp, setNoHp] = useState('');

  // QR Modal State
  const [qrModalData, setQrModalData] = useState<{ siswa: Siswa; qrUrl: string } | null>(null);

  // CSV Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');

  const filteredSiswa = siswaList.filter((s) => {
    const matchesSearch = s.nama.toLowerCase().includes(searchQuery.toLowerCase()) || s.nis.includes(searchQuery);
    const matchesClass = selectedClassFilter === 'all' || s.id_kelas === selectedClassFilter;
    return matchesSearch && matchesClass;
  });

  const handleOpenForm = (siswa?: Siswa) => {
    if (siswa) {
      setEditingSiswa(siswa);
      setNis(siswa.nis);
      setNama(siswa.nama);
      setIdKelas(siswa.id_kelas);
      setJenisKelamin(siswa.jenis_kelamin);
      setRfidCode(siswa.rfid_code || '');
      setNoHp(siswa.no_hp);
    } else {
      setEditingSiswa(null);
      setNis('');
      setNama('');
      setIdKelas(kelasList[0]?.id || '');
      setJenisKelamin('Laki-laki');
      setRfidCode('');
      setNoHp('08');
    }
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSiswa) {
      const updated = siswaList.map((s) =>
        s.id === editingSiswa.id
          ? { ...s, nis, nama, id_kelas: idKelas, jenis_kelamin: jenisKelamin, rfid_code: rfidCode, no_hp: noHp }
          : s
      );
      saveSiswa(updated);
      setSiswaList(updated);
      addAuditLog('Admin', 'UPDATE_SISWA', 'Siswa', `Updated siswa ${nama} (${nis})`);
    } else {
      const newSiswa: Siswa = {
        id: 's_' + Date.now(),
        nis,
        nama,
        id_kelas: idKelas,
        jenis_kelamin: jenisKelamin,
        rfid_code: rfidCode || `RF-${Math.floor(10000 + Math.random() * 90000)}`,
        no_hp: noHp,
        poin_keterlambatan: 0,
      };
      const updated = [newSiswa, ...siswaList];
      saveSiswa(updated);
      setSiswaList(updated);
      addAuditLog('Admin', 'CREATE_SISWA', 'Siswa', `Created siswa ${nama} (${nis})`);
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data siswa ini?')) {
      const updated = siswaList.filter((s) => s.id !== id);
      saveSiswa(updated);
      setSiswaList(updated);
      addAuditLog('Admin', 'DELETE_SISWA', 'Siswa', `Deleted siswa ID: ${id}`);
    }
  };

  const handleShowQr = async (siswa: Siswa) => {
    try {
      const url = await QRCode.toDataURL(siswa.nis, { width: 300, margin: 2 });
      setQrModalData({ siswa, qrUrl: url });
    } catch (e) {
      console.error(e);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['id', 'nis', 'nama', 'id_kelas', 'jenis_kelamin', 'rfid_code', 'no_hp', 'poin_keterlambatan'];
    const rows = siswaList.map((s) =>
      [s.id, s.nis, `"${s.nama}"`, s.id_kelas, s.jenis_kelamin, s.rfid_code || '', s.no_hp, s.poin_keterlambatan].join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `data_siswa_export_${Date.now()}.csv`;
    a.click();
  };

  // CSV Import Parse
  const handleImportCSVSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvText.trim()) return;

    const lines = csvText.trim().split('\n');
    const newItems: Siswa[] = [];

    lines.forEach((line, idx) => {
      if (idx === 0 && line.toLowerCase().includes('nis')) return; // Header row
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length >= 3) {
        const nisVal = cols[0];
        const namaVal = cols[1];
        const kelasVal = cols[2] || kelasList[0]?.id || 'k1';
        const jkVal = (cols[3] || '').toLowerCase().includes('p') ? 'Perempuan' : 'Laki-laki';
        const rfidVal = cols[4] || `RF-${Math.floor(10000 + Math.random() * 90000)}`;
        const hpVal = cols[5] || '081234567890';

        newItems.push({
          id: 's_imp_' + Date.now() + Math.random(),
          nis: nisVal,
          nama: namaVal,
          id_kelas: kelasVal,
          jenis_kelamin: jkVal,
          rfid_code: rfidVal,
          no_hp: hpVal,
          poin_keterlambatan: 0,
        });
      }
    });

    if (newItems.length > 0) {
      const updated = [...newItems, ...siswaList];
      saveSiswa(updated);
      setSiswaList(updated);
      addAuditLog('Admin', 'IMPORT_CSV_SISWA', 'Siswa', `Imported ${newItems.length} students via CSV`);
      setIsImportModalOpen(false);
      setCsvText('');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Manajemen Data Siswa</h1>
          <p className="text-xs text-slate-500">Kelola master data siswa, cetak kartu QR, dan import CSV</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigateToPrint && (
            <button
              onClick={onNavigateToPrint}
              className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              Cetak Kartu QR
            </button>
          )}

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
            Tambah Siswa
          </button>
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
            placeholder="Cari Nama atau NIS..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-500 shrink-0">Filter Kelas:</span>
          <select
            value={selectedClassFilter}
            onChange={(e) => setSelectedClassFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Semua Kelas ({siswaList.length})</option>
            {kelasList.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama_kelas}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">NIS</th>
                <th className="p-3">Nama Siswa</th>
                <th className="p-3">Kelas</th>
                <th className="p-3">Gender</th>
                <th className="p-3">Kode RFID</th>
                <th className="p-3">No. WhatsApp</th>
                <th className="p-3">Poin Late</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSiswa.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    Data siswa tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredSiswa.map((siswa) => {
                  const k = kelasList.find((c) => c.id === siswa.id_kelas);
                  return (
                    <tr key={siswa.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-mono font-bold text-slate-800">{siswa.nis}</td>
                      <td className="p-3 font-bold text-slate-900">{siswa.nama}</td>
                      <td className="p-3 font-semibold text-blue-700">{k?.nama_kelas || '-'}</td>
                      <td className="p-3 text-slate-600">{siswa.jenis_kelamin}</td>
                      <td className="p-3 font-mono text-xs text-indigo-600">{siswa.rfid_code || '-'}</td>
                      <td className="p-3 font-mono text-slate-600">{siswa.no_hp}</td>
                      <td className="p-3 font-bold text-amber-600">{siswa.poin_keterlambatan}</td>
                      <td className="p-3 text-right space-x-1">
                        <button
                          onClick={() => handleShowQr(siswa)}
                          title="Lihat QR Code"
                          className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer inline-block"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenForm(siswa)}
                          title="Edit"
                          className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer inline-block"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(siswa.id)}
                          title="Hapus"
                          className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer inline-block"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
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
                {editingSiswa ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">NIS (Nomor Induk Siswa)</label>
                <input
                  type="text"
                  value={nis}
                  onChange={(e) => setNis(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Siswa</label>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kelas</label>
                  <select
                    value={idKelas}
                    onChange={(e) => setIdKelas(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {kelasList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.nama_kelas}
                      </option>
                    ))}
                  </select>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">Kode Kartu RFID (Opsional)</label>
                <input
                  type="text"
                  value={rfidCode}
                  onChange={(e) => setRfidCode(e.target.value)}
                  placeholder="Contoh: RF-10001"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">No. HP / WhatsApp Ortu</label>
                <input
                  type="text"
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  placeholder="Contoh: 081234567890"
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
              <span className="text-xs font-bold text-slate-400 uppercase">Kartu QR Siswa</span>
              <button onClick={() => setQrModalData(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 inline-block">
              <img src={qrModalData.qrUrl} alt="QR Code" className="w-48 h-48 mx-auto rounded-xl" />
            </div>

            <div>
              <h3 className="font-bold text-base text-slate-900">{qrModalData.siswa.nama}</h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">NIS: {qrModalData.siswa.nis}</p>
            </div>

            <a
              href={qrModalData.qrUrl}
              download={`QR_${qrModalData.siswa.nis}_${qrModalData.siswa.nama}.png`}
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
              <h3 className="font-bold text-slate-900 text-sm">Import Massal Data Siswa (CSV)</h3>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Paste teks CSV dengan format: <br />
              <code className="bg-slate-100 p-1 rounded font-mono text-[11px] block mt-1">
                NIS,Nama,ID_Kelas,JenisKelamin,RFID,NoHP
              </code>
            </p>

            <form onSubmit={handleImportCSVSubmit} className="space-y-3">
              <textarea
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                rows={6}
                placeholder="20241010,Budi Gunawan,k1,Laki-laki,RF-10010,08123456789"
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
