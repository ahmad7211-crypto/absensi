import React, { useState, useEffect } from 'react';
import {
  initStorage,
  getSettings,
  getUsers,
  getPerizinan,
} from './lib/storage';
import { UserRole, UserAccount, GeneralSettings } from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ScannerModal } from './components/ScannerModal';

// Views
import { DashboardView } from './views/DashboardView';
import { WaliKelasDashboardView } from './views/WaliKelasDashboardView';
import { PublicIzinView } from './views/PublicIzinView';
import { PublicCekKehadiranView } from './views/PublicCekKehadiranView';
import { SiswaView } from './views/SiswaView';
import { GuruView } from './views/GuruView';
import { KelasJurusanView } from './views/KelasJurusanView';
import { PresensiSiswaView } from './views/PresensiSiswaView';
import { PresensiGuruView } from './views/PresensiGuruView';
import { PerizinanView } from './views/PerizinanView';
import { HariLiburView } from './views/HariLiburView';
import { CetakQRView } from './views/CetakQRView';
import { LaporanView } from './views/LaporanView';
import { PetugasView } from './views/PetugasView';
import { AuditLogView } from './views/AuditLogView';
import { PengaturanView } from './views/PengaturanView';
import { BackupRestoreView } from './views/BackupRestoreView';

export default function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentRole, setCurrentRole] = useState<UserRole>('superadmin');
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const [settings, setSettings] = useState<GeneralSettings>(getSettings());
  const [userList, setUserList] = useState<UserAccount[]>(getUsers());
  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);

  useEffect(() => {
    initStorage();
    setIsInitialized(true);
    setSettings(getSettings());
    setUserList(getUsers());
    updatePendingCount();
  }, []);

  const updatePendingCount = () => {
    const list = getPerizinan();
    setPendingLeaveCount(list.filter((p) => p.status === 'Pending').length);
  };

  const currentUser: UserAccount =
    userList.find((u) => u.role === currentRole) || {
      id: 'u1',
      username: 'superadmin',
      email: 'adminsuper@gmail.com',
      role: currentRole,
    };

  const handleRoleChange = (newRole: UserRole) => {
    setCurrentRole(newRole);
    if (newRole === 'scanner') {
      setIsScannerOpen(true);
    }
  };

  const renderActiveView = () => {
    // If role is Wali Kelas (Guru), render WaliKelasDashboardView on dashboard view
    if (activeView === 'dashboard') {
      if (currentRole === 'guru') {
        return (
          <WaliKelasDashboardView
            currentUser={currentUser}
            onOpenScanner={() => setIsScannerOpen(true)}
            onNavigate={(v) => setActiveView(v)}
          />
        );
      }
      return (
        <DashboardView
          onOpenScanner={() => setIsScannerOpen(true)}
          onNavigate={(v) => setActiveView(v)}
        />
      );
    }

    switch (activeView) {
      case 'presensi-siswa':
        return <PresensiSiswaView />;
      case 'presensi-guru':
        return <PresensiGuruView />;
      case 'perizinan':
        return <PerizinanView />;
      case 'siswa':
        return <SiswaView onNavigateToPrint={() => setActiveView('cetak-qr')} />;
      case 'guru':
        return <GuruView />;
      case 'kelas-jurusan':
        return <KelasJurusanView />;
      case 'hari-libur':
        return <HariLiburView />;
      case 'cetak-qr':
        return <CetakQRView />;
      case 'laporan':
        return <LaporanView />;
      case 'petugas':
        return <PetugasView />;
      case 'audit-log':
        return <AuditLogView />;
      case 'pengaturan':
        return <PengaturanView />;
      case 'backup-restore':
        return <BackupRestoreView />;

      // Public Portals
      case 'public-izin':
        return <PublicIzinView onBackToDashboard={() => setActiveView('dashboard')} />;
      case 'public-cek':
        return <PublicCekKehadiranView onBackToDashboard={() => setActiveView('dashboard')} />;

      default:
        return (
          <DashboardView
            onOpenScanner={() => setIsScannerOpen(true)}
            onNavigate={(v) => setActiveView(v)}
          />
        );
    }
  };

  if (!isInitialized) return null;

  const isPublicPortal = activeView === 'public-izin' || activeView === 'public-cek';

  return (
    <div className="min-h-screen bg-slate-100/70 font-sans text-slate-800 flex flex-col antialiased selection:bg-blue-600 selection:text-white">
      {/* Top Navigation Bar */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        currentUser={currentUser}
        settings={settings}
        onOpenScanner={() => setIsScannerOpen(true)}
        activeView={activeView}
        onNavigate={(view) => setActiveView(view)}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation (Hidden in public portals or mobile) */}
        {!isPublicPortal && (
          <Sidebar
            currentRole={currentRole}
            activeView={activeView}
            onNavigate={(view) => setActiveView(view)}
            pendingPermissionCount={pendingLeaveCount}
          />
        )}

        {/* Main View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {renderActiveView()}
        </main>
      </div>

      {/* QR Code & RFID Scanner Modal */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccessCallback={() => {
          updatePendingCount();
        }}
      />
    </div>
  );
}
