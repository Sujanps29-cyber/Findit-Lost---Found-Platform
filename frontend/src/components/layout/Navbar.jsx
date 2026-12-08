import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { NotificationDropdown } from '../notifications/NotificationDropdown';

export const Navbar = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-blue-400' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/75 bg-[#070B14]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/explore" className={navLinkClass}>
            Explore Items
          </NavLink>
          <a href="/#how-it-works" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            How It Works
          </a>
          <a href="/#trust-safety" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Trust & Safety
          </a>
          {isAuthenticated && (
            <NavLink to="/report-lost" className={navLinkClass}>
              Report Lost
            </NavLink>
          )}
          {isAuthenticated && (
            <NavLink to="/report-found" className={navLinkClass}>
              Report Found
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <NotificationDropdown />
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="btn-secondary !py-2 !px-3.5 text-xs"
              >
                {isAdmin ? (
                  <ShieldCheck className="h-4 w-4 text-blue-400" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 text-blue-400" />
                )}
                <span>{isAdmin ? 'Admin Console' : 'Dashboard'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{user?.name?.split(' ')[0]}</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary !py-2 !px-4 text-xs">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary !py-2 !px-4 text-xs">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="md:hidden rounded-xl border border-slate-800 p-2 text-slate-300 hover:text-white"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800/80 bg-[#0A101D] px-4 py-4 space-y-3">
          <Link
            to="/explore"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800/60"
          >
            Explore Items
          </Link>
          <a
            href="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800/60"
          >
            How It Works
          </a>
          <a
            href="/#trust-safety"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800/60"
          >
            Trust & Safety
          </a>
          {isAuthenticated ? (
            <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                {isAdmin ? 'Admin Console' : 'Dashboard'}
              </Link>
              <button type="button" onClick={handleLogout} className="btn-secondary w-full">
                Log Out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-800 flex gap-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1">
                Sign In
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
