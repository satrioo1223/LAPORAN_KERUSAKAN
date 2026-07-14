import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase/client';
import { getLaporan } from '../services/api';
import { 
  Search, Filter, MapPin, Calendar, User, Eye, 
  AlertCircle, RefreshCw, ChevronRight 
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function AdminSemuaLaporan() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');

  const categories = [
    'Toilet/WC', 'Kursi', 'Meja', 'Lampu', 'AC', 'Kipas',
    'Pintu', 'Jendela', 'Laboratorium', 'Perpustakaan', 'Lainnya'
  ];

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getLaporan();
      setReports(data);
    } catch (err) {
      console.error('Failed to load reports:', err);
      toast.error('Gagal mengambil daftar laporan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Realtime Sync for Admin Reports list
  useEffect(() => {
    const channel = supabase
      .channel('admin-reports-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'laporan'
        },
        async (payload) => {
          console.log('Realtime Laporan Event:', payload);
          if (payload.eventType === 'INSERT') {
            const { data, error } = await supabase
              .from('laporan')
              .select('*, profiles!laporan_created_by_fkey (nama, email, role)')
              .eq('id', payload.new.id)
              .single();
            if (!error && data) {
              setReports(prev => [data, ...prev]);
              toast.success(`Laporan baru masuk dari siswa: "${data.judul}"`);
            }
          } else if (payload.eventType === 'UPDATE') {
            setReports(prev =>
              prev.map(r => (r.id === payload.new.id ? { ...r, ...payload.new } : r))
            );
          } else if (payload.eventType === 'DELETE') {
            setReports(prev => prev.filter(r => r.id !== payload.old.id));
            toast.error('Sebuah laporan telah dihapus oleh admin.');
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filter logic
  const filteredReports = reports.filter(report => {
    const matchesSearch = 
      report.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.lokasi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.profiles?.nama.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Semua' || report.kategori === selectedCategory;
    const matchesStatus = selectedStatus === 'Semua' || report.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            Semua Laporan Kerusakan
          </h2>
          <p className="text-slate-400 text-sm">
            Daftar lengkap aduan kerusakan fasilitas sekolah dari seluruh siswa.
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

      {/* Filters Box */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              placeholder="Cari judul, lokasi, pelapor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm"
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="block w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
            >
              <option value="Semua">Semua Kategori</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="block w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diproses">Diproses</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Report Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
          ))}
        </div>
      ) : filteredReports.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <div 
              key={report.id}
              className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md overflow-hidden flex flex-col justify-between hover:shadow-lg dark:hover:shadow-none transition-shadow"
            >
              <div>
                {/* Image */}
                {report.foto_url ? (
                  <img 
                    src={report.foto_url} 
                    alt={report.judul}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="w-full h-44 bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-300">
                    <AlertCircle className="h-12 w-12" />
                  </div>
                )}

                {/* Card Details */}
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-md">
                      {report.kategori}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                        report.status === 'Menunggu'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400'
                          : report.status === 'Diproses'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                      }`}
                    >
                      {report.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-800 dark:text-white text-base line-clamp-1">
                    {report.judul}
                  </h3>

                  <div className="space-y-1.5 text-xs text-slate-400">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{report.lokasi}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <User className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">Pelapor: <span className="font-semibold text-slate-600 dark:text-slate-350">{report.profiles?.nama}</span></span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      <span>{format(new Date(report.created_at), 'dd MMMM yyyy', { locale: id })}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="px-5 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">ID Laporan: {report.id.substring(0, 8)}</span>
                <Link
                  to={`/admin/detail-laporan/${report.id}`}
                  className="inline-flex items-center space-x-1.5 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-bold text-xs cursor-pointer"
                >
                  <span>Tinjau Laporan</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md py-16 text-center text-slate-400 space-y-4">
          <AlertCircle className="h-16 w-16 mx-auto text-slate-200 dark:text-slate-700" />
          <div className="space-y-1">
            <h4 className="font-bold text-lg text-slate-800 dark:text-white">Tidak Ada Laporan</h4>
            <p className="text-sm">Tidak ditemukan laporan kerusakan dari siswa yang cocok dengan filter Anda.</p>
          </div>
        </div>
      )}
    </div>
  );
}
