import React, { useState } from 'react';
import { exportDatabaseJSON, importDatabaseJSON, addAuditLog } from '../lib/storage';
import { Database, Download, Upload, CheckCircle2, AlertTriangle } from 'lucide-react';

export const BackupRestoreView: React.FC = () => {
  const [jsonText, setJsonText] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = () => {
    const json = exportDatabaseJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_db_absensi_sekolah_${Date.now()}.json`;
    a.click();
    addAuditLog('Superadmin', 'EXPORT_BACKUP', 'Database', 'Exported database backup JSON file');
  };

  const handleRestore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jsonText.trim()) return;

    if (confirm('PERINGATAN: Memulihkan database akan menimpa seluruh data saat ini. Lanjutkan?')) {
      const ok = importDatabaseJSON(jsonText);
      if (ok) {
        setStatusMsg({ type: 'success', text: 'Database berhasil dipulihkan dari file backup! Halaman akan dimuat ulang.' });
        addAuditLog('Superadmin', 'IMPORT_RESTORE', 'Database', 'Restored database from JSON file');
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setStatusMsg({ type: 'error', text: 'Gagal memulihkan database. Format JSON tidak valid.' });
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Backup & Restore Database</h1>
        <p className="text-xs text-slate-500">Cadangkan atau pulihkan seluruh data master, siswa, guru, dan presensi</p>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 ${
            statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-950 border border-emerald-300' : 'bg-rose-50 text-rose-950 border border-rose-300'
          }`}
        >
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className="w-5 h-5 text-rose-600" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Export Box */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Download className="w-5 h-5 text-blue-600" />
          <h2 className="font-bold text-slate-900 text-sm">Unduh Cadangan (Backup JSON)</h2>
        </div>
        <p className="text-xs text-slate-500">
          Unduh file JSON yang berisi seluruh data siswa, guru, kelas, kehadiran, dan log aktivitas aplikasi.
        </p>

        <button
          onClick={handleExport}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-xs cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Unduh File Backup Database
        </button>
      </div>

      {/* Import / Restore Box */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Upload className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-slate-900 text-sm">Pulihkan Data (Restore JSON)</h2>
        </div>
        <p className="text-xs text-slate-500">
          Paste isi file JSON backup ke dalam kotak di bawah ini untuk memulihkan seluruh state aplikasi.
        </p>

        <form onSubmit={handleRestore} className="space-y-3">
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={8}
            placeholder="Paste teks JSON backup di sini..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Restore Database Sekarang
          </button>
        </form>
      </div>

    </div>
  );
};
