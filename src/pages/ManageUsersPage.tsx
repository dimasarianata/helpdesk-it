import React, { useState } from 'react';
import { UserPlus, Search, X, Pencil, Trash2 } from 'lucide-react';
import { RoleLabel } from '../components/StatusIndicator';
import { formatIndonesianFirestoreError } from '../firebase/errorHandler';
import { translateAuthError } from '../services/authService';
import { FIELD_LIMITS, UserAccount, UserRole } from '../types';

interface ManageUsersPageProps {
  users: UserAccount[];
  loading: boolean;
  currentUserId: string;
  onAddUser: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    department: string;
  }) => Promise<void>;
  onToggleUserStatus: (targetUser: UserAccount) => Promise<void>;
  onChangeUserRole: (targetUser: UserAccount, role: UserRole) => Promise<void>;
  onEditUser: (
    targetUser: UserAccount,
    updates: { name: string; department: string; role: UserRole }
  ) => Promise<void>;
  onDeleteUser: (targetUser: UserAccount) => Promise<void>;
}

export const ManageUsersPage: React.FC<ManageUsersPageProps> = ({
  users,
  loading,
  currentUserId,
  onAddUser,
  onToggleUserStatus,
  onChangeUserRole,
  onEditUser,
  onDeleteUser,
}) => {
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showDemoSetup, setShowDemoSetup] = useState(false);

  // Edit & Delete inline state
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [editName, setEditName] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('user');
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('helpdesk');
  const [newDepartment, setNewDepartment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Batch Demo Setup state (Admin-only)
  const [demoAdminEmail, setDemoAdminEmail] = useState('admin.uas@helpdesk.id');
  const [demoHelpdeskEmail, setDemoHelpdeskEmail] = useState('helpdesk.uas@helpdesk.id');
  const [demoUserEmail, setDemoUserEmail] = useState('user.uas@helpdesk.id');
  const [demoPassword, setDemoPassword] = useState('');
  const [demoSubmitting, setDemoSubmitting] = useState(false);
  const [demoStatus, setDemoStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredUsers = users.filter((u) => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  const handleCreateDemoAccounts = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoAdminEmail.trim() || !demoHelpdeskEmail.trim() || !demoUserEmail.trim()) {
      setDemoStatus({ type: 'err', text: 'Ketiga alamat email demo wajib diisi.' });
      return;
    }
    if (demoPassword.length < 6) {
      setDemoStatus({ type: 'err', text: 'Kata sandi demo minimal 6 karakter.' });
      return;
    }

    setDemoSubmitting(true);
    setDemoStatus(null);
    const targets: Array<{ name: string; email: string; role: UserRole; department: string }> = [
      {
        name: 'Admin Demo UAS',
        email: demoAdminEmail.trim(),
        role: 'admin',
        department: 'Manajemen Sistem Informasi',
      },
      {
        name: 'Helpdesk Demo UAS',
        email: demoHelpdeskEmail.trim(),
        role: 'helpdesk',
        department: 'Tim IT Support',
      },
      {
        name: 'User Demo UAS',
        email: demoUserEmail.trim(),
        role: 'user',
        department: 'Pengguna / Karyawan',
      },
    ];

    const created: string[] = [];
    const skipped: string[] = [];
    try {
      for (const item of targets) {
        try {
          await onAddUser({
            name: item.name,
            email: item.email,
            password: demoPassword,
            role: item.role,
            department: item.department,
          });
          created.push(`${item.role.toUpperCase()} (${item.email})`);
        } catch (err) {
          const code =
            typeof err === 'object' && err !== null && 'code' in err
              ? String((err as { code: string }).code)
              : '';
          if (code === 'auth/email-already-in-use') {
            skipped.push(`${item.email} (sudah ada)`);
          } else {
            throw err;
          }
        }
      }

      const parts: string[] = [];
      if (created.length > 0) parts.push(`Berhasil dibuat: ${created.join(', ')}.`);
      if (skipped.length > 0) parts.push(`Dilewati: ${skipped.join(', ')}.`);
      setDemoStatus({
        type: 'ok',
        text: parts.join(' ') || 'Seluruh akun demo sudah siap digunakan.',
      });
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'code' in err
          ? translateAuthError(err)
          : formatIndonesianFirestoreError(err);
      setDemoStatus({ type: 'err', text: msg });
    } finally {
      setDemoSubmitting(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || !newDepartment.trim() || !newPassword) {
      setFormError('Nama lengkap, email, kata sandi awal, dan departemen wajib diisi.');
      return;
    }
    if (newPassword.length < 6) {
      setFormError('Kata sandi awal minimal 6 karakter.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await onAddUser({
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
        department: newDepartment.trim(),
      });
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('helpdesk');
      setNewDepartment('');
      setShowAddForm(false);
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'code' in err
          ? translateAuthError(err)
          : formatIndonesianFirestoreError(err);
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const openEditUser = (target: UserAccount) => {
    setEditingUser(target);
    setEditName(target.name);
    setEditDepartment(target.department);
    setEditRole(target.role);
    setEditError('');
    setConfirmDeleteUid(null);
    setShowAddForm(false);
    setShowDemoSetup(false);
  };

  const handleSaveEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (
      editName.trim().length < FIELD_LIMITS.NAME_MIN ||
      editDepartment.trim().length < FIELD_LIMITS.DEPT_MIN
    ) {
      setEditError('Nama lengkap dan departemen minimal 2 karakter.');
      return;
    }

    setEditSubmitting(true);
    setEditError('');
    try {
      await onEditUser(editingUser, {
        name: editName.trim(),
        department: editDepartment.trim(),
        role: editRole,
      });
      setEditingUser(null);
    } catch (err) {
      setEditError(formatIndonesianFirestoreError(err));
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleConfirmDelete = async (target: UserAccount) => {
    setDeletingUid(target.uid);
    try {
      await onDeleteUser(target);
      setConfirmDeleteUid(null);
      if (editingUser?.uid === target.uid) {
        setEditingUser(null);
      }
    } finally {
      setDeletingUid(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Kelola Pengguna
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kelola akun pengguna, petugas Helpdesk, dan siapkan akun demo untuk dosen penguji.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowDemoSetup((prev) => !prev);
              setShowAddForm(false);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            <span>{showDemoSetup ? 'Tutup Setup Demo' : 'Siapkan 3 Akun Demo Dosen'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAddForm((prev) => !prev);
              setShowDemoSetup(false);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F2140] hover:bg-[#19335E] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            {showAddForm ? (
              <>
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tutup Form</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tambah Akun</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Setup 3 Akun Demo Dosen */}
      {showDemoSetup && (
        <form
          onSubmit={handleCreateDemoAccounts}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Buat 3 Akun Demo Sekaligus (Admin, Helpdesk, User)
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Gunakan fitur ini untuk membuat akun login Email &amp; Password bagi dosen penguji agar dosen dapat mencoba setiap aktor tanpa memakai akun Google pribadi. Pastikan metode login <strong>Email/Password</strong> sudah diaktifkan di Firebase Console terlebih dahulu.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="demo-admin-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email Demo Admin
              </label>
              <input
                id="demo-admin-email"
                type="email"
                value={demoAdminEmail}
                onChange={(e) => setDemoAdminEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label htmlFor="demo-helpdesk-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email Demo Helpdesk
              </label>
              <input
                id="demo-helpdesk-email"
                type="email"
                value={demoHelpdeskEmail}
                onChange={(e) => setDemoHelpdeskEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label htmlFor="demo-user-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email Demo User
              </label>
              <input
                id="demo-user-email"
                type="email"
                value={demoUserEmail}
                onChange={(e) => setDemoUserEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label htmlFor="demo-password" className="block text-xs font-semibold text-slate-700 mb-1">
                Kata Sandi Demo (untuk ke-3 akun)
              </label>
              <input
                id="demo-password"
                type="password"
                value={demoPassword}
                onChange={(e) => setDemoPassword(e.target.value)}
                placeholder="Min. 6 karakter"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
          </div>

          {demoStatus && (
            <p
              className={`text-xs font-medium rounded-lg px-3 py-2 border leading-relaxed ${
                demoStatus.type === 'ok'
                  ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                  : 'text-red-700 bg-red-50 border-red-200'
              }`}
            >
              {demoStatus.text}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowDemoSetup(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={demoSubmitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 rounded-lg"
            >
              {demoSubmitting ? 'Membuat 3 Akun...' : 'Buat 3 Akun Demo Sekarang'}
            </button>
          </div>
        </form>
      )}

      {/* Form Tambah Pengguna */}
      {showAddForm && (
        <form
          onSubmit={handleCreateUser}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Buat Akun Pengguna / Helpdesk Baru
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Akun langsung didaftarkan ke Firebase Authentication (kata sandi terenkripsi dan tidak disimpan di Firestore).
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label
                htmlFor="user-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Lengkap
              </label>
              <input
                id="user-name"
                type="text"
                maxLength={FIELD_LIMITS.NAME_MAX}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama lengkap"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label
                htmlFor="user-email"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Email
              </label>
              <input
                id="user-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="email@domain.com"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label
                htmlFor="user-password"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Kata Sandi Awal
              </label>
              <input
                id="user-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 6 karakter"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label
                htmlFor="user-dept"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Departemen / Tim
              </label>
              <input
                id="user-dept"
                type="text"
                maxLength={FIELD_LIMITS.DEPT_MAX}
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                placeholder="Contoh: Tim Helpdesk IT"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label
                htmlFor="user-role"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Peran Akses
              </label>
              <select
                id="user-role"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              >
                <option value="user">User</option>
                <option value="helpdesk">Helpdesk</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 rounded-lg"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Akun'}
            </button>
          </div>
        </form>
      )}

      {/* Form Edit Pengguna */}
      {editingUser && (
        <form
          onSubmit={handleSaveEditUser}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Edit Data &amp; Akses Pengguna
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Mengubah profil atau role akses untuk <strong className="text-slate-700">{editingUser.email}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Tutup form edit"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="edit-user-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap
              </label>
              <input
                id="edit-user-name"
                type="text"
                maxLength={FIELD_LIMITS.NAME_MAX}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label htmlFor="edit-user-dept" className="block text-xs font-semibold text-slate-700 mb-1">
                Departemen / Tim
              </label>
              <input
                id="edit-user-dept"
                type="text"
                maxLength={FIELD_LIMITS.DEPT_MAX}
                value={editDepartment}
                onChange={(e) => setEditDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              />
            </div>
            <div>
              <label htmlFor="edit-user-role" className="block text-xs font-semibold text-slate-700 mb-1">
                Peran Akses (Role)
              </label>
              <select
                id="edit-user-role"
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F2140]"
              >
                <option value="user">User</option>
                <option value="helpdesk">Helpdesk</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {editError && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {editError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={editSubmitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 rounded-lg"
            >
              {editSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'user', label: 'User' },
            { id: 'helpdesk', label: 'Helpdesk' },
            { id: 'admin', label: 'Admin' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id as 'all' | UserRole)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                roleFilter === tab.id
                  ? 'bg-white text-[#0F2140] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau divisi..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140]"
          />
        </div>
      </div>

      {/* Tabel Pengguna */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Memuat daftar pengguna dari Firestore...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6">Nama &amp; Email</th>
                  <th className="py-3 px-4 whitespace-nowrap">Departemen</th>
                  <th className="py-3 px-4 whitespace-nowrap">Role</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status Akun</th>
                  <th className="py-3 px-4 whitespace-nowrap">Terdaftar</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                      Tidak ada pengguna yang cocok dengan filter saat ini.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const isSelf = user.uid === currentUserId;
                    return (
                      <tr
                        key={user.uid}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3.5 px-6">
                          <p className="font-semibold text-slate-900">{user.name}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                          {user.department}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {isSelf ? (
                            <RoleLabel role={user.role} />
                          ) : (
                            <select
                              aria-label={`Ubah role ${user.name}`}
                              value={user.role}
                              onChange={(e) =>
                                void onChangeUserRole(user, e.target.value as UserRole)
                              }
                              className="text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-[#0F2140]"
                            >
                              <option value="user">User</option>
                              <option value="helpdesk">Helpdesk</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold ${
                              user.active ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {user.active ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {user.createdAtText}
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          {isSelf ? (
                            <span className="text-xs text-slate-400">Akun Aktif Anda</span>
                          ) : confirmDeleteUid === user.uid ? (
                            <div className="inline-flex items-center gap-1.5">
                              <span className="text-xs text-red-700 font-medium mr-1">
                                Hapus akun?
                              </span>
                              <button
                                type="button"
                                disabled={deletingUid === user.uid}
                                onClick={() => void handleConfirmDelete(user)}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
                              >
                                {deletingUid === user.uid ? 'Menghapus...' : 'Ya, Hapus'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUid(null)}
                                className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditUser(user)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0F2140] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                                title="Edit nama, departemen, atau role"
                              >
                                <Pencil className="w-3 h-3" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void onToggleUserStatus(user)}
                                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                                  user.active
                                    ? 'text-slate-700 bg-slate-100 hover:bg-slate-200'
                                    : 'text-white bg-[#0F2140] hover:bg-[#19335E]'
                                }`}
                              >
                                {user.active ? 'Nonaktifkan' : 'Aktifkan'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUid(user.uid)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap"
                                title="Hapus pengguna dari daftar"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">
        Catatan: Menghapus akun akan mencabut profil dan hak akses pengguna dari aplikasi. Jika Anda ingin menggunakan ulang alamat email yang sama dengan kata sandi baru, hapus juga email tersebut di <strong>Firebase Console → Authentication → Users</strong>, atau gunakan tombol <strong>Edit</strong> untuk langsung mengubah nama, departemen, maupun role tanpa perlu menghapus akun.
      </p>
    </div>
  );
};
