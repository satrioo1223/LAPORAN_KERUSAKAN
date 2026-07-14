import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase/client';
import { getLaporan } from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid
} from 'recharts';
import { 
  FileText, Clock, CheckCircle2, AlertCircle, 
  MapPin, Eye, Calendar, RefreshCw
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getLaporan();
      setReports(data);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
      toast.error('Gagal memuat data dasbor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Realtime Sync Subscription for Admin Dashboard
  useEffect(() => {
    const channel = supabase
      .channel('admin-dashboard-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'laporan'
        },
        async (payload) => {
          console.log('Admin Realtime Event:', payload);
          if (payload.eventType === 'INSERT') {
            const { data, error } = await supabase
              .from('laporan')
              .select('*, profiles!laporan_created_by_fkey (nama, email, role)')
              .eq('id', payload.new.id)
              .single();
            if (!error && data) {
              setReports(prev => [data, ...prev]);
              toast.success(`Laporan baru masuk: "${data.judul}"`);
            }
          } else if (payload.eventType === 'UPDATE') {
            setReports(prev =>
              prev.map(r => (r.id === payload.new.id ? { ...r, ...payload.new } : r))
            );
            toast.success(`Status laporan "${payload.new.judul}" diubah menjadi ${payload.new.status}`);
          } else if (payload.eventType === 'DELETE') {
            setReports(prev => prev.filter(r => r.id !== payload.old.id));
            toast.error('Sebuah laporan telah dihapus.');
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
          <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  // Calculate Statistics
  const total = reports.length;
  const menunggu = reports.filter(r => r.status === 'Menunggu').length;
  const diproses = reports.filter(r => r.status === 'Diproses').length;
  const selesai = reports.filter(r => r.status === 'Selesai').length;

  const recentReports = reports.slice(0, 5);

  // Chart 1: Status Pie Chart
  const statusData = [
    { name: 'Menunggu', value: menunggu, color: '#f59e0b' },
    { name: 'Diproses', value: diproses, color: '#3b82f6' },
    { name: 'Selesai', value: selesai, color: '#10b981' }
  ].filter(item => item.value > 0);

  // Chart 2: Category Bar Chart
  const catCounts = reports.reduce((acc, curr) => {
    acc[curr.kategori] = (acc[curr.kategori] || 0) + 1;
    return acc;
  }, {});

  const categoryData = Object.keys(catCounts).map(cat => ({
    kategori: cat,
    jumlah: catCounts[cat]
  }));

  // Chart 3: Monthly trend (Reports per Month)
  const monthlyCounts = reports.reduce((acc, curr) => {
    try {
      const date = parseISO(curr.created_at);
      const monthYear = format(date, 'MMM yyyy', { locale: id });
      acc[monthYear] = (acc[monthYear] || 0) + 1;
    } catch (e) {
      console.error(e);
    }
    return acc;
  }, {});

  const monthlyData = Object.keys(monthlyCounts).map(month => ({
    bulan: month,
    jumlah: monthlyCounts[month]
  })).reverse(); // show oldest to newest

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            Dasbor Admin
          </h2>
          <p className="text-slate-400 text-sm">
            Pantau dan kelola seluruh pelaporan kerusakan fasilitas sekolah.
          </p>
        </div>
        <button
          onClick={loadData}
          className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-all cursor-pointer"
          title="Segarkan data"
        >
          <RefreshCw className="h-4.5 w-4.5 text-slate-500" />
        </button>
      </div>

      {/* Stats Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{total}</span>
              <p className="text-sm font-medium text-slate-400 mt-1">Total Laporan Masuk</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-900 text-slate-500 rounded-xl">
              <FileText className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{menunggu}</span>
              <p className="text-sm font-medium text-slate-400 mt-1">Menunggu</p>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-xl">
              <AlertCircle className="h-5 w-5 animate-pulse" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{diproses}</span>
              <p className="text-sm font-medium text-slate-400 mt-1">Sedang Diproses</p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-500 rounded-xl">
              <Clock className="h-5 w-5 animate-spin-slow" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{selesai}</span>
              <p className="text-sm font-medium text-slate-400 mt-1">Selesai Diperbaiki</p>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Monthly Trend Line Chart */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
            Tren Laporan Kerusakan Per Bulan
          </h3>
          {reports.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                  <XAxis dataKey="bulan" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(30, 41, 59, 0.95)',
                      borderRadius: '12px',
                      color: '#fff',
                      border: 'none'
                    }}
                  />
                  <Line type="monotone" dataKey="jumlah" stroke="#6366f1" strokeWidth={3} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center text-slate-400">
              <p className="text-sm">Belum ada data laporan.</p>
            </div>
          )}
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
              Distribusi Status
            </h3>
            <p className="text-xs text-slate-400">Persentase status kerusakan</p>
          </div>
          {statusData.length > 0 ? (
            <div className="h-56 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-slate-400">
              <p className="text-sm">Belum ada data.</p>
            </div>
          )}
        </div>

        {/* Category breakdown horizontal bar chart */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
            Kategori Kerusakan Terbanyak
          </h3>
          {categoryData.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical">
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis dataKey="kategori" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} width={90} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(30, 41, 59, 0.95)',
                      borderRadius: '12px',
                      color: '#fff',
                      border: 'none'
                    }}
                  />
                  <Bar dataKey="jumlah" fill="#818cf8" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center text-slate-400">
              <p className="text-sm">Belum ada data.</p>
            </div>
          )}
        </div>

        {/* Recent Reports List panel */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
              Laporan Terbaru
            </h3>
            {recentReports.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {recentReports.map(r => (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="overflow-hidden">
                      <h4 className="font-bold text-sm text-slate-800 dark:text-white truncate">
                        {r.judul}
                      </h4>
                      <div className="flex items-center space-x-1.5 text-xs text-slate-400 mt-0.5">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="truncate">{r.lokasi}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 shrink-0">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          r.status === 'Menunggu'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30'
                            : r.status === 'Diproses'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30'
                        }`}
                      >
                        {r.status}
                      </span>
                      <Link
                        to={`/admin/detail-laporan/${r.id}`}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-indigo-500 cursor-pointer"
                        title="Detail"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400">
                <p className="text-sm">Tidak ada laporan terbaru.</p>
              </div>
            )}
          </div>

          {total > 0 && (
            <Link
              to="/admin/semua-laporan"
              className="mt-4 block text-center py-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold text-xs rounded-xl cursor-pointer"
            >
              Lihat Semua Laporan
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
