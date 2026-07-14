import { useEffect, useState } from 'react';
import { supabase } from '../supabase/client';
import { getLaporan } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { 
  Search, Filter, MapPin, Calendar, User, MessageSquare, 
  Trash2, Edit, AlertCircle, RefreshCw 
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function SiswaRiwayat() {
  const { profile } = useAuth();
  
  const [reports, setReports] = useState([]);
  const [commentsMap, setCommentsMap] = useState({}); // key: laporan_id, value: latest comment object
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');

  const categories = [
    'Toilet/WC', 'Kursi', 'Meja', 'Lampu', 'AC', 'Kipas',
    'Pintu', 'Jendela', 'Laboratorium', 'Perpustakaan', 'Lainnya'
  ];

  // Load all reports and their comments
  const loadData = async () => {
    if (!profile?.id) return;
    try {
      setLoading(true);
      // Fetch reports
      const reportsData = await getLaporan({ created_by: profile.id });
      setReports(reportsData);

      // Fetch all comments for student's reports to extract the latest
      if (reportsData.length > 0) {
        const reportIds = reportsData.map(r => r.id);
        const { data: comments, error } = await supabase
          .from('komentar')
          .select(`
            *,
            profiles!komentar_user_id_fkey (nama, email, role)
          `)
          .in('laporan_id', reportIds)
          .order('created_at', { ascending: false });

        if (error) throw error;

        // Group comments by laporan_id and save the latest one (first due to order desc)
        const latestComments = {};
        comments.forEach(c => {
          if (!latestComments[c.laporan_id]) {
            latestComments[c.laporan_id] = c;
          }
        });
        setCommentsMap(latestComments);
      }
    } catch (err) {
      console.error('Failed to load reports/comments:', err);
      toast.error('Gagal mengambil riwayat laporan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [profile]);

  // Realtime Sync Subscription
  useEffect(() => {
    if (!profile?.id) return;

    // 1. Listen to changes in the laporan table
    const laporanChannel = supabase
      .channel('laporan-changes-siswa')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'laporan',
          filter: `created_by=eq.${profile.id}`
        },
        async (payload) => {
          console.log('Realtime Laporan event received:', payload);
          
          if (payload.eventType === 'INSERT') {
            // Fetch the complete report details including profile relation
            const { data, error } = await supabase
              .from('laporan')
              .select('*, profiles!laporan_created_by_fkey (nama, email, role)')
              .eq('id', payload.new.id)
              .single();
            if (!error && data) {
              setReports(prev => [data, ...prev]);
              toast.success(`Laporan baru "${data.judul}" ditambahkan.`);
            }
          } else if (payload.eventType === 'UPDATE') {
            setReports(prev =>
              prev.map(r => (r.id === payload.new.id ? { ...r, ...payload.new } : r))
            );
            toast.success(`Status laporan "${payload.new.judul}" telah diperbarui menjadi ${payload.new.status}.`);
          } else if (payload.eventType === 'DELETE') {
            setReports(prev => prev.filter(r => r.id !== payload.old.id));
            toast.error('Laporan telah dihapus.');
          }
        }
      )
      .subscribe();

    // 2. Listen to changes in the komentar table
    const komentarChannel = supabase
      .channel('komentar-changes-siswa')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'komentar'
        },
        async (payload) => {
          console.log('Realtime Komentar event received:', payload);
          // Check if this comment belongs to one of user's reports
          const belongsToUserReport = reports.some(r => r.id === payload.new.laporan_id) || true; 
          
          if (belongsToUserReport) {
            // Fetch complete comment with profile relations
            const { data, error } = await supabase
              .from('komentar')
              .select('*, profiles!komentar_user_id_fkey (nama, email, role)')
              .eq('id', payload.new.id)
              .single();

            if (!error && data) {
              setCommentsMap(prev => ({
                ...prev,
                [data.laporan_id]: data
              }));

              if (data.profiles.role === 'admin') {
                toast.success(`Admin ${data.profiles.nama} menambahkan komentar baru.`);
              }
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(laporanChannel);
      supabase.removeChannel(komentarChannel);
    };
  }, [profile, reports]);

  // Filter reports
  const filteredReports = reports.filter(report => {
    const matchesSearch = 
      report.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.lokasi.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Semua' || report.kategori === selectedCategory;
    const matchesStatus = selectedStatus === 'Semua' || report.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            Riwayat Laporan Anda
          </h2>
          <p className="text-slate-400 text-sm">
            Pantau status penanganan dan komentar dari admin.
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

      {/* Filters Card */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search bar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              placeholder="Cari judul atau lokasi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm"
            />
          </div>

          {/* Category Filter */}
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

          {/* Status Filter */}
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

      {/* Reports List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
          ))}
        </div>
      ) : filteredReports.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReports.map((report) => {
            const latestComment = commentsMap[report.id];
            
            // Find who is the admin in comments or display status updates
            const adminName = latestComment?.profiles.role === 'admin' 
              ? latestComment.profiles.nama 
              : null;

            return (
              <div 
                key={report.id}
                className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md overflow-hidden flex flex-col justify-between hover:shadow-lg dark:hover:shadow-none transition-shadow"
              >
                <div>
                  {/* Photo / Placeholders */}
                  {report.foto_url ? (
                    <img 
                      src={report.foto_url} 
                      alt={report.judul}
                      className="w-full h-48 object-cover border-b border-slate-100 dark:border-slate-700"
                    />
                  ) : (
                    <div className="w-full h-48 bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-400 border-b border-slate-100 dark:border-slate-700">
                      <AlertCircle className="h-10 w-10 text-slate-300" />
                    </div>
                  )}

                  {/* Body Content */}
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full">
                        {report.kategori}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-bold ${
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

                    <h3 className="font-bold text-slate-900 dark:text-white text-lg line-clamp-1">
                      {report.judul}
                    </h3>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{report.lokasi}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>{format(new Date(report.created_at), 'dd MMM yyyy', { locale: id })}</span>
                      </div>
                    </div>

                    <p className="text-slate-400 dark:text-slate-500 text-sm line-clamp-2">
                      {report.deskripsi}
                    </p>
                  </div>
                </div>

                {/* Card Footer: Comments & Admin status */}
                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700/60 text-xs space-y-2">
                  {adminName && (
                    <div className="flex items-center space-x-1.5 text-slate-400 dark:text-slate-500">
                      <User className="h-3.5 w-3.5 text-indigo-500" />
                      <span>Admin Penanggung Jawab: <span className="font-semibold text-slate-700 dark:text-slate-300">{adminName}</span></span>
                    </div>
                  )}

                  {latestComment ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="font-semibold text-slate-600 dark:text-slate-400 flex items-center space-x-1">
                          <MessageSquare className="h-3 w-3 text-indigo-400" />
                          <span>Komentar Terbaru ({latestComment.profiles.nama}):</span>
                        </span>
                        <span>{format(new Date(latestComment.created_at), 'dd/MM HH:mm', { locale: id })}</span>
                      </div>
                      <p className="text-slate-400 dark:text-slate-500 italic bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100 dark:border-slate-750">
                        "{latestComment.komentar}"
                      </p>
                    </div>
                  ) : (
                    <p className="text-slate-400 dark:text-slate-500 italic">Belum ada komentar.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md py-16 text-center text-slate-400 space-y-4">
          <AlertCircle className="h-16 w-16 mx-auto text-slate-200 dark:text-slate-700" />
          <div className="space-y-1">
            <h4 className="font-bold text-lg text-slate-800 dark:text-white">Tidak Ada Laporan</h4>
            <p className="text-sm">Tidak ditemukan laporan kerusakan yang cocok dengan filter Anda.</p>
          </div>
        </div>
      )}
    </div>
  );
}
