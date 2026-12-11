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
    `text-xs font-medium tracking-wide transition-colors ${
      isActive ? 'text-[#F5F5F7]' : 'text-[#9A9AA8] hover:text-[#F5F5F7]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.09] bg-[#070709]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/explore" className={navLinkClass}>
            Explore Items
          </NavLink>
          <a
            href="/#how-it-works"
            className="text-xs font-medium tracking-wide text-[#9A9AA8] hover:text-[#F5F5F7] transition-colors"
          >
            How It Works
          </a>
          <a
            href="/#trust-safety"
            className="text-xs font-medium tracking-wide text-[#9A9AA8] hover:text-[#F5F5F7] transition-colors"
          >
            Trust &amp; Safety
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
                  <ShieldCheck className="h-4 w-4 text-[#D4A853]" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 text-sky-400" />
                )}
                <span>{isAdmin ? 'Admin Console' : 'Dashboard'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#141419]/85 px-3 text-xs font-medium text-[#9A9AA8] transition-colors hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-200"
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
          className="md:hidden rounded-lg border border-white/12 bg-[#141419]/85 p-2 text-[#9A9AA8] hover:text-[#F5F5F7]"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.09] bg-[#0B0C11]/95 backdrop-blur-xl px-4 py-4 space-y-3">
          <Link
            to="/explore"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-[#F5F5F7] hover:bg-white/[0.06]"
          >
            Explore Items
          </Link>
          <a
            href="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-[#9A9AA8] hover:bg-white/[0.06]"
          >
            How It Works
          </a>
          <a
            href="/#trust-safety"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-[#9A9AA8] hover:bg-white/[0.06]"
          >
            Trust &amp; Safety
          </a>
          {isAuthenticated ? (
            <div className="pt-2 border-t border-white/[0.09] flex flex-col gap-2">
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                {isAdmin ? 'Admin Console' : 'Dashboard'}
              </Link>
              <button type="button" onClick={handleLogout} className="btn-danger w-full">
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-white/[0.09] flex gap-2">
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
