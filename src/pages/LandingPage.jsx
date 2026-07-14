import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getGeneralStatsSummary } from '../services/api';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  PlusCircle, 
  MessageSquare,
  Activity,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export default function LandingPage() {
  const [stats, setStats] = useState({ total: 0, menunggu: 0, diproses: 0, selesai: 0 });
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    async function loadStats() {
      try {
        const summary = await getGeneralStatsSummary();
        setStats(summary);
      } catch (err) {
        console.error('Failed to load landing stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  // Handle smooth scroll from navigation clicks
  useEffect(() => {
    if (location.state?.scrollTo) {
      const element = document.getElementById(location.state.scrollTo);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        // Clear state
        window.history.replaceState({}, document.title);
      }
    }
  }, [location]);

  return (
    <div className="space-y-24 pb-20 overflow-hidden">
      {/* 1. HERO SECTION (id="beranda") */}
      <section id="beranda" className="relative pt-12 sm:pt-20 lg:pt-28">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] pointer-events-none opacity-20 dark:opacity-10 blur-3xl">
          <div className="absolute top-12 left-1/4 w-72 h-72 rounded-full bg-indigo-600"></div>
          <div className="absolute top-20 right-1/4 w-80 h-80 rounded-full bg-purple-500"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 relative z-10">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 rounded-full text-indigo-600 dark:text-indigo-400 font-semibold text-xs sm:text-sm animate-pulse-soft">
            <Activity className="h-4 w-4" />
            <span>Realtime Monitoring Fasilitas Sekolah</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
            Laporkan Kerusakan Fasilitas Sekolah dengan{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
              Cepat & Mudah
            </span>
          </h1>

          <p className="text-slate-500 dark:text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            CareSchool memudahkan siswa untuk melaporkan masalah sarana prasarana sekolah secara digital, dan membantu admin memperbaikinya secara transparan dan realtime.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/35 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Buat Laporan Sekarang</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href="#cara-melapor"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 border border-slate-300 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-2xl font-semibold transition-colors bg-white/50 dark:bg-slate-800/40 backdrop-blur-sm"
            >
              Pelajari Cara Melapor
            </a>
          </div>

          {/* Stats Cards Dashboard */}
          <div className="pt-16 max-w-5xl mx-auto">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Total Laporan */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl shadow-slate-100 dark:shadow-none border border-slate-100 dark:border-slate-800 flex items-center space-x-4 hover:scale-[1.02] transition-transform">
                  <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats.total}</span>
                    <p className="text-sm text-slate-400 font-medium">Total Laporan Masuk</p>
                  </div>
                </div>

                {/* Diproses */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl shadow-slate-100 dark:shadow-none border border-slate-100 dark:border-slate-800 flex items-center space-x-4 hover:scale-[1.02] transition-transform">
                  <div className="p-4 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-2xl">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats.diproses}</span>
                    <p className="text-sm text-slate-400 font-medium">Laporan Diproses</p>
                  </div>
                </div>

                {/* Selesai */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl shadow-slate-100 dark:shadow-none border border-slate-100 dark:border-slate-800 flex items-center space-x-4 hover:scale-[1.02] transition-transform">
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats.selesai}</span>
                    <p className="text-sm text-slate-400 font-medium">Laporan Selesai</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. TENTANG SECTION (id="tentang") */}
      <section id="tentang" className="bg-white dark:bg-slate-800/40 py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column: Text */}
            <div className="space-y-6">
              <div className="inline-block px-3 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-semibold uppercase tracking-wider">
                Tentang CareSchool
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Membangun Kenyamanan Belajar dengan Transparansi Pelaporan
              </h2>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                Kami percaya bahwa fasilitas yang baik sangat mempengaruhi kualitas proses pembelajaran. CareSchool hadir sebagai jembatan komunikasi yang cepat dan transparan antara siswa dan pihak sarana prasarana sekolah.
              </p>
              
              {/* Point Lists */}
              <div className="space-y-4 pt-4">
                <div className="flex items-start space-x-3">
                  <div className="p-1 bg-indigo-500 text-white rounded-md mt-1 shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white">Verifikasi Terjamin</h4>
                    <p className="text-sm text-slate-400">Setiap laporan dikaitkan langsung dengan akun siswa terdaftar sehingga meminimalisir laporan fiktif.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="p-1 bg-indigo-500 text-white rounded-md mt-1 shrink-0">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white">Tanggapan Cepat Admin</h4>
                    <p className="text-sm text-slate-400">Admin sekolah menerima notifikasi instan dan dapat memperbarui status penanganan secara berkala.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Decorative Graphic Card */}
            <div className="relative flex justify-center">
              <div className="w-full max-w-md h-[320px] rounded-3xl bg-gradient-to-tr from-indigo-500 to-purple-600 p-8 text-white relative shadow-2xl overflow-hidden flex flex-col justify-between">
                {/* Background effect */}
                <div className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-white/10 blur-xl"></div>
                
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                    <FileText className="h-8 w-8" />
                  </div>
                  <span className="text-sm font-semibold tracking-wider uppercase bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                    STATISTIK LIVE
                  </span>
                </div>
                
                <div className="space-y-2">
                  <p className="text-white/80 text-sm">Target Penyelesaian Kerusakan</p>
                  <p className="text-4xl font-extrabold">24 Jam</p>
                  <p className="text-white/60 text-xs">Untuk kategori kritis (Listrik/Air/Toilet)</p>
                </div>
                
                <div className="flex items-center space-x-2 text-sm bg-white/15 px-4 py-2.5 rounded-xl backdrop-blur-sm justify-center">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  <span>Lebih dari 90% laporan sukses diperbaiki</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CARA MELAPOR SECTION (id="cara-melapor") */}
      <section id="cara-melapor" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <div className="inline-block px-3 py-1 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-lg text-xs font-semibold uppercase tracking-wider">
            Alur Pelaporan
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            Cara Melaporkan Kerusakan
          </h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            Ikuti 3 langkah mudah berikut untuk melaporkan kerusakan sarana prasarana sekolah.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none space-y-6 hover:-translate-y-1 transition-all relative">
            <span className="absolute -top-6 left-8 w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-600/30">
              1
            </span>
            <div className="pt-4 text-left space-y-3">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Masuk / Login</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Gunakan akun email sekolah dan password yang telah didaftarkan untuk masuk ke dasbor siswa.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none space-y-6 hover:-translate-y-1 transition-all relative">
            <span className="absolute -top-6 left-8 w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-600/30">
              2
            </span>
            <div className="pt-4 text-left space-y-3">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Isi Formulir & Foto</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Tulis deskripsi kerusakan secara detail, pilih lokasi, tentukan kategori, dan unggah foto bukti kerusakan.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none space-y-6 hover:-translate-y-1 transition-all relative">
            <span className="absolute -top-6 left-8 w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-600/30">
              3
            </span>
            <div className="pt-4 text-left space-y-3">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Pantau Secara Realtime</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Lihat progres pengerjaan di menu riwayat laporan Anda. Status laporan dan tanggapan admin akan diperbarui secara langsung.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
