import { useEffect, useState } from 'react';
import { getProfiles, updateProfile } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { 
  Search, User, Mail, UserCheck, Shield, Calendar, RefreshCw 
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function AdminKelolaUser() {
  const { profile: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getProfiles();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
      toast.error('Gagal mengambil daftar pengguna.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoleToggle = async (userId, currentRole, userNama) => {
    // Prevent admin from changing their own role to student
    if (userId === currentAdmin?.id) {
      toast.error('Anda tidak dapat mengubah role akun Anda sendiri.');
      return;
    }

    const nextRole = currentRole === 'admin' ? 'siswa' : 'admin';
    const confirmChange = window.confirm(
      `Apakah Anda yakin ingin mengubah role "${userNama}" dari ${currentRole.toUpperCase()} menjadi ${nextRole.toUpperCase()}?`
    );
    if (!confirmChange) return;

    setUpdatingUserId(userId);
    try {
      await updateProfile(userId, { nama: userNama, role: nextRole });
      
      // Update state
      setUsers(prev => 
        prev.map(u => u.id === userId ? { ...u, role: nextRole } : u)
      );
      toast.success(`Role ${userNama} berhasil diubah menjadi ${nextRole}.`);
    } catch (err) {
      console.error('Failed to update role:', err);
      toast.error('Gagal memperbarui role pengguna.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Filter users based on search
  const filteredUsers = users.filter(user => 
    user.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            Kelola Pengguna
          </h2>
          <p className="text-slate-400 text-sm">
            Daftar seluruh siswa dan admin yang terdaftar di sistem.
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

      {/* Search Filter */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
        <div className="relative max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4.5 w-4.5" />
          </span>
          <input
            type="text"
            placeholder="Cari berdasarkan nama, email, atau role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm"
          />
        </div>
      </div>

      {/* Users Table / List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
          ))}
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 text-slate-400 font-bold uppercase text-xs">
                  <th className="px-6 py-4">Nama Pengguna</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Tanggal Daftar</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-700">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-colors">
                    <td className="px-6 py-4 font-semibold flex items-center space-x-3 text-slate-800 dark:text-white">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                        {user.nama[0].toUpperCase()}
                      </div>
                      <span>{user.nama}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                        user.role === 'admin' 
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400' 
                          : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-450'
                      }`}>
                        {user.role === 'admin' ? <Shield className="h-3 w-3 mr-1" /> : <User className="h-3 w-3 mr-1" />}
                        <span className="capitalize">{user.role}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-xs">
                      {format(new Date(user.created_at), 'dd MMMM yyyy HH:mm', { locale: id })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        disabled={updatingUserId === user.id || user.id === currentAdmin?.id}
                        onClick={() => handleRoleToggle(user.id, user.role, user.nama)}
                        className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          user.id === currentAdmin?.id
                            ? 'bg-slate-100 dark:bg-slate-900 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                            : 'bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Ubah Role</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700">
            {filteredUsers.map((user) => (
              <div key={user.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                      {user.nama[0].toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-800 dark:text-white">{user.nama}</h4>
                      <p className="text-xs text-slate-400 flex items-center space-x-1">
                        <Mail className="h-3 w-3" />
                        <span>{user.email}</span>
                      </p>
                    </div>
                  </div>

                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-indigo-100 text-indigo-700'
                  }`}>
                    {user.role}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-xs text-slate-450 border-t border-slate-50 dark:border-slate-900 pt-2.5">
                  <span className="flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-300" />
                    <span>{format(new Date(user.created_at), 'dd/MM/yyyy')}</span>
                  </span>
                  
                  <button
                    disabled={updatingUserId === user.id || user.id === currentAdmin?.id}
                    onClick={() => handleRoleToggle(user.id, user.role, user.nama)}
                    className="inline-flex items-center space-x-1 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg font-bold"
                  >
                    <span>Ubah Role</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md py-16 text-center text-slate-450 space-y-4">
          <User className="h-16 w-16 mx-auto text-slate-200 dark:text-slate-700" />
          <div className="space-y-1">
            <h4 className="font-bold text-lg text-slate-800 dark:text-white">Pengguna Tidak Ditemukan</h4>
            <p className="text-sm">Tidak ada profil pengguna yang cocok dengan kriteria pencarian Anda.</p>
          </div>
        </div>
      )}
    </div>
  );
}
