import React from 'react';
import { UserRole } from '../types';
import {
  LayoutDashboard,
  UserCheck,
  Users,
  GraduationCap,
  Building2,
  FileCheck2,
  CalendarOff,
  QrCode,
  Printer,
  FileSpreadsheet,
  History,
  Settings,
  Database,
  UserCog,
  QrCode as QrIcon
} from 'lucide-react';

interface SidebarProps {
  currentRole: UserRole;
  activeView: string;
  onNavigate: (view: string) => void;
  pendingPermissionCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRole,
  activeView,
  onNavigate,
  pendingPermissionCount,
}) => {
  const getNavItems = () => {
    // Basic items available to most roles
    const items = [
      {
        id: 'dashboard',
        label: currentRole === 'guru' ? 'Dashboard Wali Kelas' : 'Dashboard Utama',
        icon: LayoutDashboard,
        roles: ['superadmin', 'admin', 'guru', 'kepsek', 'scanner'],
      },
      {
        id: 'presensi-siswa',
        label: 'Presensi Siswa',
        icon: UserCheck,
        roles: ['superadmin', 'admin', 'guru', 'kepsek'],
      },
      {
        id: 'presensi-guru',
        label: 'Presensi Guru',
        icon: Users,
        roles: ['superadmin', 'admin', 'kepsek'],
      },
      {
        id: 'perizinan',
        label: 'Pengajuan Izin / Sakit',
        icon: FileCheck2,
        roles: ['superadmin', 'admin', 'guru'],
        badge: pendingPermissionCount > 0 ? pendingPermissionCount : null,
      },
      {
        id: 'siswa',
        label: 'Data Siswa',
        icon: GraduationCap,
        roles: ['superadmin', 'admin', 'guru'],
      },
      {
        id: 'guru',
        label: 'Data Guru',
        icon: Users,
        roles: ['superadmin', 'admin'],
      },
      {
        id: 'kelas-jurusan',
        label: 'Kelas & Jurusan',
        icon: Building2,
        roles: ['superadmin', 'admin'],
      },
      {
        id: 'hari-libur',
        label: 'Manajemen Hari Libur',
        icon: CalendarOff,
        roles: ['superadmin', 'admin'],
      },
      {
        id: 'cetak-qr',
        label: 'Cetak Kartu QR',
        icon: Printer,
        roles: ['superadmin', 'admin', 'guru'],
      },
      {
        id: 'laporan',
        label: 'Laporan Presensi PDF',
        icon: FileSpreadsheet,
        roles: ['superadmin', 'admin', 'guru', 'kepsek'],
      },
      {
        id: 'petugas',
        label: 'Data Petugas / Account',
        icon: UserCog,
        roles: ['superadmin'],
      },
      {
        id: 'audit-log',
        label: 'Audit Log System',
        icon: History,
        roles: ['superadmin'],
      },
      {
        id: 'pengaturan',
        label: 'Pengaturan Aplikasi',
        icon: Settings,
        roles: ['superadmin'],
      },
      {
        id: 'backup-restore',
        label: 'Backup & Restore',
        icon: Database,
        roles: ['superadmin'],
      },
    ];

    return items.filter((item) => item.roles.includes(currentRole));
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 bg-white border-r border-slate-200 text-slate-700 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Menu Navigasi
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-100/80'
                  : 'hover:bg-slate-100/80 text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge ? (
                <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
        Absensi QR & RFID v2.0
      </div>
    </aside>
  );
};
