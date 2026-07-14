import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Wrench, Menu, X, Sun, Moon, LayoutDashboard, User } from 'lucide-react';

export default function PublicLayout() {
  const { user, profile } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    
    // If not on landing page, navigate there first
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: sectionId } });
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-300 text-slate-800 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-50 glass dark:glass-dark border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="p-2 bg-indigo-600 rounded-xl text-white group-hover:scale-105 transition-transform">
                <Wrench className="h-6 w-6" />
              </div>
              <span className="font-bold text-xl sm:text-2xl bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
                CareSchool
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => handleNavClick('beranda')} 
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer"
              >
                Beranda
              </button>
              <button 
                onClick={() => handleNavClick('tentang')} 
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer"
              >
                Tentang
              </button>
              <button 
                onClick={() => handleNavClick('cara-melapor')} 
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer"
              >
                Cara Melapor
              </button>
            </nav>

            {/* Actions */}
            <div className="hidden md:flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                aria-label="Toggle Theme"
              >
                {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-600" />}
              </button>

              {user ? (
                <Link
                  to={profile?.role === 'admin' ? '/admin' : '/siswa'}
                  className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all hover:-translate-y-0.5"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl font-medium transition-colors"
                >
                  Masuk
                </Link>
              )}
            </div>

            {/* Mobile Actions and Hamburger */}
            <div className="flex items-center space-x-2 md:hidden">
              <button
                onClick={toggleTheme}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-600" />}
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 top-16 bg-slate-900/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div 
            className="w-full bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 pt-4 pb-6 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => handleNavClick('beranda')}
              className="block w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl font-medium transition-colors"
            >
              Beranda
            </button>
            <button
              onClick={() => handleNavClick('tentang')}
              className="block w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl font-medium transition-colors"
            >
              Tentang
            </button>
            <button
              onClick={() => handleNavClick('cara-melapor')}
              className="block w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl font-medium transition-colors"
            >
              Cara Melapor
            </button>
            <div className="border-t border-slate-100 dark:border-slate-700 pt-3">
              {user ? (
                <Link
                  to={profile?.role === 'admin' ? '/admin' : '/siswa'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center space-x-2 w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium"
                >
                  <LayoutDashboard className="h-5 w-5" />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center w-full px-4 py-3 border border-slate-300 dark:border-slate-700 text-center rounded-xl font-medium"
                >
                  Masuk
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-white">
                <div className="p-2 bg-indigo-600 rounded-lg">
                  <Wrench className="h-5 w-5" />
                </div>
                <span className="font-bold text-lg">CareSchool</span>
              </div>
              <p className="text-sm max-w-xs leading-relaxed">
                Platform digital pelaporan kerusakan fasilitas sekolah untuk menciptakan lingkungan belajar yang aman dan nyaman.
              </p>
            </div>
            
            <div>
              <h3 className="text-white font-semibold mb-4">Navigasi</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button onClick={() => handleNavClick('beranda')} className="hover:text-white transition-colors cursor-pointer">Beranda</button>
                </li>
                <li>
                  <button onClick={() => handleNavClick('tentang')} className="hover:text-white transition-colors cursor-pointer">Tentang Sekolah</button>
                </li>
                <li>
                  <button onClick={() => handleNavClick('cara-melapor')} className="hover:text-white transition-colors cursor-pointer">Cara Kerja</button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Kontak Kami</h3>
              <p className="text-sm leading-relaxed">
                Jl. Pendidikan No. 45, Jakarta<br />
                Email: info@careschool.sch.id<br />
                Telp: (021) 1234-5678
              </p>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs space-y-4 sm:space-y-0">
            <p>&copy; {new Date().getFullYear()} CareSchool. All rights reserved.</p>
            <p>Dibuat dengan ❤️ untuk Sekolah yang Lebih Baik</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
