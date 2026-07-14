import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import toast from 'react-hot-toast';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  User,
  FileText,
  Users,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Wrench,
  ChevronRight
} from 'lucide-react';

export default function DashboardLayout() {
  const { profile, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Keluar berhasil!');
      navigate('/login');
    } catch (err) {
      toast.error('Gagal keluar. Coba lagi.');
    }
  };

  // Define sidebar navigation based on role
  const siswaLinks = [
    { to: '/siswa', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/siswa/buat-laporan', label: 'Buat Laporan', icon: PlusCircle },
    { to: '/siswa/riwayat', label: 'Riwayat', icon: History },
    { to: '/siswa/profil', label: 'Profil', icon: User },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/semua-laporan', label: 'Semua Laporan', icon: FileText },
    { to: '/admin/kelola-user', label: 'Kelola User', icon: Users },
    { to: '/admin/profil', label: 'Profil', icon: User },
  ];

  const links = profile?.role === 'admin' ? adminLinks : siswaLinks;

  // Find active page title
  const getPageTitle = () => {
    const activeLink = links.find(link => 
      link.end ? location.pathname === link.to : location.pathname.startsWith(link.to)
    );
    return activeLink ? activeLink.label : 'Detail Laporan';
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900 transition-colors duration-300 text-slate-800 dark:text-slate-100">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700/80 transition-all duration-300 shrink-0">
        {/* Brand Logo */}
        <div className="h-20 flex items-center px-6 border-b border-slate-200/50 dark:border-slate-700/50">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="p-2 bg-indigo-600 rounded-xl text-white">
              <Wrench className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
              CareSchool
            </span>
          </Link>
        </div>

        {/* User Card */}
        <div className="px-4 py-6 border-b border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center space-x-3 p-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white font-semibold">
              {profile?.nama ? profile.nama[0].toUpperCase() : 'U'}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-medium text-sm truncate">{profile?.nama || 'Pengguna'}</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 capitalize">{profile?.role || 'Siswa'}</p>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-grow p-4 space-y-1.5 scrollbar-thin overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-all group ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-700/40 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center space-x-3">
                    <link.icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} />
                    <span>{link.label}</span>
                  </div>
                  <ChevronRight className={`h-4 w-4 transition-transform ${isActive ? 'text-white translate-x-0.5' : 'text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5'}`} />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-700/50">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl font-medium transition-colors cursor-pointer"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Sidebar for Mobile (Drawer) */}
      <div
        className={`lg:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      >
        <aside
          className={`w-64 h-full bg-white dark:bg-slate-800 flex flex-col transition-transform duration-300 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Logo & Close */}
          <div className="h-20 flex items-center justify-between px-6 border-b border-slate-200/50 dark:border-slate-700/50">
            <Link to="/" className="flex items-center space-x-2">
              <div className="p-1.5 bg-indigo-600 rounded-lg text-white">
                <Wrench className="h-5 w-5" />
              </div>
              <span className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
                CareSchool
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User Card */}
          <div className="px-4 py-5 border-b border-slate-200/50 dark:border-slate-700/50">
            <div className="flex items-center space-x-3 p-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white font-semibold text-sm">
                {profile?.nama ? profile.nama[0].toUpperCase() : 'U'}
              </div>
              <div>
                <h4 className="font-medium text-xs truncate max-w-[120px]">{profile?.nama || 'Pengguna'}</h4>
                <p className="text-[10px] text-slate-400 capitalize">{profile?.role || 'Siswa'}</p>
              </div>
            </div>
          </div>

          {/* Links */}
          <nav className="flex-grow p-4 space-y-1 overflow-y-auto">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/40 text-slate-500 dark:text-slate-400 hover:text-slate-900'
                  }`
                }
              >
                <link.icon className="h-5 w-5" />
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-slate-200/50 dark:border-slate-700/50">
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl font-medium transition-colors cursor-pointer"
            >
              <LogOut className="h-5 w-5 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Main Container */}
      <div className="flex-grow flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 shrink-0 bg-white dark:bg-slate-800/80 border-b border-slate-200/50 dark:border-slate-700/50 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 transition-colors backdrop-blur-md">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-500" />}
            </button>

            {/* Profile Avatar Trigger (Visible on desktop/tablet) */}
            <div className="flex items-center space-x-3 pl-3 border-l border-slate-200 dark:border-slate-700">
              <span className="hidden sm:inline text-sm font-medium text-slate-600 dark:text-slate-300">
                Halo, <span className="font-semibold">{profile?.nama ? profile.nama.split(' ')[0] : 'User'}</span>
              </span>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold select-none cursor-pointer">
                {profile?.nama ? profile.nama[0].toUpperCase() : 'U'}
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 overflow-y-auto scrollbar-thin">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
