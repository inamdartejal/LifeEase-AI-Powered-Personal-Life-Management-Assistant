import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  BellRing,
  CheckSquare,
  AlertTriangle,
  ArrowRight,
  Upload,
  CheckCircle2,
  Clock,
  Info,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Card, Badge, Button, Spinner } from '../../components/ui';
import { CategoryDonutChart, ProgressBar } from '../../components/charts/Charts';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatDate, formatRelativeTime } from '../../utils/formatters';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/summary')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Spinner label="Loading your personal dashboard..." />;

  if (error) {
    return (
      <Card className="border-rose-200 bg-rose-50 text-rose-800">
        <p className="font-medium">Could not load dashboard: {error}</p>
      </Card>
    );
  }

  const {
    stats,
    categoryBreakdown,
    recentDocuments,
    recentAnalyses,
    upcomingDeadlines,
    expiredDocuments,
    recentNotifications,
    suggestions,
    capabilities,
  } = data;

  const kpis = [
    {
      label: 'Total Documents',
      value: stats.totalDocuments,
      sub: `${stats.verifiedDocuments} verified`,
      icon: FileText,
      tone: 'bg-teal-50 text-teal-700',
      to: '/app/documents',
    },
    {
      label: 'Upcoming Deadlines',
      value: stats.upcomingRemindersCount,
      sub: `${stats.overdueRemindersCount} overdue`,
      icon: BellRing,
      tone: stats.overdueRemindersCount > 0 ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700',
      to: '/app/reminders',
    },
    {
      label: 'Pending Actions',
      value: stats.pendingTasksCount,
      sub: `${stats.completedTasksCount} completed`,
      icon: CheckSquare,
      tone: 'bg-indigo-50 text-indigo-700',
      to: '/app/checklists',
    },
    {
      label: 'Expired Documents',
      value: stats.expiredDocumentsCount,
      sub: `${stats.pendingVerificationCount} awaiting review`,
      icon: AlertTriangle,
      tone: stats.expiredDocumentsCount > 0 ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700',
      to: '/app/reminders',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Here is the live overview of your documents, deadlines, and pending actions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/app/documents">
            <Button>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload Document
            </Button>
          </Link>
          <Link to="/app/assistant">
            <Button variant="secondary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Ask AI Assistant
            </Button>
          </Link>
        </div>
      </div>

      {/* Capability notice if Gemini isn't configured */}
      {!capabilities?.geminiConfigured && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm text-amber-900">
          <Info className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">AI key setup required for full intelligence</p>
            <p className="mt-0.5 text-amber-800">
              Add <code className="px-1.5 py-0.5 bg-amber-100 rounded text-xs">GEMINI_API_KEY</code> in{' '}
              <code className="px-1.5 py-0.5 bg-amber-100 rounded text-xs">server/.env</code> to enable
              automatic classification, summaries, Marathi/Hindi translation, and RAG answers.
              Uploads, PDF/OCR extraction, checklists, reminders, and notifications are active.
            </p>
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, sub, icon: Icon, tone, to }) => (
          <Link key={label} to={to} className="group">
            <Card className="h-full hover:border-teal-300 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-slate-600">{label}</p>
                  <p className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">{value}</p>
                  <p className="text-xs text-slate-500 mt-1">{sub}</p>
                </div>
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Charts + Suggestions */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Documents by Category</h2>
            <Link to="/app/documents" className="text-xs font-medium text-teal-700 hover:underline">
              View all
            </Link>
          </div>
          <CategoryDonutChart data={categoryBreakdown} />
        </Card>

        <Card className="lg:col-span-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Progress &amp; Suggestions</h2>
          <ProgressBar
            completed={stats.completedTasksCount}
            total={stats.completedTasksCount + stats.pendingTasksCount}
            label="Action checklist completion"
          />
          <div className="space-y-2.5 pt-1">
            {suggestions.length === 0 ? (
              <p className="text-sm text-slate-600 flex items-center gap-2 py-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Everything is verified and up to date!
              </p>
            ) : (
              suggestions.slice(0, 3).map((s) => (
                <div
                  key={s.title}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{s.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{s.description}</p>
                  </div>
                  <Link
                    to={s.actionPath}
                    className="shrink-0 text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1 pt-0.5"
                  >
                    {s.actionLabel}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Upcoming Deadlines + Recent Documents */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Upcoming &amp; Overdue Deadlines</h2>
            <Link to="/app/reminders" className="text-xs font-medium text-teal-700 hover:underline">
              Manage reminders
            </Link>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No active reminders scheduled yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingDeadlines.map((r) => (
                <li key={r._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{r.title}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {formatDate(r.reminderDate)}
                    </p>
                  </div>
                  <Badge
                    tone={
                      r.status === 'overdue' || r.status === 'due'
                        ? 'danger'
                        : r.daysRemaining <= 7
                          ? 'warning'
                          : 'teal'
                    }
                  >
                    {r.status === 'overdue'
                      ? `Overdue ${Math.abs(r.daysRemaining)}d`
                      : r.status === 'due'
                        ? 'Due today'
                        : `In ${r.daysRemaining}d`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}

          {expiredDocuments.length > 0 && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-rose-700 mb-2">Expired Documents</p>
              <div className="space-y-1.5">
                {expiredDocuments.map((d) => (
                  <Link
                    key={d._id}
                    to={`/app/documents/${d._id}`}
                    className="flex items-center justify-between text-xs p-2 rounded-lg bg-rose-50 text-rose-900 hover:bg-rose-100"
                  >
                    <span className="font-medium truncate">{d.name}</span>
                    <span className="shrink-0 ml-2">{formatDate(d.expiryDate)}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recently Uploaded Documents</h2>
            <Link to="/app/documents" className="text-xs font-medium text-teal-700 hover:underline">
              Open vault
            </Link>
          </div>
          {recentDocuments.length === 0 ? (
            <div className="text-center py-6 space-y-3">
              <p className="text-sm text-slate-500">You have not uploaded any documents yet.</p>
              <Link to="/app/documents">
                <Button variant="subtle" size="sm">
                  Upload your first document
                </Button>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentDocuments.map((doc) => {
                const catStyle = CATEGORY_COLORS[doc.category] || CATEGORY_COLORS.Others;
                return (
                  <li key={doc._id} className="py-3">
                    <Link
                      to={`/app/documents/${doc._id}`}
                      className="flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 py-1 rounded-lg transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{doc.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Uploaded {formatDate(doc.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 text-xs font-medium rounded-full border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                      >
                        {doc.category}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* Recent AI Analyses + Notifications */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent AI Analyses</h2>
            <Link to="/app/analysis" className="text-xs font-medium text-teal-700 hover:underline">
              AI Analysis
            </Link>
          </div>
          {recentAnalyses.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              AI-analyzed documents will appear here once processed.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentAnalyses.map((doc) => (
                <Link
                  key={doc._id}
                  to={`/app/documents/${doc._id}`}
                  className="block p-3 rounded-xl border border-slate-200 hover:border-teal-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 truncate">{doc.name}</span>
                    <Badge tone={doc.verificationStatus === 'verified' ? 'success' : 'warning'}>
                      {doc.verificationStatus === 'verified' ? 'Verified' : 'Needs Review'}
                    </Badge>
                  </div>
                  {doc.summary?.short && (
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{doc.summary.short}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Notifications</h2>
            <Link to="/app/notifications" className="text-xs font-medium text-teal-700 hover:underline">
              View all
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">No notifications yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {recentNotifications.map((n) => (
                <li
                  key={n._id}
                  className={`p-3 rounded-xl border text-sm ${
                    n.read ? 'bg-white border-slate-200' : 'bg-teal-50/50 border-teal-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-slate-900 truncate">{n.title}</p>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};
