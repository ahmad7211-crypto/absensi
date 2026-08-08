import {
  Siswa,
  Guru,
  Kelas,
  Jurusan,
  PresensiSiswa,
  PresensiGuru,
  Perizinan,
  HariLibur,
  AuditLog,
  GeneralSettings,
  UserAccount,
  ScanResult,
  StatusKehadiran,
} from '../types';
import {
  initialSettings,
  initialJurusan,
  initialGuru,
  initialKelas,
  initialSiswa,
  initialUsers,
  initialHariLibur,
  initialPerizinan,
  initialAuditLogs,
} from '../data/initialData';

const KEYS = {
  SETTINGS: 'absensi_settings_v1',
  JURUSAN: 'absensi_jurusan_v1',
  GURU: 'absensi_guru_v1',
  KELAS: 'absensi_kelas_v1',
  SISWA: 'absensi_siswa_v1',
  USERS: 'absensi_users_v1',
  PRESENSI_SISWA: 'absensi_presensi_siswa_v1',
  PRESENSI_GURU: 'absensi_presensi_guru_v1',
  PERIZINAN: 'absensi_perizinan_v1',
  HARI_LIBUR: 'absensi_hari_libur_v1',
  AUDIT_LOGS: 'absensi_audit_logs_v1',
};

function getStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error('Failed to read from localStorage:', e);
    return defaultValue;
  }
}

function setStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to write to localStorage:', e);
  }
}

// Helper to seed today's demo attendance if empty
function seedDemoAttendanceIfNeeded() {
  const existingSiswa = getStorage<PresensiSiswa[]>(KEYS.PRESENSI_SISWA, []);
  const existingGuru = getStorage<PresensiGuru[]>(KEYS.PRESENSI_GURU, []);
  if (existingSiswa.length > 0 || existingGuru.length > 0) return;

  const today = getTodayDate();
  const siswaList = getStorage<Siswa[]>(KEYS.SISWA, initialSiswa);
  const guruList = getStorage<Guru[]>(KEYS.GURU, initialGuru);

  const demoPresensiSiswa: PresensiSiswa[] = [
    { id: 'ps1', id_siswa: siswaList[0].id, tanggal: today, jam_masuk: '06:55:12', status: 'Hadir', late_minutes: 0, poin_keterlambatan: 0 },
    { id: 'ps2', id_siswa: siswaList[1].id, tanggal: today, jam_masuk: '07:22:40', status: 'Terlambat', late_minutes: 7, poin_keterlambatan: 5 },
    { id: 'ps3', id_siswa: siswaList[2].id, tanggal: today, jam_masuk: '07:35:10', status: 'Terlambat', late_minutes: 20, poin_keterlambatan: 15 },
    { id: 'ps4', id_siswa: siswaList[3].id, tanggal: today, status: 'Sakit', late_minutes: 0, poin_keterlambatan: 0, keterangan: 'Izin sakit diajukan' },
  ];

  const demoPresensiGuru: PresensiGuru[] = [
    { id: 'pg1', id_guru: guruList[0].id, tanggal: today, jam_masuk: '06:45:00', status: 'Hadir', late_minutes: 0 },
    { id: 'pg2', id_guru: guruList[1].id, tanggal: today, jam_masuk: '07:05:12', status: 'Hadir', late_minutes: 0 },
  ];

  setStorage(KEYS.PRESENSI_SISWA, demoPresensiSiswa);
  setStorage(KEYS.PRESENSI_GURU, demoPresensiGuru);
}

export function initStorage() {
  if (!localStorage.getItem(KEYS.SETTINGS)) setStorage(KEYS.SETTINGS, initialSettings);
  if (!localStorage.getItem(KEYS.JURUSAN)) setStorage(KEYS.JURUSAN, initialJurusan);
  if (!localStorage.getItem(KEYS.GURU)) setStorage(KEYS.GURU, initialGuru);
  if (!localStorage.getItem(KEYS.KELAS)) setStorage(KEYS.KELAS, initialKelas);
  if (!localStorage.getItem(KEYS.SISWA)) setStorage(KEYS.SISWA, initialSiswa);
  if (!localStorage.getItem(KEYS.USERS)) setStorage(KEYS.USERS, initialUsers);
  if (!localStorage.getItem(KEYS.HARI_LIBUR)) setStorage(KEYS.HARI_LIBUR, initialHariLibur);
  if (!localStorage.getItem(KEYS.PERIZINAN)) setStorage(KEYS.PERIZINAN, initialPerizinan);
  if (!localStorage.getItem(KEYS.AUDIT_LOGS)) setStorage(KEYS.AUDIT_LOGS, initialAuditLogs);

  seedDemoAttendanceIfNeeded();
}

export function getTodayDate(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentTime(): string {
  const d = new Date();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

// Data Getters
export const getSettings = (): GeneralSettings => getStorage(KEYS.SETTINGS, initialSettings);
export const saveSettings = (s: GeneralSettings) => setStorage(KEYS.SETTINGS, s);

export const getJurusan = (): Jurusan[] => getStorage(KEYS.JURUSAN, initialJurusan);
export const saveJurusan = (list: Jurusan[]) => setStorage(KEYS.JURUSAN, list);

export const getGuru = (): Guru[] => getStorage(KEYS.GURU, initialGuru);
export const saveGuru = (list: Guru[]) => setStorage(KEYS.GURU, list);

export const getKelas = (): Kelas[] => getStorage(KEYS.KELAS, initialKelas);
export const saveKelas = (list: Kelas[]) => setStorage(KEYS.KELAS, list);

export const getSiswa = (): Siswa[] => getStorage(KEYS.SISWA, initialSiswa);
export const saveSiswa = (list: Siswa[]) => setStorage(KEYS.SISWA, list);

export const getUsers = (): UserAccount[] => getStorage(KEYS.USERS, initialUsers);
export const saveUsers = (list: UserAccount[]) => setStorage(KEYS.USERS, list);

export const getHariLibur = (): HariLibur[] => getStorage(KEYS.HARI_LIBUR, initialHariLibur);
export const saveHariLibur = (list: HariLibur[]) => setStorage(KEYS.HARI_LIBUR, list);

export const getPerizinan = (): Perizinan[] => getStorage(KEYS.PERIZINAN, initialPerizinan);
export const savePerizinan = (list: Perizinan[]) => setStorage(KEYS.PERIZINAN, list);

export const getPresensiSiswa = (): PresensiSiswa[] => getStorage(KEYS.PRESENSI_SISWA, []);
export const savePresensiSiswa = (list: PresensiSiswa[]) => setStorage(KEYS.PRESENSI_SISWA, list);

export const getPresensiGuru = (): PresensiGuru[] => getStorage(KEYS.PRESENSI_GURU, []);
export const savePresensiGuru = (list: PresensiGuru[]) => setStorage(KEYS.PRESENSI_GURU, list);

export const getAuditLogs = (): AuditLog[] => getStorage(KEYS.AUDIT_LOGS, []);
export const addAuditLog = (user_name: string, action: string, resource: string, details?: string) => {
  const logs = getAuditLogs();
  const newLog: AuditLog = {
    id: 'log_' + Date.now(),
    user_id: 'current_user',
    user_name,
    action,
    resource,
    details,
    created_at: new Date().toLocaleString('id-ID'),
  };
  setStorage(KEYS.AUDIT_LOGS, [newLog, ...logs]);
};

// Calculate if today is holiday or outside working days
export function isTodayHoliday(dateStr: string = getTodayDate()): { isHoliday: boolean; reason?: string } {
  const settings = getSettings();
  const d = new Date(dateStr);
  const dayOfWeek = d.getDay() === 0 ? 7 : d.getDay(); // 1=Mon .. 7=Sun

  if (!settings.hari_kerja.includes(dayOfWeek)) {
    return { isHoliday: true, reason: 'Hari di luar jadwal hari kerja sekolah' };
  }

  const holidays = getHariLibur();
  const found = holidays.find((h) => dateStr >= h.tanggal_mulai && dateStr <= h.tanggal_selesai);
  if (found) {
    return { isHoliday: true, reason: `Hari Libur: ${found.keterangan}` };
  }

  return { isHoliday: false };
}

// SCAN ENGINE
export function processScanCode(code: string, operatorName: string = 'System Scanner'): ScanResult {
  const dateStr = getTodayDate();
  const timeStr = getCurrentTime();
  const settings = getSettings();

  // 1. Check Holiday / Working Day
  const holidayCheck = isTodayHoliday(dateStr);
  if (holidayCheck.isHoliday) {
    return {
      success: false,
      message: `Presensi Ditolak! ${holidayCheck.reason}`,
    };
  }

  const trimmedCode = code.trim();
  const siswaList = getSiswa();
  const guruList = getGuru();
  const kelasList = getKelas();

  // 2. Find Student or Teacher
  const matchedSiswa = siswaList.find(
    (s) => s.id === trimmedCode || s.nis === trimmedCode || (s.rfid_code && s.rfid_code.toLowerCase() === trimmedCode.toLowerCase())
  );

  const matchedGuru = guruList.find(
    (g) => g.id === trimmedCode || g.nip === trimmedCode || (g.rfid_code && g.rfid_code.toLowerCase() === trimmedCode.toLowerCase())
  );

  if (matchedSiswa) {
    const k = kelasList.find((c) => c.id === matchedSiswa.id_kelas);
    const className = k ? k.nama_kelas : '-';
    const presensiList = getPresensiSiswa();
    const existing = presensiList.find((p) => p.id_siswa === matchedSiswa.id && p.tanggal === dateStr);

    if (!existing) {
      // CHECK-IN
      const [limitH, limitM] = settings.batas_jam_masuk.split(':').map(Number);
      const [currH, currM] = timeStr.split(':').map(Number);
      const limitMinutes = limitH * 60 + limitM;
      const currMinutes = currH * 60 + currM;

      let status: StatusKehadiran = 'Hadir';
      let lateMinutes = 0;
      let addedPoints = 0;

      if (currMinutes > limitMinutes) {
        status = 'Terlambat';
        lateMinutes = currMinutes - limitMinutes;
        addedPoints = Math.max(5, Math.ceil(lateMinutes / 5) * 5); // 5 points per 5 mins
      }

      const newRecord: PresensiSiswa = {
        id: 'ps_' + Date.now(),
        id_siswa: matchedSiswa.id,
        tanggal: dateStr,
        jam_masuk: timeStr,
        status,
        late_minutes: lateMinutes,
        poin_keterlambatan: addedPoints,
      };

      setStorage(KEYS.PRESENSI_SISWA, [newRecord, ...presensiList]);

      // Update student's total late points if late
      if (addedPoints > 0) {
        const updatedSiswa = siswaList.map((s) =>
          s.id === matchedSiswa.id ? { ...s, poin_keterlambatan: s.poin_keterlambatan + addedPoints } : s
        );
        saveSiswa(updatedSiswa);
      }

      addAuditLog(operatorName, 'SCAN_CHECKIN', 'PresensiSiswa', `${matchedSiswa.nama} (${className}) - Status: ${status}`);

      return {
        success: true,
        message: status === 'Terlambat' ? `Presensi Masuk Berhasil! Terlambat ${lateMinutes} menit (+${addedPoints} poin)` : `Presensi Masuk Berhasil! Tepat Waktu.`,
        personName: matchedSiswa.nama,
        personRole: 'Siswa',
        detailClass: className,
        scanType: 'Masuk',
        status,
        time: timeStr,
        lateMinutes,
        waSent: settings.wa_notification,
      };
    } else {
      // CHECK-OUT
      if (existing.jam_pulang) {
        return {
          success: false,
          message: `Siswa ${matchedSiswa.nama} sudah melakukan presensi masuk & pulang hari ini.`,
          personName: matchedSiswa.nama,
          personRole: 'Siswa',
          detailClass: className,
        };
      }

      const updatedPresensi = presensiList.map((p) =>
        p.id === existing.id ? { ...p, jam_pulang: timeStr } : p
      );
      savePresensiSiswa(updatedPresensi);

      addAuditLog(operatorName, 'SCAN_CHECKOUT', 'PresensiSiswa', `${matchedSiswa.nama} (${className}) - Check-out ${timeStr}`);

      return {
        success: true,
        message: `Presensi Pulang Berhasil! Terima kasih dan hati-hati di jalan.`,
        personName: matchedSiswa.nama,
        personRole: 'Siswa',
        detailClass: className,
        scanType: 'Pulang',
        status: existing.status,
        time: timeStr,
        waSent: settings.wa_notification,
      };
    }
  } else if (matchedGuru) {
    const presensiList = getPresensiGuru();
    const existing = presensiList.find((p) => p.id_guru === matchedGuru.id && p.tanggal === dateStr);

    if (!existing) {
      // CHECK-IN GURU
      const [limitH, limitM] = settings.batas_jam_masuk.split(':').map(Number);
      const [currH, currM] = timeStr.split(':').map(Number);
      const limitMinutes = limitH * 60 + limitM;
      const currMinutes = currH * 60 + currM;

      const status: StatusKehadiran = currMinutes > limitMinutes ? 'Terlambat' : 'Hadir';
      const lateMinutes = currMinutes > limitMinutes ? currMinutes - limitMinutes : 0;

      const newRecord: PresensiGuru = {
        id: 'pg_' + Date.now(),
        id_guru: matchedGuru.id,
        tanggal: dateStr,
        jam_masuk: timeStr,
        status,
        late_minutes: lateMinutes,
      };

      setStorage(KEYS.PRESENSI_GURU, [newRecord, ...presensiList]);
      addAuditLog(operatorName, 'SCAN_CHECKIN', 'PresensiGuru', `Guru ${matchedGuru.nama} - Status: ${status}`);

      return {
        success: true,
        message: `Presensi Masuk Guru Berhasil! Selamat mengajar.`,
        personName: matchedGuru.nama,
        personRole: 'Guru',
        detailClass: matchedGuru.mata_pelajaran,
        scanType: 'Masuk',
        status,
        time: timeStr,
        lateMinutes,
        waSent: settings.wa_notification,
      };
    } else {
      // CHECK-OUT GURU
      if (existing.jam_pulang) {
        return {
          success: false,
          message: `Guru ${matchedGuru.nama} sudah presensi masuk & pulang hari ini.`,
          personName: matchedGuru.nama,
          personRole: 'Guru',
        };
      }

      const updated = presensiList.map((p) => (p.id === existing.id ? { ...p, jam_pulang: timeStr } : p));
      savePresensiGuru(updated);

      addAuditLog(operatorName, 'SCAN_CHECKOUT', 'PresensiGuru', `Guru ${matchedGuru.nama} - Check-out ${timeStr}`);

      return {
        success: true,
        message: `Presensi Pulang Guru Berhasil!`,
        personName: matchedGuru.nama,
        personRole: 'Guru',
        detailClass: matchedGuru.mata_pelajaran,
        scanType: 'Pulang',
        status: existing.status,
        time: timeStr,
        waSent: settings.wa_notification,
      };
    }
  }

  return {
    success: false,
    message: `Kode QR/RFID [${trimmedCode}] tidak ditemukan dalam sistem!`,
  };
}

// APPROVE PERIZINAN -> Generates attendance records automatically
export function approvePerizinan(perizinanId: string, reviewerName: string = 'Wali Kelas / Admin') {
  const list = getPerizinan();
  const target = list.find((p) => p.id === perizinanId);
  if (!target) return;

  const updatedPerizinan = list.map((p) => (p.id === perizinanId ? { ...p, status: 'Disetujui' as const } : p));
  savePerizinan(updatedPerizinan);

  // Auto generate presensi records for date range
  const startDate = new Date(target.tanggal_mulai);
  const endDate = new Date(target.tanggal_selesai);
  const status: StatusKehadiran = target.tipe === 'Sakit' ? 'Sakit' : 'Izin';

  if (target.target_type === 'siswa') {
    const siswaList = getSiswa();
    const siswa = siswaList.find((s) => s.nis === target.nis_or_nip);
    if (siswa) {
      const presensiList = getPresensiSiswa();
      const curr = new Date(startDate);

      while (curr <= endDate) {
        const dStr = curr.toISOString().split('T')[0];
        const existingIdx = presensiList.findIndex((p) => p.id_siswa === siswa.id && p.tanggal === dStr);

        if (existingIdx >= 0) {
          presensiList[existingIdx].status = status;
          presensiList[existingIdx].keterangan = target.alasan;
        } else {
          presensiList.push({
            id: 'ps_' + Date.now() + Math.random(),
            id_siswa: siswa.id,
            tanggal: dStr,
            status,
            late_minutes: 0,
            poin_keterlambatan: 0,
            keterangan: target.alasan,
          });
        }
        curr.setDate(curr.getDate() + 1);
      }
      savePresensiSiswa(presensiList);
    }
  }

  addAuditLog(reviewerName, 'APPROVE_PERIZINAN', 'Perizinan', `Approved ${target.tipe} for ${target.nama} (${target.tanggal_mulai} - ${target.tanggal_selesai})`);
}

export function rejectPerizinan(perizinanId: string, reviewerName: string = 'Wali Kelas / Admin') {
  const list = getPerizinan();
  const target = list.find((p) => p.id === perizinanId);
  if (!target) return;

  const updatedPerizinan = list.map((p) => (p.id === perizinanId ? { ...p, status: 'Ditolak' as const } : p));
  savePerizinan(updatedPerizinan);

  addAuditLog(reviewerName, 'REJECT_PERIZINAN', 'Perizinan', `Rejected leave for ${target.nama}`);
}

// Backup & Restore
export function exportDatabaseJSON(): string {
  const db = {
    settings: getSettings(),
    jurusan: getJurusan(),
    guru: getGuru(),
    kelas: getKelas(),
    siswa: getSiswa(),
    users: getUsers(),
    hari_libur: getHariLibur(),
    perizinan: getPerizinan(),
    presensi_siswa: getPresensiSiswa(),
    presensi_guru: getPresensiGuru(),
    audit_logs: getAuditLogs(),
    export_date: new Date().toISOString(),
  };
  return JSON.stringify(db, null, 2);
}

export function importDatabaseJSON(jsonStr: string): boolean {
  try {
    const db = JSON.parse(jsonStr);
    if (db.settings) saveSettings(db.settings);
    if (db.jurusan) saveJurusan(db.jurusan);
    if (db.guru) saveGuru(db.guru);
    if (db.kelas) saveKelas(db.kelas);
    if (db.siswa) saveSiswa(db.siswa);
    if (db.users) saveUsers(db.users);
    if (db.hari_libur) saveHariLibur(db.hari_libur);
    if (db.perizinan) savePerizinan(db.perizinan);
    if (db.presensi_siswa) savePresensiSiswa(db.presensi_siswa);
    if (db.presensi_guru) savePresensiGuru(db.presensi_guru);
    if (db.audit_logs) setStorage(KEYS.AUDIT_LOGS, db.audit_logs);
    return true;
  } catch (e) {
    console.error('Import DB error:', e);
    return false;
  }
}
