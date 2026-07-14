import { Link } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex p-4 bg-indigo-50 dark:bg-slate-800 rounded-3xl text-indigo-600 dark:text-indigo-400 animate-bounce">
          <AlertTriangle className="h-16 w-16" />
        </div>
        <div className="space-y-2">
          <h1 className="text-6xl font-extrabold text-slate-900 dark:text-white">404</h1>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
            Halaman Tidak Ditemukan
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan ke lokasi lain. Silakan periksa kembali URL Anda.
          </p>
        </div>
        <div>
          <Link
            to="/"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
