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

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/app/documents', label: 'My Documents', icon: FolderOpen },
      { to: '/app/analysis', label: 'AI Analysis', icon: Sparkles },
    ],
  },
  {
    label: 'Action',
    items: [
      { to: '/app/assistant', label: 'AI Assistant', icon: MessageSquareText },
      { to: '/app/checklists', label: 'Action Checklists', icon: CheckSquare },
      { to: '/app/reminders', label: 'Reminders', icon: BellRing },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/app/notifications', label: 'Notifications', icon: Bell },
      { to: '/app/profile', label: 'Profile & Settings', icon: Settings },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const getPageTitle = (pathname) => {
  if (pathname.startsWith('/app/documents/')) return 'Document Detail';
  const match = ALL_NAV_ITEMS.find((item) => pathname.startsWith(item.to));
  return match?.label || 'Workspace';
};

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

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

  const currentTitle = getPageTitle(location.pathname);

  const renderNav = () => (
    <div className="relative flex flex-col h-full bg-teal-900 text-white overflow-hidden">
      {/* Subtle architectural line grid matching the Auth editorial panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      {/* Warm ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-16 h-56 w-56 rounded-full bg-amber-200/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-12 h-56 w-56 rounded-full bg-teal-500/15 blur-3xl"
      />

      {/* Brand Header */}
      <div className="relative h-16 px-5 flex items-center justify-between border-b border-teal-700/50 shrink-0">
        <Link to="/app/dashboard" aria-label="LifeEase Dashboard">
          <BrandLogo tone="light" />
        </Link>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-lg text-teal-100 hover:bg-teal-800/70"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Groups — Folder Cutout Active Tab */}
      <nav
        className="relative flex-1 px-3 py-4 space-y-4 overflow-y-auto overflow-x-hidden"
        aria-label="Workspace navigation"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-0.5">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-200/75">
              {group.label}
            </p>
            {group.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium transition-all ${
                    isActive
                      ? 'bg-slate-50 text-teal-950 font-semibold shadow-sm lg:rounded-r-none lg:-mr-3 lg:pr-6'
                      : 'text-teal-50/85 hover:bg-teal-800/65 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          isActive
                            ? 'text-teal-700'
                            : 'text-teal-200/70 group-hover:text-amber-200'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                    </span>

                    {to === '/app/notifications' && unreadCount > 0 ? (
                      <span
                        className={`px-1.5 py-0.5 text-[10.5px] font-bold rounded-full tabular-nums ${
                          isActive
                            ? 'bg-rose-600 text-white'
                            : 'bg-amber-200 text-teal-950'
                        }`}
                      >
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    ) : isActive ? (
                      <span
                        aria-hidden="true"
                        className="hidden lg:block h-1.5 w-1.5 rounded-full bg-amber-700 shrink-0"
                      />
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom User Dossier Card */}
      <div className="relative p-3 border-t border-teal-700/50 space-y-2 shrink-0">
        <div className="px-3 py-2.5 rounded-xl bg-teal-950/45 border border-teal-700/50 flex items-center gap-3">
          <div
            aria-hidden="true"
            className="h-9 w-9 rounded-full bg-amber-200/20 border border-amber-200/40 text-amber-200 font-editorial font-semibold text-sm flex items-center justify-center shrink-0"
          >
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate leading-tight">
              {user?.name}
            </p>
            <p className="text-[11px] text-teal-200/80 truncate capitalize mt-0.5">
              {user?.preferredLanguage || 'english'} • {user?.explanationStyle || 'simple'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-teal-100/85 hover:bg-rose-900/55 hover:text-white transition-colors cursor-pointer"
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

      {/* Desktop Signature Forest-Teal Rail */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen shadow-md z-20">
        {renderNav()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl">
            {renderNav()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#faf8f4]/90 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-200/60"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2.5 text-xs min-w-0">
              <span className="font-semibold uppercase tracking-[0.12em] text-slate-500">
                LifeEase
              </span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <span className="font-medium text-slate-900 truncate">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleFont}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#fffefc] border border-slate-200 text-slate-700 hover:bg-slate-100 shadow-xs transition-colors cursor-pointer"
              title="Cycle text size"
              aria-label={`Adjust text size (current: ${prefs.fontSize})`}
            >
              {prefs.fontSize === 'normal' ? 'A' : prefs.fontSize === 'large' ? 'A+' : 'A++'}
            </button>
            <button
              type="button"
              onClick={() => updatePrefs({ highContrast: !prefs.highContrast })}
              className={`p-2 rounded-lg border shadow-xs transition-colors cursor-pointer ${prefs.highContrast
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-[#fffefc] border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              title="Toggle high contrast mode"
              aria-label="Toggle high contrast mode"
              aria-pressed={prefs.highContrast}
            >
              <Contrast className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              to="/app/notifications"
              className="relative p-2 rounded-lg bg-[#fffefc] border border-slate-200 text-slate-700 hover:bg-slate-100 shadow-xs transition-colors"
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
