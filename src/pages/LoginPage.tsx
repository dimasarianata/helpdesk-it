import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, UserPlus, LogIn } from 'lucide-react';
import {
  loginWithEmail,
  loginWithGoogle,
  registerUserWithEmail,
  translateAuthError,
} from '../services/authService';

export const LoginPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regDepartment, setRegDepartment] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Mohon masukkan alamat email dan kata sandi.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await loginWithEmail(email, password);
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !regName.trim() ||
      !regDepartment.trim() ||
      !regEmail.trim() ||
      !regPassword
    ) {
      setError('Seluruh kolom pendaftaran wajib diisi.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Kata sandi minimal terdiri dari 6 karakter.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await registerUserWithEmail({
        name: regName,
        email: regEmail,
        password: regPassword,
        department: regDepartment,
      });
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    setError('');
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="lg:w-[46%] bg-[#0F2140] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">
              HelpDesk IT
            </p>
            <p className="text-xs text-slate-300">
              Sistem Ticketing Helpdesk Berbasis Web
            </p>
          </div>
        </div>

        <div className="my-10 lg:my-0 max-w-lg space-y-6">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-balance">
            Sistem Pelaporan dan Penanganan Layanan IT Terpusat
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Laporkan kendala Hardware, Software, Network, maupun Account dalam satu sistem terintegrasi. Setiap tiket tercatat permanen dan ditangani sesuai peran akses.
          </p>

          <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <p className="text-sm font-semibold text-white">1. User</p>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Buat pengaduan &amp; pantau tanggapan Helpdesk.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">2. Helpdesk</p>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Tangani tiket masuk, ubah status &amp; beri solusi.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">3. Admin</p>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Pantau seluruh tiket, kelola akun &amp; laporan.
              </p>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400">
          HelpDesk IT · Sistem Informasi Layanan Dukungan IT
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Mode Tabs: Masuk / Daftar User */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-[#0F2140] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Masuk Akun</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-[#0F2140] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Daftar User</span>
            </button>
          </div>

          {mode === 'login' ? (
            <>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Masuk ke Sistem
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Masuk menggunakan akun Anda. Sistem akan mengarahkan ke dashboard sesuai peran (Admin, Helpdesk, atau User).
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Alamat Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="nama@domain.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Kata Sandi
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Masukkan kata sandi"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 leading-relaxed">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F2140]"
                >
                  <span>{submitting ? 'Memproses...' : 'Masuk'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="shrink-0 mx-3 text-xs text-slate-400">atau</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Masuk dengan Google</span>
              </button>

              <div className="pt-4 border-t border-slate-200 space-y-1.5 text-xs text-slate-600 leading-relaxed">
                <p className="font-semibold text-slate-800">
                  Informasi Akses Role:
                </p>
                <p>
                  Akun baru otomatis terdaftar sebagai <strong>User</strong>. Untuk masuk sebagai <strong>Admin</strong> pertama kali, klik <strong>Masuk dengan Google</strong> menggunakan email pemilik project (<span className="font-mono text-[11px] text-slate-800">dimasarianto200605@gmail.com</span>), lalu buat atau ubah akun <strong>Helpdesk</strong> &amp; <strong>Admin</strong> di menu <strong>Kelola Pengguna</strong>.
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Registrasi Akun User
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Buat akun baru untuk melaporkan masalah IT dan memantau status tiket Anda.
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => {
                      setRegName(e.target.value);
                      setError('');
                    }}
                    placeholder="Contoh: Andi Pratama"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-dept"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Departemen / Unit Kerja
                  </label>
                  <input
                    id="reg-dept"
                    type="text"
                    value={regDepartment}
                    onChange={(e) => {
                      setRegDepartment(e.target.value);
                      setError('');
                    }}
                    placeholder="Contoh: Keuangan / Mahasiswa SI"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Alamat Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="nama@domain.com"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Kata Sandi
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        setError('');
                      }}
                      placeholder="Min. 6 karakter"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-confirm"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Ulangi Kata Sandi
                    </label>
                    <input
                      id="reg-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={regConfirmPassword}
                      onChange={(e) => {
                        setRegConfirmPassword(e.target.value);
                        setError('');
                      }}
                      placeholder="Ulangi kata sandi"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 leading-relaxed">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>{submitting ? 'Mendaftarkan...' : 'Daftar & Masuk'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
