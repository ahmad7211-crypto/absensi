import { Jurusan, Kelas, Guru, Siswa, GeneralSettings, UserAccount, HariLibur, Perizinan, AuditLog } from '../types';

export const initialSettings: GeneralSettings = {
  school_name: 'SMK Negeri 1 Indonesia',
  school_year: '2025/2026',
  logo_url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=200&q=80',
  copyright: '© 2026 SMK Negeri 1 Indonesia. All rights reserved.',
  batas_jam_masuk: '07:15',
  batas_jam_pulang: '15:00',
  hari_kerja: [1, 2, 3, 4, 5], // Monday - Friday
  wa_notification: true,
  wa_provider: 'Fonnte',
  wa_token: 'FN-DEMO-TOKEN-88912',
};

export const initialJurusan: Jurusan[] = [
  { id: 'j1', nama_jurusan: 'Rekayasa Perangkat Lunak', kode_jurusan: 'RPL' },
  { id: 'j2', nama_jurusan: 'Akuntansi dan Keuangan Lembaga', kode_jurusan: 'AKL' },
  { id: 'j3', nama_jurusan: 'Otomatisasi dan Tata Kelola Perkantoran', kode_jurusan: 'OTKP' },
  { id: 'j4', nama_jurusan: 'Bisnis Daring dan Pemasaran', kode_jurusan: 'BDP' },
];

export const initialGuru: Guru[] = [
  { id: 'g1', nip: '198501152010011001', nama: 'Budi Santoso, S.Kom.', mata_pelajaran: 'Pemrograman Web', jenis_kelamin: 'Laki-laki', rfid_code: 'RF-882191', no_hp: '081234567890' },
  { id: 'g2', nip: '198803222012022002', nama: 'Siti Rahmawati, S.Pd.', mata_pelajaran: 'Matematika', jenis_kelamin: 'Perempuan', rfid_code: 'RF-882192', no_hp: '081234567891' },
  { id: 'g3', nip: '199007112015011003', nama: 'Ahmad Fauzi, M.T.', mata_pelajaran: 'Basis Data', jenis_kelamin: 'Laki-laki', rfid_code: 'RF-882193', no_hp: '081234567892' },
  { id: 'g4', nip: '199205182018022004', nama: 'Dewi Lestari, S.Pd.', mata_pelajaran: 'Bahasa Indonesia', jenis_kelamin: 'Perempuan', rfid_code: 'RF-882194', no_hp: '081234567893' },
];

export const initialKelas: Kelas[] = [
  { id: 'k1', tingkat: 'X', id_jurusan: 'j1', index_kelas: '1', nama_kelas: 'X RPL 1', id_wali_kelas: 'g1' },
  { id: 'k2', tingkat: 'XI', id_jurusan: 'j1', index_kelas: '1', nama_kelas: 'XI RPL 1', id_wali_kelas: 'g3' },
  { id: 'k3', tingkat: 'XII', id_jurusan: 'j2', index_kelas: '1', nama_kelas: 'XII AKL 1', id_wali_kelas: 'g2' },
  { id: 'k4', tingkat: 'X', id_jurusan: 'j3', index_kelas: '1', nama_kelas: 'X OTKP 1', id_wali_kelas: 'g4' },
];

export const initialSiswa: Siswa[] = [
  { id: 's1', nis: '20241001', nama: 'Aditya Pratama', id_kelas: 'k1', jenis_kelamin: 'Laki-laki', rfid_code: 'RF-10001', no_hp: '085711223344', poin_keterlambatan: 0 },
  { id: 's2', nis: '20241002', nama: 'Anisa Nurhaliza', id_kelas: 'k1', jenis_kelamin: 'Perempuan', rfid_code: 'RF-10002', no_hp: '085711223345', poin_keterlambatan: 5 },
  { id: 's3', nis: '20241003', nama: 'Bagas Wahyu', id_kelas: 'k1', jenis_kelamin: 'Laki-laki', rfid_code: 'RF-10003', no_hp: '085711223346', poin_keterlambatan: 15 },
  { id: 's4', nis: '20241004', nama: 'Citra Dewi', id_kelas: 'k1', jenis_kelamin: 'Perempuan', rfid_code: 'RF-10004', no_hp: '085711223347', poin_keterlambatan: 0 },
  { id: 's5', nis: '20241005', nama: 'Diki Kurniawan', id_kelas: 'k1', jenis_kelamin: 'Laki-laki', rfid_code: 'RF-10005', no_hp: '085711223348', poin_keterlambatan: 25 },

  { id: 's6', nis: '20231001', nama: 'Eka Putri', id_kelas: 'k2', jenis_kelamin: 'Perempuan', rfid_code: 'RF-20001', no_hp: '085722334455', poin_keterlambatan: 0 },
  { id: 's7', nis: '20231002', nama: 'Fajar Hidayat', id_kelas: 'k2', jenis_kelamin: 'Laki-laki', rfid_code: 'RF-20002', no_hp: '085722334456', poin_keterlambatan: 10 },
  { id: 's8', nis: '20231003', nama: 'Gilang Ramadhan', id_kelas: 'k2', jenis_kelamin: 'Laki-laki', rfid_code: 'RF-20003', no_hp: '085722334457', poin_keterlambatan: 0 },

  { id: 's9', nis: '20221001', nama: 'Hana Fitriani', id_kelas: 'k3', jenis_kelamin: 'Perempuan', rfid_code: 'RF-30001', no_hp: '085733445566', poin_keterlambatan: 0 },
  { id: 's10', nis: '20221002', nama: 'Irfan Hakim', id_kelas: 'k3', jenis_kelamin: 'Laki-laki', rfid_code: 'RF-30002', no_hp: '085733445567', poin_keterlambatan: 0 },
];

export const initialUsers: UserAccount[] = [
  { id: 'u1', username: 'superadmin', email: 'adminsuper@gmail.com', role: 'superadmin' },
  { id: 'u2', username: 'admin', email: 'admin@smkn1.sch.id', role: 'admin' },
  { id: 'u3', username: 'walikelas_budi', email: 'budi@smkn1.sch.id', role: 'guru', id_guru: 'g1' },
  { id: 'u4', username: 'kepsek', email: 'kepsek@smkn1.sch.id', role: 'kepsek' },
  { id: 'u5', username: 'petugas_scanner', email: 'scanner@smkn1.sch.id', role: 'scanner' },
];

export const initialHariLibur: HariLibur[] = [
  { id: 'hl1', tanggal_mulai: '2026-08-17', tanggal_selesai: '2026-08-17', keterangan: 'HUT Kemerdekaan RI Ke-81' },
];

export const initialPerizinan: Perizinan[] = [
  {
    id: 'pz1',
    nis_or_nip: '20241004',
    target_type: 'siswa',
    nama: 'Citra Dewi',
    tipe: 'Sakit',
    tanggal_mulai: '2026-08-08',
    tanggal_selesai: '2026-08-09',
    alasan: 'Demam tinggi dan flu berat',
    status: 'Pending',
    created_at: '2026-08-08 06:30',
  },
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log1',
    user_id: 'u1',
    user_name: 'Super Admin',
    action: 'INITIALIZE',
    resource: 'System',
    details: 'System initialized with initial data set',
    created_at: '2026-08-08 00:00:00',
  },
];
