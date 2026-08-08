import React, { useState } from 'react';
import { getSiswa, getGuru, getPerizinan, savePerizinan, addAuditLog } from '../lib/storage';
import { Perizinan } from '../types';
import { FileCheck2, Send, Search, CheckCircle2, AlertCircle, ArrowLeft, Upload } from 'lucide-react';

interface PublicIzinViewProps {
  onBackToDashboard?: () => void;
}

export const PublicIzinView: React.FC<PublicIzinViewProps> = ({ onBackToDashboard }) => {
  const [activeTab, setActiveTab] = useState<'form' | 'status'>('form');

  // Form State
  const [targetType, setTargetType] = useState<'siswa' | 'guru'>('siswa');
  const [nisOrNip, setNisOrNip] = useState('');
  const [tipe, setTipe] = useState<'Sakit' | 'Izin'>('Sakit');
  const [tanggalMulai, setTanggalMulai] = useState(new Date().toISOString().split('T')[0]);
  const [tanggalSelesai, setTanggalSelesai] = useState(new Date().toISOString().split('T')[0]);
  const [alasan, setAlasan] = useState('');
  const [fileSimulated, setFileSimulated] = useState<string | null>(null);

  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Tracking Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<Perizinan[] | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitSuccess(null);
    setErrorMessage(null);

    const trimmed = nisOrNip.trim();
    let personName = '';

    if (targetType === 'siswa') {
      const siswa = getSiswa().find((s) => s.nis === trimmed);
      if (!siswa) {
        setErrorMessage(`NIS [${trimmed}] tidak ditemukan dalam data siswa sekolah.`);
        return;
      }
      personName = siswa.nama;
    } else {
      const guru = getGuru().find((g) => g.nip === trimmed);
      if (!guru) {
        setErrorMessage(`NIP [${trimmed}] tidak ditemukan dalam data guru.`);
        return;
      }
      personName = guru.nama;
    }

    const newPerizinan: Perizinan = {
      id: 'pz_' + Date.now(),
      nis_or_nip: trimmed,
      target_type: targetType,
      nama: personName,
      tipe,
      tanggal_mulai: tanggalMulai,
      tanggal_selesai: tanggalSelesai,
      alasan,
      bukti_file: fileSimulated || 'dokumen_bukti.pdf',
      status: 'Pending',
      created_at: new Date().toLocaleString('id-ID'),
    };

    const existingList = getPerizinan();
    savePerizinan([newPerizinan, ...existingList]);
    addAuditLog('Public User', 'SUBMIT_PERIZINAN', 'Perizinan', `Form submission by ${personName} (${tipe})`);

    setSubmitSuccess(`Pengajuan ${tipe} untuk ${personName} berhasil dikirim! Silakan tunggu konfirmasi dari Admin / Wali Kelas.`);
    setNisOrNip('');
    setAlasan('');
    setFileSimulated(null);
  };

  const handleSearchTracking = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    const list = getPerizinan().filter(
      (p) => p.nis_or_nip.toLowerCase().includes(q) || p.nama.toLowerCase().includes(q)
    );
    setSearchResult(list);
  };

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
        <div className="flex bg-slate-200/80 p-1 rounded-xl gap-1">
          <button
            onClick={() => setActiveTab('form')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'form' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Form Pengajuan Baru
          </button>
          <button
            onClick={() => setActiveTab('status')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'status' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cek Status Pengajuan
          </button>
        </div>
      </div>

      {/* FORM TAB */}
      {activeTab === 'form' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider mb-1">
              <FileCheck2 className="w-4 h-4" />
              <span>Portal Mandiri Sekolah</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">Pengajuan Izin / Sakit Digital</h2>
            <p className="text-xs text-slate-500 mt-1">
              Isi formulir di bawah ini jika siswa atau guru tidak dapat hadir di sekolah.
            </p>
          </div>

          {submitSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-950 text-xs font-medium flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>{submitSuccess}</div>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-rose-950 text-xs font-medium flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori Pemohon</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value as 'siswa' | 'guru')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="siswa">Siswa Sekolah</option>
                  <option value="guru">Guru / Staf Pengajar</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {targetType === 'siswa' ? 'NIS Siswa' : 'NIP Guru'}
                </label>
                <input
                  type="text"
                  value={nisOrNip}
                  onChange={(e) => setNisOrNip(e.target.value)}
                  placeholder={targetType === 'siswa' ? 'Contoh: 20241001' : 'Contoh: 198501152010011001'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Ketidakhadiran</label>
                <select
                  value={tipe}
                  onChange={(e) => setTipe(e.target.value as 'Sakit' | 'Izin')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Sakit">Sakit</option>
                  <option value="Izin">Izin Keperluan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Mulai</label>
                <input
                  type="date"
                  value={tanggalMulai}
                  onChange={(e) => setTanggalMulai(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Selesai</label>
                <input
                  type="date"
                  value={tanggalSelesai}
                  onChange={(e) => setTanggalSelesai(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Alasan Lengkap</label>
              <textarea
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                rows={3}
                placeholder="Tuliskan keterangan / alasan ketidakhadiran dengan jelas..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Upload Lampiran / Surat Dokter (Simulasi Upload)
              </label>
              <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50 rounded-2xl p-4 text-center cursor-pointer transition-colors">
                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <p className="text-xs text-slate-600 font-medium">Klik untuk melampirkan foto / surat dokter (PDF/JPG)</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Maksimal ukuran file: 5MB</p>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Kirim Pengajuan Izin
            </button>
          </form>
        </div>
      )}

      {/* STATUS TRACKING TAB */}
      {activeTab === 'status' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Cek Status Pengajuan Izin</h2>
            <p className="text-xs text-slate-500 mt-1">Masukkan NIS / NIP atau Nama Anda untuk melihat status verifikasi.</p>
          </div>

          <form onSubmit={handleSearchTracking} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ketik NIS / NIP atau Nama..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Cari Data
            </button>
          </form>

          {searchResult && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hasil Pencarian:</h3>
              {searchResult.length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center">Data pengajuan tidak ditemukan.</div>
              ) : (
                searchResult.map((item) => (
                  <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{item.nama} ({item.tipe})</div>
                      <div className="text-slate-500 text-[11px] mt-0.5">
                        {item.tanggal_mulai} s/d {item.tanggal_selesai} | Alasan: "{item.alasan}"
                      </div>
                    </div>
                    <span
                      className={`font-bold px-3 py-1 rounded-full text-[10px] ${
                        item.status === 'Disetujui'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'Ditolak'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
