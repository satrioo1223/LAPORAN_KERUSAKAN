import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Mail, Lock, User, Wrench, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function Login() {
  const { user, login, register, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Mode: 'login' | 'register' | 'forgot'
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/';

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      const userRole = user.user_metadata?.role || 'siswa';
      if (userRole === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/siswa', { replace: true });
      }
    }
  }, [user, navigate]);

  const {
    register: registerField,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const result = await login(data.email, data.password);
        toast.success('Login berhasil!');
        
        // Redirect dynamically based on role after profile is loaded
        // However, onAuthStateChange in AuthContext will handle state reload.
        // We'll navigate after a tiny delay or based on user meta
        const userRole = result?.user?.user_metadata?.role || 'siswa';
        if (userRole === 'admin') {
          navigate('/admin');
        } else {
          navigate('/siswa');
        }
      } else if (mode === 'register') {
        const result = await register(data.email, data.password, data.nama, data.role);
        
        if (result?.session) {
          toast.success('Pendaftaran berhasil! Anda telah masuk secara otomatis.');
          const userRole = result?.user?.user_metadata?.role || 'siswa';
          if (userRole === 'admin') {
            navigate('/admin', { replace: true });
          } else {
            navigate('/siswa', { replace: true });
          }
        } else {
          toast.success('Pendaftaran berhasil! Silakan periksa email untuk konfirmasi.');
          setMode('login');
          reset();
        }
      } else {
        await resetPassword(data.email);
        toast.success('Email pemulihan kata sandi telah dikirim.');
        setMode('login');
        reset();
      }
    } catch (err) {
      console.error('Auth Error:', err);
      toast.error(err.message || 'Proses gagal. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 transition-colors duration-300 px-4 py-12 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-purple-500/10 blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-2xl relative z-10">
        
        {/* Back Link */}
        <div className="flex justify-between items-center">
          <Link
            to="/"
            className="inline-flex items-center space-x-1 text-sm text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </Link>
          <div className="flex items-center space-x-1.5 text-indigo-600 dark:text-indigo-400">
            <Wrench className="h-5 w-5" />
            <span className="font-bold text-sm">CareSchool</span>
          </div>
        </div>

        {/* Title */}
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {mode === 'login' && 'Selamat Datang'}
            {mode === 'register' && 'Buat Akun Baru'}
            {mode === 'forgot' && 'Lupa Kata Sandi'}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {mode === 'login' && 'Masuk untuk melaporkan dan memantau fasilitas sekolah'}
            {mode === 'register' && 'Daftarkan email Anda untuk mulai berkontribusi'}
            {mode === 'forgot' && 'Masukkan email untuk tautan pemulihan sandi'}
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            
            {/* Nama (only in Register) */}
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
                    <User className="h-5 w-5" />
                  </span>
                  <input
                    type="text"
                    {...registerField('nama', { required: 'Nama harus diisi' })}
                    className="block w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm text-slate-800 dark:text-slate-100"
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
                {errors.nama && (
                  <p className="mt-1 text-xs text-red-500">{errors.nama.message}</p>
                )}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="email"
                  {...registerField('email', { 
                    required: 'Email harus diisi',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Format email tidak valid'
                    }
                  })}
                  className="block w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm text-slate-800 dark:text-slate-100"
                  placeholder="name@school.sch.id"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            {/* Password (except Forgot) */}
            {mode !== 'forgot' && (
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
                    <Lock className="h-5 w-5" />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...registerField('password', { 
                      required: 'Kata sandi harus diisi',
                      minLength: {
                        value: 6,
                        message: 'Kata sandi minimal 6 karakter'
                      }
                    })}
                    className="block w-full pl-11 pr-10 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm text-slate-800 dark:text-slate-100"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 dark:text-slate-500 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
                )}
              </div>
            )}

            {/* Role (only in Register) */}
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Daftar Sebagai
                </label>
                <select
                  {...registerField('role', { required: 'Pilih role Anda' })}
                  className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm text-slate-800 dark:text-slate-100"
                >
                  <option value="siswa">Siswa (Student)</option>
                  <option value="admin">Admin Sekolah</option>
                </select>
              </div>
            )}
          </div>

          {/* Action Links */}
          {mode === 'login' && (
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => { setMode('forgot'); reset(); }}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Lupa Kata Sandi?
              </button>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-0.5 cursor-pointer flex items-center justify-center space-x-2"
          >
            {submitting ? (
              <span className="w-5 h-5 border-2 border-white rounded-full animate-spin border-t-transparent"></span>
            ) : (
              <span>
                {mode === 'login' && 'Masuk Ke Akun'}
                {mode === 'register' && 'Daftar Sekarang'}
                {mode === 'forgot' && 'Kirim Email Pemulihan'}
              </span>
            )}
          </button>
        </form>

        {/* Footer Toggle */}
        <div className="border-t border-slate-100 dark:border-slate-700/80 pt-6 text-center text-sm text-slate-400 dark:text-slate-500">
          {mode === 'login' ? (
            <p>
              Belum punya akun?{' '}
              <button
                onClick={() => { setMode('register'); reset(); }}
                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Daftar Disini
              </button>
            </p>
          ) : (
            <p>
              Sudah punya akun?{' '}
              <button
                onClick={() => { setMode('login'); reset(); }}
                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Masuk Disini
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
