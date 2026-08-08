import React, { useState } from 'react';
import { getUsers, saveUsers, getGuru, addAuditLog } from '../lib/storage';
import { UserAccount, UserRole, Guru } from '../types';
import { UserCog, Plus, Edit2, Trash2, Shield, X, Link } from 'lucide-react';

export const PetugasView: React.FC = () => {
  const [userList, setUserList] = useState<UserAccount[]>(getUsers());
  const [guruList] = useState<Guru[]>(getGuru());

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [idGuru, setIdGuru] = useState('');

  const handleOpenForm = (u?: UserAccount) => {
    if (u) {
      setEditingUser(u);
      setUsername(u.username);
      setEmail(u.email);
      setRole(u.role);
      setIdGuru(u.id_guru || '');
    } else {
      setEditingUser(null);
      setUsername('');
      setEmail('');
      setRole('admin');
      setIdGuru('');
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      const updated = userList.map((u) =>
        u.id === editingUser.id
          ? { ...u, username, email, role, id_guru: idGuru || undefined }
          : u
      );
      saveUsers(updated);
      setUserList(updated);
      addAuditLog('Superadmin', 'UPDATE_USER', 'Users', `Updated user ${username}`);
    } else {
      const newUser: UserAccount = {
        id: 'u_' + Date.now(),
        username,
        email,
        role,
        id_guru: idGuru || undefined,
      };
      const updated = [...userList, newUser];
      saveUsers(updated);
      setUserList(updated);
      addAuditLog('Superadmin', 'CREATE_USER', 'Users', `Created user ${username} with role ${role}`);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Hapus akun petugas ini?')) {
      const updated = userList.filter((u) => u.id !== id);
      saveUsers(updated);
      setUserList(updated);
      addAuditLog('Superadmin', 'DELETE_USER', 'Users', `Deleted user ID ${id}`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Manajemen Petugas & Pengguna</h1>
          <p className="text-xs text-slate-500">Kelola akun, hak akses role Shield, dan tautkan profil Wali Kelas</p>
        </div>

        <button
          onClick={() => handleOpenForm()}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Akun Petugas
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Username</th>
                <th className="p-3">Email</th>
                <th className="p-3">Hak Akses Role</th>
                <th className="p-3">Tautan Profil Guru</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {userList.map((user) => {
                const linkedGuru = guruList.find((g) => g.id === user.id_guru);
                return (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{user.username}</td>
                    <td className="p-3 font-mono text-slate-600">{user.email}</td>
                    <td className="p-3">
                      <span className="font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full uppercase text-[10px]">
                        {user.role}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-slate-700">
                      {linkedGuru ? (
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md text-[11px] font-bold inline-flex items-center gap-1">
                          <Link className="w-3 h-3 text-emerald-600" />
                          {linkedGuru.nama}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Tidak ditautkan</span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={() => handleOpenForm(user)}
                        className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer inline-block"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer inline-block"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* FORM MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingUser ? 'Edit Akun Petugas' : 'Tambah Petugas Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hak Akses Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="superadmin">Super Admin</option>
                  <option value="admin">Staf Petugas (Admin)</option>
                  <option value="guru">Wali Kelas (Guru)</option>
                  <option value="kepsek">Kepala Sekolah</option>
                  <option value="scanner">Scanner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hubungkan ke Profil Guru (Khusus Wali Kelas)</label>
                <select
                  value={idGuru}
                  onChange={(e) => setIdGuru(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Tidak Dihubungkan --</option>
                  {guruList.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama} ({g.nip})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
