import React, { useState } from 'react';
import { getSettings, saveSettings, addAuditLog } from '../lib/storage';
import { GeneralSettings } from '../types';
import { Settings, Save, CheckCircle2, MessageSquare, Clock, CalendarDays } from 'lucide-react';

export const PengaturanView: React.FC = () => {
  const [settings, setSettings] = useState<GeneralSettings>(getSettings());
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(settings);
    addAuditLog('Superadmin', 'UPDATE_SETTINGS', 'GeneralSettings', 'Updated application general settings');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const toggleDay = (dayNum: number) => {
    const current = settings.hari_kerja || [1, 2, 3, 4, 5];
    let updated;
    if (current.includes(dayNum)) {
      updated = current.filter((d) => d !== dayNum);
    } else {
      updated = [...current, dayNum].sort();
    }
    setSettings({ ...settings, hari_kerja: updated });
  };

  const dayNames = [
    { num: 1, label: 'Senin' },
    { num: 2, label: 'Selasa' },
    { num: 3, label: 'Rabu' },
    { num: 4, label: 'Kamis' },
    { num: 5, label: 'Jumat' },
    { num: 6, label: 'Sabtu' },
    { num: 7, label: 'Minggu' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Pengaturan Umum Aplikasi</h1>
        <p className="text-xs text-slate-500">Atur profil sekolah, jam batas masuk/pulang, hari kerja, dan gateway WhatsApp</p>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Pengaturan aplikasi berhasil diperbarui!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* School Profile Box */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b pb-2">Profil Sekolah</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Sekolah</label>
              <input
                type="text"
                value={settings.school_name}
                onChange={(e) => setSettings({ ...settings, school_name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tahun Ajaran</label>
              <input
                type="text"
                value={settings.school_year}
                onChange={(e) => setSettings({ ...settings, school_year: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">URL Logo Sekolah</label>
            <input
              type="text"
              value={settings.logo_url}
              onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Attendance Limits & Working Days */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b pb-2 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            Aturan Jam Masuk, Pulang & Hari Kerja
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Batas Jam Masuk (Tepat Waktu)</label>
              <input
                type="time"
                value={settings.batas_jam_masuk}
                onChange={(e) => setSettings({ ...settings, batas_jam_masuk: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1">Scan setelah jam ini akan dicatat sebagai 'Terlambat'.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Batas Jam Pulang Standard</label>
              <input
                type="time"
                value={settings.batas_jam_pulang}
                onChange={(e) => setSettings({ ...settings, batas_jam_pulang: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1">Setelah jam ini, siswa yang 'Belum Scan' otomatis menjadi 'Alfa'.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-slate-500" />
              <span>Pilihan Hari Kerja Sekolah</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {dayNames.map((day) => {
                const isActive = (settings.hari_kerja || []).includes(day.num);
                return (
                  <button
                    key={day.num}
                    type="button"
                    onClick={() => toggleDay(day.num)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* WhatsApp Gateway Settings */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b pb-2 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            Konfigurasi Gateway Notifikasi WhatsApp (Fonnte API)
          </h2>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="waCheck"
              checked={settings.wa_notification}
              onChange={(e) => setSettings({ ...settings, wa_notification: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded cursor-pointer"
            />
            <label htmlFor="waCheck" className="text-xs font-bold text-slate-800 cursor-pointer">
              Aktifkan Pengiriman Notifikasi Otomatis ke Nomor HP Siswa/Guru
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Provider WhatsApp API</label>
              <input
                type="text"
                value={settings.wa_provider}
                onChange={(e) => setSettings({ ...settings, wa_provider: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fonnte API Token Key</label>
              <input
                type="password"
                value={settings.wa_token}
                onChange={(e) => setSettings({ ...settings, wa_token: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Simpan Semua Pengaturan
        </button>
      </form>

    </div>
  );
};
