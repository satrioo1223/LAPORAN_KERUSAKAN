import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getLaporan } from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  FileText, Clock, CheckCircle2, AlertCircle, PlusCircle, 
  ArrowRight, Landmark, HelpCircle, MapPin
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function SiswaDashboard() {
  const { profile } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStudentReports() {
      try {
        if (profile?.id) {
          const data = await getLaporan({ created_by: profile.id });
          setReports(data);
        }
      } catch (err) {
        console.error('Error loading reports:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStudentReports();
  }, [profile]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const total = reports.length;
  const menunggu = reports.filter(r => r.status === 'Menunggu').length;
  const diproses = reports.filter(r => r.status === 'Diproses').length;
  const selesai = reports.filter(r => r.status === 'Selesai').length;

  const latestReport = reports[0]; // ordered by created_at desc

  // Data for charts
  const statusData = [
    { name: 'Menunggu', value: menunggu, color: '#f59e0b' },
    { name: 'Diproses', value: diproses, color: '#3b82f6' },
    { name: 'Selesai', value: selesai, color: '#10b981' }
  ].filter(item => item.value > 0);

  // Group by category
  const catCounts = reports.reduce((acc, curr) => {
    acc[curr.kategori] = (acc[curr.kategori] || 0) + 1;
    return acc;
  }, {});

  const categoryData = Object.keys(catCounts).map(cat => ({
    kategori: cat,
    jumlah: catCounts[cat]
  }));

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            Dasbor Siswa
          </h2>
          <p className="text-slate-400 text-sm">
            Pantau status laporan dan buat aduan kerusakan baru.
          </p>
        </div>
        <Link
          to="/siswa/buat-laporan"
          className="inline-flex items-center justify-center space-x-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/25 transition-all hover:-translate-y-0.5 cursor-pointer text-sm"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          <span>Buat Laporan Baru</span>
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{total}</span>
              <p className="text-sm font-medium text-slate-400 mt-1">Total Laporan Anda</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-900 text-slate-500 rounded-xl">
              <FileText className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Menunggu */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{menunggu}</span>
              <p className="text-sm font-medium text-slate-400 mt-1">Menunggu</p>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-xl">
              <AlertCircle className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Diproses */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{diproses}</span>
              <p className="text-sm font-medium text-slate-400 mt-1">Diproses</p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-500 rounded-xl">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Selesai */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{selesai}</span>
              <p className="text-sm font-medium text-slate-400 mt-1">Selesai</p>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Latest Activity and Status */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
              Laporan Terakhir Anda
            </h3>
            {latestReport ? (
              <div className="space-y-4">
                {latestReport.foto_url && (
                  <img
                    src={latestReport.foto_url}
                    alt={latestReport.judul}
                    className="w-full h-40 object-cover rounded-2xl"
                  />
                )}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-2.5 py-1 bg-slate-100 dark:bg-slate-700 rounded-full font-semibold">
                      {latestReport.kategori}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                        latestReport.status === 'Menunggu'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400'
                          : latestReport.status === 'Diproses'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                      }`}
                    >
                      {latestReport.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">
                    {latestReport.judul}
                  </h4>
                  <div className="flex items-center space-x-1.5 text-slate-400 text-xs">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{latestReport.lokasi}</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Dilaporkan pada {format(new Date(latestReport.created_at), 'dd MMMM yyyy HH:mm', { locale: id })}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 space-y-3">
                <HelpCircle className="h-12 w-12 mx-auto text-slate-300" />
                <p className="text-sm">Belum ada laporan yang Anda buat.</p>
              </div>
            )}
          </div>
          
          {latestReport && (
            <Link
              to="/siswa/riwayat"
              className="mt-6 inline-flex items-center justify-center space-x-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm hover:underline cursor-pointer"
            >
              <span>Lihat Semua Riwayat</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Recharts - Category Chart */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
            Kerusakan Berdasarkan Kategori
          </h3>
          {reports.length > 0 ? (
            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <XAxis dataKey="kategori" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(30, 41, 59, 0.95)',
                      borderRadius: '12px',
                      color: '#fff',
                      border: 'none'
                    }}
                  />
                  <Bar dataKey="jumlah" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 sm:h-72 flex items-center justify-center text-slate-400">
              <p className="text-sm">Belum ada data visualisasi.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
