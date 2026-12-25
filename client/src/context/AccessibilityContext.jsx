import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const AccessibilityContext = createContext(null);

const DEFAULT_PREFS = {
  theme: 'light',
  fontSize: 'normal',
  highContrast: false,
  reducedMotion: false,
  voiceAutoRead: false,
};

const loadStored = () => {
  try {
    const raw = localStorage.getItem('lifeease_accessibility');
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
};

export const AccessibilityProvider = ({ children }) => {
  const { user } = useAuth();
  const [prefs, setPrefs] = useState(loadStored);

  // Sync saved preferences from authenticated user profile
  useEffect(() => {
    if (user?.accessibility) {
      setPrefs((prev) => ({
        ...prev,
        ...user.accessibility,
      }));
    }
  }, [user]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('le-dark', prefs.theme === 'dark');
    root.classList.remove('le-font-normal', 'le-font-large', 'le-font-xlarge');
    root.classList.add(`le-font-${prefs.fontSize || 'normal'}`);
    root.classList.toggle('le-high-contrast', Boolean(prefs.highContrast));
    root.classList.toggle('le-reduced-motion', Boolean(prefs.reducedMotion));
    try {
      localStorage.setItem('lifeease_accessibility', JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const updatePrefs = (partial) => {
    setPrefs((prev) => ({ ...prev, ...partial }));
  };

  const toggleTheme = () => {
    setPrefs((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  return (
    <AccessibilityContext.Provider value={{ prefs, updatePrefs, toggleTheme }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return ctx;
};
