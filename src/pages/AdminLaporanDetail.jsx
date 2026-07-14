import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase/client';
import { 
  getLaporanById, getKomentar, createKomentar, 
  updateLaporanStatus, deleteLaporan 
} from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { 
  ChevronLeft, Trash2, Calendar, MapPin, User, Tag, 
  Clock, CheckCircle2, AlertCircle, MessageSquare, Send 
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function AdminLaporanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();

  const [report, setReport] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Fetch report and comments data
  const loadData = async () => {
    try {
      setLoading(true);
      const reportData = await getLaporanById(id);
      setReport(reportData);

      const commentsData = await getKomentar(id);
      setComments(commentsData);
    } catch (err) {
      console.error('Failed to load report detail:', err);
      toast.error('Gagal mengambil detail laporan.');
      navigate('/admin/semua-laporan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // Realtime Subscriptions
  useEffect(() => {
    if (!id) return;

    // 1. Listen to this report's updates
    const reportChannel = supabase
      .channel(`report-detail-${id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'laporan',
          filter: `id=eq.${id}`
        },
        (payload) => {
          console.log('Realtime Laporan Detail Update:', payload);
          if (payload.eventType === 'UPDATE') {
            setReport(prev => ({ ...prev, ...payload.new }));
            toast.success(`Laporan diperbarui menjadi: ${payload.new.status}`);
          } else if (payload.eventType === 'DELETE') {
            toast.error('Laporan ini telah dihapus.');
            navigate('/admin/semua-laporan');
          }
        }
      )
      .subscribe();

    // 2. Listen to comments on this report
    const commentsChannel = supabase
      .channel(`report-comments-${id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'komentar',
          filter: `laporan_id=eq.${id}`
        },
        async (payload) => {
          console.log('Realtime Comment Insert:', payload);
          
          // Verify if it already exists to prevent duplicate renders
          setComments(prev => {
            if (prev.some(c => c.id === payload.new.id)) return prev;
            
            // We need the commenter's profile details. We fetch them real quick.
            supabase
              .from('profiles')
              .select('*')
              .eq('id', payload.new.user_id)
              .single()
              .then(({ data: profileData }) => {
                if (profileData) {
                  const fullComment = { ...payload.new, profiles: profileData };
                  setComments(current => {
                    if (current.some(c => c.id === fullComment.id)) return current;
                    return [...current, fullComment];
                  });
                }
              });
            return prev;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(reportChannel);
      supabase.removeChannel(commentsChannel);
    };
  }, [id, navigate]);

  // Handler: Update report status
  const handleStatusChange = async (newStatus) => {
    if (newStatus === report.status) return;
    setUpdatingStatus(true);
    try {
      await updateLaporanStatus(id, newStatus);
      setReport(prev => ({ ...prev, status: newStatus }));
      toast.success('Status berhasil diubah!');
    } catch (err) {
      toast.error('Gagal memperbarui status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Handler: Add comment
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    
    setSubmittingComment(true);
    try {
      await createKomentar(id, profile.id, commentText.trim());
      setCommentText('');
      toast.success('Komentar berhasil dikirim!');
      
      // Manually reload comments to ensure reactivity in case trigger was slightly delayed
      const freshComments = await getKomentar(id);
      setComments(freshComments);
    } catch (err) {
      toast.error('Gagal mengirimkan komentar.');
    } finally {
      setSubmittingComment(false);
    }
  };

  // Handler: Delete report
  const handleDeleteReport = async () => {
    const confirmDelete = window.confirm('Apakah Anda yakin ingin menghapus laporan ini secara permanen?');
    if (!confirmDelete) return;

    try {
      await deleteLaporan(id);
      toast.success('Laporan berhasil dihapus.');
      navigate('/admin/semua-laporan');
    } catch (err) {
      toast.error('Gagal menghapus laporan.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/4"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
          <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          to="/admin/semua-laporan"
          className="inline-flex items-center space-x-1.5 text-sm font-semibold text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ChevronLeft className="h-4.5 w-4.5" />
          <span>Kembali ke Daftar Laporan</span>
        </Link>
      </div>

      {/* Main Grid Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Image and Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md overflow-hidden">
            {/* Foto Laporan */}
            {report.foto_url ? (
              <div className="relative w-full max-h-[450px] overflow-hidden bg-slate-900">
                <img
                  src={report.foto_url}
                  alt={report.judul}
                  className="w-full h-full object-contain mx-auto"
                />
              </div>
            ) : (
              <div className="w-full h-64 bg-slate-100 dark:bg-slate-900 flex flex-col items-center justify-center text-slate-300 gap-2">
                <AlertCircle className="h-16 w-16" />
                <span className="text-sm">Tidak ada foto bukti terlampir</span>
              </div>
            )}

            {/* Info Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center space-x-1 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-semibold">
                  <Tag className="h-3.5 w-3.5" />
                  <span>{report.kategori}</span>
                </span>
                
                <span className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-50 dark:bg-slate-900/50 text-slate-500 rounded-lg text-xs font-semibold">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{report.lokasi}</span>
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {report.judul}
              </h1>

              <div className="border-t border-b border-slate-100 dark:border-slate-700 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-400">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-indigo-500" />
                  <div>
                    <p className="font-semibold text-slate-600 dark:text-slate-350">{report.profiles?.nama}</p>
                    <p className="text-[10px]">Pelapor ({report.profiles?.email})</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-indigo-500" />
                  <div>
                    <p className="font-semibold text-slate-600 dark:text-slate-350">
                      {format(new Date(report.created_at), 'dd MMMM yyyy HH:mm', { locale: localeId })}
                    </p>
                    <p className="text-[10px]">Tanggal Laporan Masuk</p>
                  </div>
                </div>
              </div>

              {/* Deskripsi */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 dark:text-white text-base">Deskripsi Kerusakan:</h3>
                <p className="text-slate-400 dark:text-slate-500 text-sm leading-relaxed whitespace-pre-line">
                  {report.deskripsi}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Status Timeline & Comment Section */}
        <div className="space-y-6">
          {/* Status Controls Card */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">
                Kelola Status Laporan
              </h3>
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                  report.status === 'Menunggu'
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30'
                    : report.status === 'Diproses'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30'
                }`}
              >
                {report.status}
              </span>
            </div>

            {/* Status Change Buttons */}
            <div className="grid grid-cols-3 gap-2">
              <button
                disabled={updatingStatus}
                onClick={() => handleStatusChange('Menunggu')}
                className={`py-2 text-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  report.status === 'Menunggu'
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                    : 'bg-slate-50 dark:bg-slate-900/60 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-slate-500 hover:text-amber-600'
                }`}
              >
                Menunggu
              </button>
              
              <button
                disabled={updatingStatus}
                onClick={() => handleStatusChange('Diproses')}
                className={`py-2 text-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  report.status === 'Diproses'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'bg-slate-50 dark:bg-slate-900/60 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-slate-500 hover:text-blue-600'
                }`}
              >
                Diproses
              </button>

              <button
                disabled={updatingStatus}
                onClick={() => handleStatusChange('Selesai')}
                className={`py-2 text-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  report.status === 'Selesai'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-slate-50 dark:bg-slate-900/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-500 hover:text-emerald-600'
                }`}
              >
                Selesai
              </button>
            </div>

            {/* Delete Laporan Button */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/80">
              <button
                onClick={handleDeleteReport}
                className="w-full inline-flex items-center justify-center space-x-2 py-3 bg-red-50 hover:bg-red-100 dark:bg-red-950/25 dark:hover:bg-red-950/45 text-red-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Hapus Laporan Ini</span>
              </button>
            </div>
          </div>

          {/* Comment Thread Card */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md space-y-4 flex flex-col h-[400px]">
            <h3 className="font-bold text-slate-800 dark:text-white text-base">
              Diskusi & Komentar
            </h3>

            {/* Comment Messages list */}
            <div className="flex-grow overflow-y-auto scrollbar-thin space-y-3 pr-1 text-xs">
              {comments.length > 0 ? (
                comments.map((comment) => {
                  const isCommenterAdmin = comment.profiles.role === 'admin';
                  
                  return (
                    <div 
                      key={comment.id}
                      className={`p-3 rounded-2xl max-w-[90%] space-y-1 ${
                        isCommenterAdmin 
                          ? 'bg-indigo-50 dark:bg-indigo-950/30 ml-auto border border-indigo-100/50 dark:border-indigo-900/30' 
                          : 'bg-slate-50 dark:bg-slate-900/80 mr-auto'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[10px] text-slate-400 font-medium">
                        <span className={`font-semibold ${isCommenterAdmin ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-300'}`}>
                          {comment.profiles.nama} {isCommenterAdmin && '(Admin)'}
                        </span>
                        <span>{format(new Date(comment.created_at), 'dd/MM HH:mm', { locale: localeId })}</span>
                      </div>
                      <p className="text-slate-500 dark:text-slate-350 break-words leading-relaxed">
                        {comment.komentar}
                      </p>
                    </div>
                  );
                })
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2 py-8">
                  <MessageSquare className="h-8 w-8 text-slate-300" />
                  <p className="text-xs">Belum ada komentar untuk laporan ini.</p>
                </div>
              )}
            </div>

            {/* Submit Comment Input form */}
            <form onSubmit={handleCommentSubmit} className="pt-2 border-t border-slate-100 dark:border-slate-700/80 flex items-center gap-2">
              <input
                type="text"
                placeholder="Tulis balasan komentar..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-grow px-3 py-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-xs text-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={submittingComment || !commentText.trim()}
                className="p-2.5 bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-100 dark:disabled:bg-slate-900 disabled:text-slate-300 dark:disabled:text-slate-600 rounded-xl transition-all cursor-pointer shrink-0"
              >
                {submittingComment ? (
                  <span className="w-4 h-4 border-2 border-white rounded-full animate-spin border-t-transparent block"></span>
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
