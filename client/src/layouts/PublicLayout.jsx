import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, Globe2 } from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { Button } from '../components/ui';

export const PublicLayout = () => {
  const { isAuthenticated } = useAuth();
  const { prefs, updatePrefs } = useAccessibility();
  const [menuOpen, setMenuOpen] = useState(false);

  const cycleFont = () => {
    const order = ['normal', 'large', 'xlarge'];
    const next = order[(order.indexOf(prefs.fontSize) + 1) % order.length];
    updatePrefs({ fontSize: next });
  };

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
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
              About &amp; SDG 10
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={cycleFont}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              title="Adjust text size"
              aria-label={`Change text size (currently ${prefs.fontSize})`}
            >
              {prefs.fontSize === 'normal' ? 'A' : prefs.fontSize === 'large' ? 'A+' : 'A++'}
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
              About &amp; SDG 10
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo />
            <p className="text-sm text-slate-600 max-w-md">
              Making essential personal and administrative documents understandable in English,
              Marathi, and Hindi. Aligned with UN SDG 10 – Reduced Inequalities.
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-2 text-sm text-slate-600">
            <div className="inline-flex items-center gap-1.5 text-teal-800 font-medium">
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              SDG 10: Reduced Inequalities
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
