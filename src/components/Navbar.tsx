import React from 'react';
import { UserRole, GeneralSettings, UserAccount } from '../types';
import { QrCode, UserCheck, Settings, Shield, GraduationCap, School, LogOut, Sparkles } from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  currentUser: UserAccount;
  settings: GeneralSettings;
  onOpenScanner: () => void;
  activeView: string;
  onNavigate: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  currentUser,
  settings,
  onOpenScanner,
  activeView,
  onNavigate,
}) => {
  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const roleLabels: Record<UserRole, { label: string; badgeClass: string }> = {
    superadmin: { label: 'Super Admin', badgeClass: 'bg-purple-100 text-purple-800 border-purple-200' },
    admin: { label: 'Staf Petugas (Admin)', badgeClass: 'bg-blue-100 text-blue-800 border-blue-200' },
    guru: { label: 'Wali Kelas / Guru', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    kepsek: { label: 'Kepala Sekolah', badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' },
    scanner: { label: 'Petugas Scanner', badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & School Name */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-xs overflow-hidden shrink-0">
              {settings.logo_url ? (
                <img src={settings.logo_url} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <School className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-base leading-tight tracking-tight flex items-center gap-1.5">
                {settings.school_name}
                <span className="text-[10px] uppercase font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-200">
                  QR & RFID
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">Sistem Presensi Sekolah {settings.school_year}</p>
            </div>
          </div>

          {/* Quick Scanner & Public Link Buttons */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={onOpenScanner}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>Buka QR/RFID Scanner</span>
            </button>

            <button
              onClick={() => onNavigate('public-izin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                activeView === 'public-izin'
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Portal Pengajuan Izin
            </button>

            <button
              onClick={() => onNavigate('public-cek')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                activeView === 'public-cek'
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Cek Kehadiran Mandiri
            </button>
          </div>

          {/* Right Side: Role Switcher & Clock */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:block text-right">
              <div className="text-xs font-semibold text-slate-700">
                {time.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <div className="text-xs font-mono font-medium text-slate-400">
                {time.toLocaleTimeString('id-ID')}
              </div>
            </div>

            {/* Simulated Role Switcher */}
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <Shield className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              <div className="flex flex-col">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider leading-none">Simulasi Role</span>
                <select
                  value={currentRole}
                  onChange={(e) => onRoleChange(e.target.value as UserRole)}
                  className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer pr-1"
                >
                  <option value="superadmin">Super Admin</option>
                  <option value="admin">Staf Petugas</option>
                  <option value="guru">Wali Kelas (Guru)</option>
                  <option value="kepsek">Kepala Sekolah</option>
                  <option value="scanner">Petugas Scanner</option>
                </select>
              </div>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
