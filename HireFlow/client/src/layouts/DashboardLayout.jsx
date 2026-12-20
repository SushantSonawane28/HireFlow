import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileSpreadsheet,
  CalendarClock,
  BarChart3,
  Bell,
  ShieldCheck,
  Settings,
  Search,
  HelpCircle,
  LogOut,
  Menu,
  X,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';
import { getInitials } from '../utils/formatters';
import Modal from '../components/Modal';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  const isStaff = user && ['admin', 'recruiter'].includes(user.role);

  useEffect(() => {
    let active = true;
    const fetchUnread = async () => {
      try {
        const res = await notificationService.list();
        if (active) setUnreadCount(res.data.unreadCount || 0);
      } catch (_err) {
        // Silent fail on badge polling
      }
    };
    fetchUnread();
    const timer = setInterval(fetchUnread, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const navItems = isStaff
    ? [
        { to: '/overview', label: 'Overview', icon: LayoutDashboard },
        { to: '/jobs', label: 'Jobs', icon: Briefcase },
        { to: '/candidates', label: 'Candidates', icon: Users },
        { to: '/applications', label: 'Applications', icon: FileSpreadsheet },
        { to: '/interviews', label: 'Interviews', icon: CalendarClock },
        { to: '/analytics', label: 'Analytics', icon: BarChart3 },
        { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
        ...(user.role === 'admin'
          ? [{ to: '/users', label: 'User Management', icon: ShieldCheck }]
          : []),
        { to: '/settings', label: 'Settings', icon: Settings },
      ]
    : [
        { to: '/portal', label: 'Candidate Portal', icon: Briefcase },
        { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
        { to: '/settings', label: 'Settings', icon: Settings },
      ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    if (isStaff) {
      navigate(`/jobs?search=${encodeURIComponent(q)}`);
    } else {
      navigate(`/portal?search=${encodeURIComponent(q)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-800 text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-700/60 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
            HF
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">HireFlow</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Recruitment ATS</p>
          </div>
        </div>
        <button
          type="button"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-700 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.badge > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-700/60 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
            <p className="truncate text-[11px] capitalize text-slate-400">{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form onSubmit={handleSearchSubmit} className="relative hidden w-full max-w-sm sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search jobs, skills, or departments..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </form>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              title="Help & Shortcuts"
            >
              <HelpCircle className="h-5 w-5" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-left hover:bg-slate-50"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                  {getInitials(user?.name)}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold leading-tight text-slate-900">{user?.name}</p>
                  <p className="text-[11px] capitalize leading-tight text-slate-500">{user?.role}</p>
                </div>
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                  <div className="card absolute right-0 z-20 mt-2 w-48 py-1 shadow-lg">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/settings');
                      }}
                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <UserCircle2 className="h-4 w-4" /> Account Settings
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="HireFlow Quick Guide" size="md">
        <div className="space-y-3 text-sm text-slate-600">
          <p><strong className="text-slate-900">Global Search:</strong> Use the top bar to jump straight to matching jobs and departments.</p>
          <p><strong className="text-slate-900">Role Permissions:</strong> Admins manage users and all pipelines; Recruiters handle jobs, candidates, applications, and interviews; Candidates browse jobs, apply, upload resumes, and track interviews.</p>
          <p><strong className="text-slate-900">Safe Archiving:</strong> Closing or archiving jobs preserves historical candidate application records.</p>
          <p><strong className="text-slate-900">CSV Export:</strong> Open the Analytics page to download live recruitment data straight from MongoDB.</p>
        </div>
      </Modal>
    </div>
  );
}
