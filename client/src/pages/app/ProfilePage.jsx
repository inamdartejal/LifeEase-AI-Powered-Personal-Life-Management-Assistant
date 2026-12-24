import { useState } from 'react';
import { Save, KeyRound, Accessibility, Bell, User } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useToast } from '../../context/ToastContext';
import { LANGUAGES, EXPLANATION_STYLES, FONT_SIZE_OPTIONS } from '../../utils/constants';
import { Button, Card, Input, Select } from '../../components/ui';

export const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const { updatePrefs } = useAccessibility();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'english');
  const [explanationStyle, setExplanationStyle] = useState(user?.explanationStyle || 'simple');
  const [accessibility, setAccessibility] = useState({
    fontSize: user?.accessibility?.fontSize || 'normal',
    highContrast: Boolean(user?.accessibility?.highContrast),
    reducedMotion: Boolean(user?.accessibility?.reducedMotion),
    voiceAutoRead: Boolean(user?.accessibility?.voiceAutoRead),
  });
  const [notif, setNotif] = useState({
    emailEnabled: user?.notificationPreferences?.emailEnabled !== false,
    inAppEnabled: user?.notificationPreferences?.inAppEnabled !== false,
    expiryAlerts: user?.notificationPreferences?.expiryAlerts !== false,
    taskAlerts: user?.notificationPreferences?.taskAlerts !== false,
    defaultIntervalsText: (user?.notificationPreferences?.defaultReminderIntervals || [30, 7, 1]).join(', '),
  });
  const [saving, setSaving] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPass, setChangingPass] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const defaultReminderIntervals = notif.defaultIntervalsText
        .split(',')
        .map((x) => Number.parseInt(x.trim(), 10))
        .filter((n) => Number.isFinite(n) && n >= 0);

      const { data } = await api.put('/users/profile', {
        name: name.trim(),
        preferredLanguage,
        explanationStyle,
        accessibility,
        notificationPreferences: {
          emailEnabled: notif.emailEnabled,
          inAppEnabled: notif.inAppEnabled,
          expiryAlerts: notif.expiryAlerts,
          taskAlerts: notif.taskAlerts,
          defaultReminderIntervals: defaultReminderIntervals.length ? defaultReminderIntervals : [30, 7, 1],
        },
      });
      updateUserState(data.user);
      updatePrefs(data.user.accessibility);
      toast.success('Profile and accessibility preferences saved!');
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
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Profile &amp; Settings</h1>
        <p className="text-sm text-slate-600 mt-1">
          Personalize your language, explanation style, notifications, and accessibility experience.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        <Card className="space-y-4">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <User className="h-5 w-5 text-teal-700" aria-hidden="true" />
            Personal Details &amp; AI Preferences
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
              label="Preferred AI language"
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
              label="Preferred explanation style"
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

        <Card className="space-y-4">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <Accessibility className="h-5 w-5 text-teal-700" aria-hidden="true" />
            Accessibility &amp; Reading Preferences
          </div>
          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">Text size</span>
            <div className="flex flex-wrap gap-2">
              {FONT_SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    const next = { ...accessibility, fontSize: opt.value };
                    setAccessibility(next);
                    updatePrefs({ fontSize: opt.value });
                  }}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium cursor-pointer ${
                    accessibility.fontSize === opt.value
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {opt.preview} — {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {[
              { key: 'highContrast', label: 'High contrast borders & text' },
              { key: 'reducedMotion', label: 'Reduce animations & transitions' },
              { key: 'voiceAutoRead', label: 'Auto-read AI Assistant replies aloud' },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={accessibility[key]}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setAccessibility({ ...accessibility, [key]: val });
                    updatePrefs({ [key]: val });
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                {label}
              </label>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <Bell className="h-5 w-5 text-teal-700" aria-hidden="true" />
            Notification Preferences
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { key: 'inAppEnabled', label: 'In-app notifications' },
              { key: 'emailEnabled', label: 'Email deadline alerts (SMTP)' },
              { key: 'expiryAlerts', label: 'Document expiry alerts' },
              { key: 'taskAlerts', label: 'Checklist task alerts' },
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
          <Input
            id="prof-intervals"
            label="Default reminder intervals (days before expiry)"
            helper="Example: 30, 7, 1"
            value={notif.defaultIntervalsText}
            onChange={(e) => setNotif({ ...notif, defaultIntervalsText: e.target.value })}
          />
        </Card>

        <Button type="submit" size="lg" loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Preferences
        </Button>
      </form>

      {/* Change Password */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <KeyRound className="h-5 w-5 text-teal-700" aria-hidden="true" />
          Change Password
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
