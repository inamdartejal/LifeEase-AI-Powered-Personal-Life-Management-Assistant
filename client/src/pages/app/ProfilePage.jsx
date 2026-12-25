import { useState } from 'react';
import { Save, KeyRound, Palette, Bell, User, Sun, Moon } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useToast } from '../../context/ToastContext';
import { LANGUAGES, EXPLANATION_STYLES } from '../../utils/constants';
import { Button, Card, Input, Select } from '../../components/ui';

const REMINDER_TIMING_OPTIONS = [
  { days: 30, label: '1 month before' },
  { days: 7, label: '1 week before' },
  { days: 1, label: '1 day before' },
];

export const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const { prefs, updatePrefs } = useAccessibility();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'english');
  const [explanationStyle, setExplanationStyle] = useState(user?.explanationStyle || 'simple');
  const [theme, setTheme] = useState(user?.accessibility?.theme || prefs.theme || 'light');
  const [voiceAutoRead, setVoiceAutoRead] = useState(Boolean(user?.accessibility?.voiceAutoRead));

  const [notif, setNotif] = useState({
    inAppEnabled: user?.notificationPreferences?.inAppEnabled !== false,
    emailEnabled: user?.notificationPreferences?.emailEnabled !== false,
    uploadAlerts: user?.notificationPreferences?.uploadAlerts !== false,
    taskAlerts: user?.notificationPreferences?.taskAlerts !== false,
    expiryAlerts: user?.notificationPreferences?.expiryAlerts !== false,
    intervals: Array.isArray(user?.notificationPreferences?.defaultReminderIntervals) &&
      user.notificationPreferences.defaultReminderIntervals.length > 0
      ? user.notificationPreferences.defaultReminderIntervals
      : [30, 7, 1],
  });
  const [saving, setSaving] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPass, setChangingPass] = useState(false);

  const toggleInterval = (days) => {
    setNotif((prev) => {
      const exists = prev.intervals.includes(days);
      const next = exists
        ? prev.intervals.filter((d) => d !== days)
        : [...prev.intervals, days].sort((a, b) => b - a);
      return { ...prev, intervals: next.length ? next : [1] };
    });
  };

  const handleThemePick = (nextTheme) => {
    setTheme(nextTheme);
    updatePrefs({ theme: nextTheme });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: name.trim(),
        preferredLanguage,
        explanationStyle,
        accessibility: {
          theme,
          voiceAutoRead,
        },
        notificationPreferences: {
          inAppEnabled: notif.inAppEnabled,
          emailEnabled: notif.emailEnabled,
          uploadAlerts: notif.uploadAlerts,
          taskAlerts: notif.taskAlerts,
          expiryAlerts: notif.expiryAlerts,
          defaultReminderIntervals: notif.intervals,
        },
      });
      updateUserState(data.user);
      updatePrefs({
        theme: data.user.accessibility?.theme || theme,
        voiceAutoRead: Boolean(data.user.accessibility?.voiceAutoRead),
      });
      toast.success('Profile and preferences saved!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setChangingPass(true);
    try {
      await api.put('/users/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200/90 space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
          Your Account
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
          Profile &amp; Settings
        </h1>
        <p className="text-sm text-slate-600">
          Update your name, language, Day or Night theme, and alerts.
        </p>
      </div>

      {/* User Summary Strip */}
      <div className="relative rounded-2xl bg-teal-900 text-white p-6 shadow-md ring-1 ring-teal-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden">
        <div className="relative flex items-center gap-4 min-w-0">
          <div
            aria-hidden="true"
            className="h-14 w-14 rounded-2xl bg-amber-200/20 border border-amber-200/40 text-amber-200 font-editorial font-semibold text-2xl flex items-center justify-center shrink-0"
          >
            {(user?.name || 'U').trim().charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-editorial text-2xl font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-teal-200/85 truncate">{user?.email}</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-teal-950/50 border border-teal-700/60 text-amber-200 text-xs font-medium capitalize w-fit">
          {user?.preferredLanguage || 'english'}
        </span>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        <Card padding="p-6" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <User className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Account Details
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              id="prof-name"
              label="Full name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              id="prof-email"
              label="Email address"
              value={user?.email || ''}
              disabled
              className="bg-slate-50 text-slate-500"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              id="prof-lang"
              label="Preferred language"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label} ({l.nativeLabel})
                </option>
              ))}
            </Select>
            <Select
              id="prof-style"
              label="Summary length"
              value={explanationStyle}
              onChange={(e) => setExplanationStyle(e.target.value)}
            >
              {EXPLANATION_STYLES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
        </Card>

        {/* Common Appearance Settings (Day / Night Theme) */}
        <Card padding="p-6" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Palette className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Appearance
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleThemePick('light')}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                theme === 'light'
                  ? 'border-teal-700 bg-teal-50/70'
                  : 'border-slate-200 bg-slate-50 hover:border-slate-300'
              }`}
            >
              <div className="h-11 w-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Sun className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-sm">Day Mode (Light)</p>
                <p className="text-xs text-slate-600 mt-0.5">Bright, clean pages for daytime use</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleThemePick('dark')}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'border-teal-700 bg-teal-50/70'
                  : 'border-slate-200 bg-slate-50 hover:border-slate-300'
              }`}
            >
              <div className="h-11 w-11 rounded-xl bg-slate-800 text-amber-300 flex items-center justify-center shrink-0">
                <Moon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-sm">Night Mode (Dark)</p>
                <p className="text-xs text-slate-600 mt-0.5">Softer dark look for night reading</p>
              </div>
            </button>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 pt-1">
            <input
              type="checkbox"
              checked={voiceAutoRead}
              onChange={(e) => {
                setVoiceAutoRead(e.target.checked);
                updatePrefs({ voiceAutoRead: e.target.checked });
              }}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            Read answers aloud automatically
          </label>
        </Card>

        {/* Everyday Notification Settings */}
        <Card padding="p-6" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Bell className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Notifications
            </h2>
          </div>

          <p className="text-xs text-slate-600">
            Choose which updates you want to see in LifeEase:
          </p>

          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { key: 'uploadAlerts', label: 'When a document is uploaded' },
              { key: 'taskAlerts', label: 'When a task is completed' },
              { key: 'expiryAlerts', label: 'Upcoming deadlines & due dates' },
              { key: 'inAppEnabled', label: 'Show bell alerts inside the app' },
              { key: 'emailEnabled', label: 'Send deadline reminders by email' },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={notif[key]}
                  onChange={(e) => setNotif({ ...notif, [key]: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="pt-2 space-y-2">
            <span className="block text-sm font-medium text-slate-800">
              Remind me before a deadline
            </span>
            <div className="flex flex-wrap gap-2">
              {REMINDER_TIMING_OPTIONS.map((opt) => {
                const active = notif.intervals.includes(opt.days);
                return (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => toggleInterval(opt.days)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        <Button type="submit" size="lg" loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Changes
        </Button>
      </form>

      {/* Change Password */}
      <Card padding="p-6" className="space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <KeyRound className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h2 className="font-editorial text-xl font-semibold text-slate-900">
            Change Password
          </h2>
        </div>
        <form onSubmit={handlePasswordChange} className="grid sm:grid-cols-3 gap-4 items-end">
          <Input
            id="pw-current"
            label="Current password"
            type="password"
            required
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
          />
          <Input
            id="pw-new"
            label="New password"
            type="password"
            required
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
          />
          <Input
            id="pw-confirm"
            label="Confirm new password"
            type="password"
            required
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
          />
          <div className="sm:col-span-3">
            <Button type="submit" variant="secondary" loading={changingPass}>
              Update Password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
