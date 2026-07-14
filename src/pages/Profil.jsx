import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { updateProfile } from '../services/api';
import { 
  User, Mail, Shield, ShieldCheck, Sun, Moon, 
  Settings, Save, RefreshCw, KeyRound 
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function Profil() {
  const { profile, user, refreshProfile } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [nama, setNama] = useState(profile?.nama || '');
  const [submitting, setSubmitting] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!nama.trim()) {
      toast.error('Nama tidak boleh kosong.');
      return;
    }

    setSubmitting(true);
    try {
      await updateProfile(user.id, { nama: nama.trim(), role: profile.role });
      await refreshProfile();
      toast.success('Profil berhasil diperbarui!');
    } catch (err) {
      console.error('Failed to update profile:', err);
      toast.error('Gagal memperbarui profil.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          Pengaturan Profil
        </h2>
        <p className="text-slate-400 text-sm">
          Kelola informasi akun dan preferensi tampilan aplikasi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Avatar & Overview */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-xl shadow-indigo-500/10">
              {profile?.nama ? profile.nama[0].toUpperCase() : 'U'}
            </div>
            <span className="absolute bottom-1 right-1 p-1.5 bg-indigo-600 text-white rounded-full border-2 border-white dark:border-slate-800">
              <Settings className="h-4 w-4" />
            </span>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg">
              {profile?.nama || 'Pengguna'}
            </h3>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
              {profile?.role || 'Siswa'}
            </p>
          </div>

          <div className="w-full border-t border-slate-100 dark:border-slate-700 pt-4 space-y-2 text-xs text-slate-400 text-left">
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-indigo-500" />
              <span className="truncate">{user?.email}</span>
            </div>
            <div className="flex items-center space-x-2">
              {profile?.role === 'admin' ? (
                <ShieldCheck className="h-4 w-4 text-purple-500" />
              ) : (
                <Shield className="h-4 w-4 text-indigo-500" />
              )}
              <span className="capitalize">{profile?.role}</span>
            </div>
            {profile?.created_at && (
              <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-50 dark:border-slate-900">
                Terdaftar sejak: {format(new Date(profile.created_at), 'dd MMMM yyyy', { locale: id })}
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Edit Profile & Preferences */}
        <div className="lg:col-span-2 space-y-6">
          {/* Edit Form */}
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md">
            <h3 className="font-bold text-slate-800 dark:text-white text-base mb-6">
              Detail Akun
            </h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-350 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <User className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Nama Lengkap Anda"
                    className="block w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm text-slate-800 dark:text-slate-100 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-650 dark:text-slate-400 mb-1.5">
                  Alamat Email (Tidak Dapat Diubah)
                </label>
                <div className="relative opacity-60">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Mail className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="block w-full pl-11 pr-4 py-3 border border-slate-250 dark:border-slate-750 bg-slate-100 dark:bg-slate-900 rounded-xl focus:outline-none text-sm text-slate-500 dark:text-slate-450 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/15 transition-all hover:-translate-y-0.5 cursor-pointer flex items-center space-x-2"
                >
                  {submitting ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>

          {/* Theme Preference Settings */}
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md">
            <h3 className="font-bold text-slate-800 dark:text-white text-base mb-2">
              Preferensi Aplikasi
            </h3>
            <p className="text-xs text-slate-400 mb-6">Sesuaikan tampilan tema aplikasi sesuai kenyamanan mata Anda.</p>

            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-3">
                {isDark ? (
                  <div className="p-2.5 bg-slate-800 rounded-xl text-amber-400 border border-slate-700">
                    <Moon className="h-5 w-5" />
                  </div>
                ) : (
                  <div className="p-2.5 bg-white rounded-xl text-slate-500 shadow-sm border border-slate-200/50">
                    <Sun className="h-5 w-5" />
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white">
                    Mode Gelap (Dark Mode)
                  </h4>
                  <p className="text-xs text-slate-400">
                    {isDark ? 'Tema gelap saat ini aktif.' : 'Tema terang saat ini aktif.'}
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                onClick={toggleTheme}
                className={`relative inline-flex h-6.5 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-250 focus:outline-none ${
                  isDark ? 'bg-indigo-650' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow ring-0 transition duration-250 ${
                    isDark ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
