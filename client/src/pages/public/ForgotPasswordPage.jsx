import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { Button, Card, Input } from '../../components/ui';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <Card padding="p-8" className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-bold text-slate-900">Forgot your password?</h1>
          <p className="text-sm text-slate-600">
            Enter your account email and we will generate a secure reset link.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-sm text-rose-800" role="alert">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {result ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-700" />
              <div className="space-y-2">
                <p>{result.message}</p>
                {result.devResetUrl && (
                  <a
                    href={result.devResetUrl}
                    className="inline-block font-semibold text-teal-800 underline break-all"
                  >
                    Open password reset link
                  </a>
                )}
              </div>
            </div>
            <Link to="/login" className="block">
              <Button variant="secondary" className="w-full">
                Back to log in
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="forgot-email"
              label="Email address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Button type="submit" className="w-full" loading={loading}>
              <Mail className="h-4 w-4" />
              Send Reset Link
            </Button>
            <Link to="/login" className="block text-center text-sm text-slate-600 hover:text-teal-700">
              Back to log in
            </Link>
          </form>
        )}
      </Card>
    </div>
  );
};
