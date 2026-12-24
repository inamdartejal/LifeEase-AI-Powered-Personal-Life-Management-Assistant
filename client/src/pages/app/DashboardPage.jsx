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
  CalendarClock,
  Inbox,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Card, Badge, Button, Spinner } from '../../components/ui';
import { CategoryDonutChart, ProgressBar } from '../../components/charts/Charts';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatDate, formatRelativeTime } from '../../utils/formatters';

const getDateTileParts = (dateValue) => {
  if (!dateValue) return { month: '—', day: '—' };
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return { month: '—', day: '—' };
  return {
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: String(d.getDate()).padStart(2, '0'),
  };
};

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
      iconTone: 'bg-teal-800/80 text-amber-200 border-teal-700/70',
      to: '/app/documents',
    },
    {
      label: 'Upcoming Deadlines',
      value: stats.upcomingRemindersCount,
      sub: `${stats.overdueRemindersCount} overdue`,
      icon: BellRing,
      iconTone:
        stats.overdueRemindersCount > 0
          ? 'bg-rose-900/70 text-rose-200 border-rose-700/60'
          : 'bg-amber-900/50 text-amber-200 border-amber-500/30',
      to: '/app/reminders',
    },
    {
      label: 'Pending Actions',
      value: stats.pendingTasksCount,
      sub: `${stats.completedTasksCount} completed`,
      icon: CheckSquare,
      iconTone: 'bg-teal-800/80 text-teal-100 border-teal-700/70',
      to: '/app/checklists',
    },
    {
      label: 'Expired Documents',
      value: stats.expiredDocumentsCount,
      sub: `${stats.pendingVerificationCount} awaiting review`,
      icon: AlertTriangle,
      iconTone:
        stats.expiredDocumentsCount > 0
          ? 'bg-rose-900/70 text-rose-200 border-rose-700/60'
          : 'bg-emerald-900/60 text-emerald-200 border-emerald-700/60',
      to: '/app/reminders',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Briefing Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/90">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-amber-800">
            <span className="h-px w-5 bg-amber-700/60" aria-hidden="true" />
            <span>Personal Briefing</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
            Welcome, <span className="italic font-normal text-teal-800">{user?.name?.split(' ')[0] || 'there'}</span>
          </h1>
          <p className="text-sm text-slate-600">
            Here is the live overview of your documents, deadlines, and pending actions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link to="/app/documents">
            <Button>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload Document
            </Button>
          </Link>
          <Link to="/app/assistant">
            <Button variant="secondary">
              <Sparkles className="h-4 w-4 text-teal-700" aria-hidden="true" />
              Ask AI Assistant
            </Button>
          </Link>
        </div>
      </div>

      {/* Compact Capability Notice */}
      {!capabilities?.geminiConfigured && (
        <div className="rounded-xl bg-amber-50/90 border border-amber-200/90 border-l-[3px] border-l-amber-700 px-4 py-3 flex items-start sm:items-center gap-3 text-xs sm:text-sm text-amber-900">
          <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p className="leading-snug">
            <span className="font-semibold">AI key setup required for full intelligence:</span>{' '}
            <span className="text-amber-800">
              Add <code className="px-1.5 py-0.5 bg-amber-100 rounded text-[11px]">GEMINI_API_KEY</code> in{' '}
              <code className="px-1.5 py-0.5 bg-amber-100 rounded text-[11px]">server/.env</code> to enable
              classification, summaries, Marathi/Hindi translation, and RAG answers. Uploads, PDF/OCR extraction, checklists, reminders, and notifications are active.
            </span>
          </p>
        </div>
      )}

      {/* Signature Forest-Teal Architectural KPI Ledger (mirrors left rail) */}
      <div className="relative rounded-2xl bg-teal-900 text-white shadow-md ring-1 ring-teal-950/25 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-16 h-48 w-48 rounded-full bg-amber-200/12 blur-3xl"
        />
        <div className="relative grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-teal-700/60">
          {kpis.map(({ label, value, sub, icon: Icon, iconTone, to }, idx) => (
            <Link
              key={label}
              to={to}
              className={`group p-5 transition-colors hover:bg-teal-800/50 ${
                idx % 2 === 1 ? 'border-l border-teal-700/60' : ''
              } ${idx >= 2 ? 'lg:border-l lg:border-teal-700/60' : ''}`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-teal-200/85 group-hover:text-amber-200 transition-colors">
                  {label}
                </p>
                <div className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${iconTone}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="font-editorial text-4xl font-semibold text-white tabular-nums leading-none">
                {value}
              </p>
              <p className="text-xs text-teal-200/80 mt-2">{sub}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Asymmetric Editorial Workspace Grid (7 / 5 split) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Primary Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#fffefc] border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
            <div className="h-1 w-full bg-gradient-to-r from-teal-800 via-teal-600 to-amber-600" aria-hidden="true" />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="font-editorial text-xl font-semibold text-slate-900">
                  Upcoming &amp; Overdue Deadlines
                </h2>
                <Link to="/app/reminders" className="text-xs font-semibold text-teal-700 hover:underline">
                  Manage reminders
                </Link>
              </div>
              {upcomingDeadlines.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-7 px-4 text-center rounded-xl bg-slate-50/75 border border-dashed border-slate-300/90">
                  <div className="h-11 w-11 rounded-2xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center mb-3">
                    <CalendarClock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-slate-800">All clear for now</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    No active reminders scheduled yet.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {upcomingDeadlines.map((r) => {
                    const tile = getDateTileParts(r.reminderDate);
                    const urgent = r.status === 'overdue' || r.status === 'due';
                    return (
                      <li key={r._id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            aria-hidden="true"
                            className={`w-11 shrink-0 rounded-xl border text-center py-1.5 leading-none ${
                              urgent
                                ? 'bg-rose-50 border-rose-200 text-rose-800'
                                : r.daysRemaining <= 7
                                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                                  : 'bg-teal-50/70 border-teal-200/80 text-teal-900'
                            }`}
                          >
                            <span className="block text-[9.5px] font-bold tracking-wider opacity-80">
                              {tile.month}
                            </span>
                            <span className="block font-editorial text-lg font-semibold tabular-nums mt-0.5">
                              {tile.day}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{r.title}</p>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {formatDate(r.reminderDate)}
                            </p>
                          </div>
                        </div>
                        <Badge
                          tone={
                            urgent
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
                    );
                  })}
                </ul>
              )}

              {expiredDocuments.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 mb-2">
                    Expired Documents
                  </p>
                  <div className="space-y-1.5">
                    {expiredDocuments.map((d) => (
                      <Link
                        key={d._id}
                        to={`/app/documents/${d._id}`}
                        className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-900 hover:bg-rose-100/80 transition-colors"
                      >
                        <span className="font-medium truncate">{d.name}</span>
                        <span className="shrink-0 ml-2 tabular-nums">{formatDate(d.expiryDate)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <Card padding="p-6" className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-editorial text-xl font-semibold text-slate-900">
                Recently Uploaded Documents
              </h2>
              <Link to="/app/documents" className="text-xs font-semibold text-teal-700 hover:underline">
                Open vault
              </Link>
            </div>
            {recentDocuments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-xl bg-slate-50/75 border border-dashed border-slate-300/90 space-y-3">
                <div className="h-11 w-11 rounded-2xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="text-sm text-slate-600">You have not uploaded any documents yet.</p>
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
                        className="flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 py-1.5 rounded-xl transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="h-9 w-9 rounded-lg bg-slate-100 text-teal-700 border border-slate-200/80 flex items-center justify-center shrink-0"
                            aria-hidden="true"
                          >
                            <FileText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{doc.name}</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Uploaded {formatDate(doc.createdAt)}
                            </p>
                          </div>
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

          <Card padding="p-6" className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-editorial text-xl font-semibold text-slate-900">
                Recent AI Analyses
              </h2>
              <Link to="/app/analysis" className="text-xs font-semibold text-teal-700 hover:underline">
                AI Analysis
              </Link>
            </div>
            {recentAnalyses.length === 0 ? (
              <div className="py-6 px-4 text-center rounded-xl bg-slate-50/75 border border-dashed border-slate-300/90">
                <p className="text-sm text-slate-500">
                  AI-analyzed documents will appear here once processed.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentAnalyses.map((doc) => (
                  <Link
                    key={doc._id}
                    to={`/app/documents/${doc._id}`}
                    className="block py-3.5 first:pt-0 last:pb-0 group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 group-hover:text-teal-700 transition-colors truncate">
                        {doc.name}
                      </span>
                      <Badge tone={doc.verificationStatus === 'verified' ? 'success' : 'warning'}>
                        {doc.verificationStatus === 'verified' ? 'Verified' : 'Needs Review'}
                      </Badge>
                    </div>
                    {doc.summary?.short && (
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {doc.summary.short}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Secondary Column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#fffefc] border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
            <div className="h-1 w-full bg-amber-600/85" aria-hidden="true" />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="font-editorial text-xl font-semibold text-slate-900">
                  Documents by Category
                </h2>
                <Link to="/app/documents" className="text-xs font-semibold text-teal-700 hover:underline">
                  View all
                </Link>
              </div>
              <CategoryDonutChart data={categoryBreakdown} />
            </div>
          </div>

          <Card padding="p-6" className="space-y-4">
            <h2 className="font-editorial text-xl font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Progress &amp; Suggestions
            </h2>
            <ProgressBar
              completed={stats.completedTasksCount}
              total={stats.completedTasksCount + stats.pendingTasksCount}
              label="Action checklist completion"
            />
            <div className="divide-y divide-slate-100 pt-1">
              {suggestions.length === 0 ? (
                <p className="text-sm text-slate-600 flex items-center gap-2 py-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Everything is verified and up to date!
                </p>
              ) : (
                suggestions.slice(0, 3).map((s) => (
                  <div
                    key={s.title}
                    className="flex items-start justify-between gap-3 py-3 first:pt-2 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{s.title}</p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{s.description}</p>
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

          <Card padding="p-6" className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-editorial text-xl font-semibold text-slate-900">
                Recent Notifications
              </h2>
              <Link to="/app/notifications" className="text-xs font-semibold text-teal-700 hover:underline">
                View all
              </Link>
            </div>
            {recentNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 px-4 text-center rounded-xl bg-slate-50/75 border border-dashed border-slate-300/90">
                <Inbox className="h-5 w-5 text-slate-400 mb-1.5" aria-hidden="true" />
                <p className="text-sm text-slate-500">No notifications yet.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentNotifications.map((n) => (
                  <li
                    key={n._id}
                    className={`py-3 first:pt-0 last:pb-0 text-sm ${
                      n.read ? '' : 'pl-3 border-l-2 border-l-amber-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-slate-900 truncate">{n.title}</p>
                      <span className="text-[11px] text-slate-500 shrink-0">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
