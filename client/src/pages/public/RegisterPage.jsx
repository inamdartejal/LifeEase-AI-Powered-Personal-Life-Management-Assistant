import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { LANGUAGES, EXPLANATION_STYLES } from '../../utils/constants';
import { Button, Input, Select } from '../../components/ui';
import { AuthShell } from '../../components/AuthShell';

export const RegisterPage = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    preferredLanguage: 'english',
    explanationStyle: 'simple',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        preferredLanguage: form.preferredLanguage,
        explanationStyle: form.explanationStyle,
      });
      toast.success('Your LifeEase account is ready!');
      navigate('/app/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      wide
      title="Create your LifeEase account"
      subtitle="Choose your language and explanation style — you can change them anytime."
    >
      <div className="space-y-6">
        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800" role="alert">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="reg-name"
            label="Full name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Aarav Patil"
          />
          <Input
            id="reg-email"
            label="Email address"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              id="reg-password"
              label="Password"
              type="password"
              required
              autoComplete="new-password"
              helper="Minimum 8 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <Input
              id="reg-confirm"
              label="Confirm password"
              type="password"
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              id="reg-lang"
              label="Preferred language"
              value={form.preferredLanguage}
              onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label} ({l.nativeLabel})
                </option>
              ))}
            </Select>
            <Select
              id="reg-style"
              label="Explanation style"
              value={form.explanationStyle}
              onChange={(e) => setForm({ ...form, explanationStyle: e.target.value })}
            >
              {EXPLANATION_STYLES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" className="w-full" size="lg" loading={submitting}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-slate-600 pt-2 border-t border-slate-200/80">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-teal-700 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
};
