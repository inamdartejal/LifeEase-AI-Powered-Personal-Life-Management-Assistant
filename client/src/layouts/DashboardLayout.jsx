import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
  Sparkles,
  MessageSquareText,
  CheckSquare,
  BellRing,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Contrast,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import api from '../services/api';

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/documents', label: 'My Documents', icon: FolderOpen },
  { to: '/app/analysis', label: 'AI Analysis', icon: Sparkles },
  { to: '/app/assistant', label: 'AI Assistant', icon: MessageSquareText },
  { to: '/app/checklists', label: 'Action Checklists', icon: CheckSquare },
  { to: '/app/reminders', label: 'Reminders', icon: BellRing },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/profile', label: 'Profile & Settings', icon: Settings },
];

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { prefs, updatePrefs } = useAccessibility();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    const loadUnread = () => {
      api
        .get('/notifications?filter=unread')
        .then(({ data }) => {
          if (active) setUnreadCount(data.unreadCount || 0);
        })
        .catch(() => {});
    };
    loadUnread();
    const timer = window.setInterval(loadUnread, 45000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const cycleFont = () => {
    const order = ['normal', 'large', 'xlarge'];
    const next = order[(order.indexOf(prefs.fontSize) + 1) % order.length];
    updatePrefs({ fontSize: next });
  };

  const renderNav = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
        <Link to="/app/dashboard" aria-label="LifeEase Dashboard">
          <BrandLogo />
        </Link>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <span className="flex items-center gap-3 min-w-0">
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </span>
            {to === '/app/notifications' && unreadCount > 0 && (
              <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-600 text-white tabular-nums">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
          <p className="text-xs text-slate-500 truncate capitalize">
            {user?.preferredLanguage || 'english'} • {user?.explanationStyle || 'simple'} style
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      <a href="#workspace-main" className="skip-link">
        Skip to workspace content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        {renderNav()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl border-r border-slate-200">
            {renderNav()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm text-slate-600 hidden sm:block truncate">
              Personal Document Intelligence &amp; Accessibility
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleFont}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              title="Cycle text size"
              aria-label={`Adjust text size (current: ${prefs.fontSize})`}
            >
              {prefs.fontSize === 'normal' ? 'A' : prefs.fontSize === 'large' ? 'A+' : 'A++'}
            </button>
            <button
              type="button"
              onClick={() => updatePrefs({ highContrast: !prefs.highContrast })}
              className={`p-2 rounded-lg border text-slate-700 cursor-pointer ${
                prefs.highContrast
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'border-slate-200 hover:bg-slate-100'
              }`}
              title="Toggle high contrast mode"
              aria-label="Toggle high contrast mode"
              aria-pressed={prefs.highContrast}
            >
              <Contrast className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              to="/app/notifications"
              className="relative p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label={`Notifications (${unreadCount} unread)`}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main id="workspace-main" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
