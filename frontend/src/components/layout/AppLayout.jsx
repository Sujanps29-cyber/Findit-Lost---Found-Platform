import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Search,
  AlertCircle,
  PackageCheck,
  FolderKanban,
  ShieldCheck,
  Bell,
  FileCheck2,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import { AmbientBackground } from '../common/AmbientBackground';

export const AppLayout = ({ title, subtitle, children }) => {
  const { user, isAdmin, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/explore', label: 'Explore Items', icon: Search },
    { to: '/report-lost', label: 'Report Lost Item', icon: AlertCircle },
    { to: '/report-found', label: 'Report Found Item', icon: PackageCheck },
    { to: '/my-reports', label: 'My Reports', icon: FolderKanban },
    { to: '/my-claims', label: 'Claims & Handover', icon: FileCheck2 },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin Console', icon: ShieldCheck });
  }

  const linkClass = ({ isActive }) =>
    `flex items-center justify-between rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
      isActive
        ? 'bg-white/[0.08] text-[#F5F5F7] border border-white/[0.14] shadow-[inset_2px_0_#f5f5f7] font-semibold'
        : 'text-[#9A9AA8] hover:bg-white/[0.05] hover:text-[#F5F5F7] border border-transparent'
    }`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="px-2 py-2 mb-5">
          <BrandLogo to="/" />
        </div>

        {/* CrEdEnCe Status Badge Card */}
        <div className="mb-5 rounded-[10px] border border-white/[0.09] bg-white/[0.03] p-3">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.09em] text-[#9A9AA8]">
            <span className="h-[7px] w-[7px] rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            <strong className="text-[#F5F5F7] uppercase">
              {isAdmin ? 'ADMIN SESSION' : 'ACTIVE MEMBER'}
            </strong>
          </div>
          <p className="mt-1.5 truncate text-xs font-semibold text-[#F5F5F7]">{user?.name}</p>
          <p className="truncate text-[11px] text-[#777786]">{user?.email}</p>
        </div>

        <p className="mx-2 mb-2 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777786]">
          Workspace
        </p>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={linkClass}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 text-[#D4D4DF]" />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-sky-500/20 border border-sky-400/35 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/[0.09] pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#141419]/85 px-3 py-2.5 text-xs font-medium text-[#9A9AA8] transition-all hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex text-[#F5F5F7]">
      <AmbientBackground variant="dashboard" />

      {/* Desktop Sidebar — Pure Black Hardware Console */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-white/[0.09] bg-black/85 backdrop-blur-2xl">
        <div className="sticky top-0 h-screen w-64">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-72 bg-black border-r border-white/[0.09] h-full">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-[#9A9AA8] hover:bg-white/[0.06]"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.09] bg-black/80 px-4 sm:px-6 lg:px-8 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-white/12 bg-[#141419]/85 p-2 text-[#9A9AA8] hover:text-[#F5F5F7]"
              aria-label="Open Navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-semibold tracking-tight text-[#F5F5F7]">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block truncate text-xs text-[#9A9AA8]">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationDropdown />
          </div>
        </header>

        <motion.main
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
};
