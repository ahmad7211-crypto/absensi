export type UserRole = 'superadmin' | 'admin' | 'kepsek' | 'scanner' | 'guru';

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  id_guru?: string; // Linked teacher profile
}

export interface Jurusan {
  id: string;
  nama_jurusan: string;
  kode_jurusan: string;
}

export interface Kelas {
  id: string;
  tingkat: 'X' | 'XI' | 'XII';
  id_jurusan: string;
  index_kelas: string; // e.g. "1", "2"
  nama_kelas: string; // e.g. "X RPL 1"
  id_wali_kelas?: string; // Linked teacher ID
}

export interface Siswa {
  id: string;
  nis: string;
  nama: string;
  id_kelas: string;
  jenis_kelamin: 'Laki-laki' | 'Perempuan';
  rfid_code?: string;
  no_hp: string; // WhatsApp number
  poin_keterlambatan: number;
}

export interface Guru {
  id: string;
  nip: string;
  nama: string;
  mata_pelajaran: string;
  jenis_kelamin: 'Laki-laki' | 'Perempuan';
  rfid_code?: string;
  no_hp: string;
}

export type StatusKehadiran = 'Hadir' | 'Sakit' | 'Izin' | 'Tanpa Keterangan' | 'Terlambat' | 'Belum Scan';

export interface PresensiSiswa {
  id: string;
  id_siswa: string;
  tanggal: string; // YYYY-MM-DD
  jam_masuk?: string; // HH:mm:ss
  jam_pulang?: string; // HH:mm:ss
  status: StatusKehadiran;
  late_minutes: number;
  poin_keterlambatan: number;
  keterangan?: string;
}

export interface PresensiGuru {
  id: string;
  id_guru: string;
  tanggal: string;
  jam_masuk?: string;
  jam_pulang?: string;
  status: StatusKehadiran;
  late_minutes: number;
  keterangan?: string;
}

export interface Perizinan {
  id: string;
  nis_or_nip: string;
  target_type: 'siswa' | 'guru';
  nama: string;
  tipe: 'Sakit' | 'Izin';
  tanggal_mulai: string;
  tanggal_selesai: string;
  alasan: string;
  bukti_file?: string;
  status: 'Pending' | 'Disetujui' | 'Ditolak';
  created_at: string;
}

export interface HariLibur {
  id: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  keterangan: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  action: string;
  resource: string;
  resource_id?: string;
  details?: string;
  created_at: string;
}

export interface GeneralSettings {
  school_name: string;
  school_year: string;
  logo_url: string;
  copyright: string;
  batas_jam_masuk: string; // e.g. "07:15"
  batas_jam_pulang: string; // e.g. "15:00"
  hari_kerja: number[]; // e.g. [1, 2, 3, 4, 5] (1=Monday, 7=Sunday)
  wa_notification: boolean;
  wa_provider: string;
  wa_token: string;
}

export interface ScanResult {
  success: boolean;
  message: string;
  personName?: string;
  personRole?: 'Siswa' | 'Guru';
  detailClass?: string;
  scanType?: 'Masuk' | 'Pulang';
  status?: StatusKehadiran;
  time?: string;
  lateMinutes?: number;
  waSent?: boolean;
}
