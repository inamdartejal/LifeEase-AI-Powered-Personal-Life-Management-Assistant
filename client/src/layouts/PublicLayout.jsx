import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, Sun, Moon, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { Button } from '../components/ui';

export const PublicLayout = () => {
  const { isAuthenticated } = useAuth();
  const { prefs, toggleTheme } = useAccessibility();
  const [menuOpen, setMenuOpen] = useState(false);
  const isDark = prefs.theme === 'dark';

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors px-2 py-1 rounded-md ${
      isActive ? 'text-teal-800 bg-teal-50' : 'text-slate-700 hover:text-teal-700'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="LifeEase home">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-5" aria-label="Primary navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/features" className={navLinkClass}>
              Features
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              role="switch"
              aria-checked={isDark}
              aria-label={isDark ? 'Switch to day mode' : 'Switch to night mode'}
              title={isDark ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200 text-xs font-medium transition-colors cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span>Day</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-teal-800" aria-hidden="true" />
                  <span>Night</span>
                </>
              )}
            </button>
            {isAuthenticated ? (
              <Link to="/app/dashboard">
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            <NavLink to="/" end className="block py-2 text-sm font-medium text-slate-800" onClick={() => setMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/features" className="block py-2 text-sm font-medium text-slate-800" onClick={() => setMenuOpen(false)}>
              Features
            </NavLink>
            <NavLink to="/about" className="block py-2 text-sm font-medium text-slate-800" onClick={() => setMenuOpen(false)}>
              About
            </NavLink>
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link to="/app/dashboard" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full">Open Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)}>
                    <Button variant="secondary" className="w-full">
                      Log in
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)}>
                    <Button className="w-full">Create Account</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo />
            <p className="text-sm text-slate-600 max-w-md">
              Making everyday important documents easy to read and manage in English,
              Marathi, and Hindi.
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-2 text-sm text-slate-600">
            <div className="inline-flex items-center gap-1.5 text-teal-800 font-medium">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Private &amp; Easy to Use
            </div>
            <div className="flex items-center gap-4">
              <Link to="/features" className="hover:text-teal-700">Features</Link>
              <Link to="/about" className="hover:text-teal-700">About</Link>
              <Link to="/login" className="hover:text-teal-700">Log in</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
