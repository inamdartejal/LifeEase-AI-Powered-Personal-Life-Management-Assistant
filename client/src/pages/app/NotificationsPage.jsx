import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, Clock, FileText } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatRelativeTime } from '../../utils/formatters';
import { Button, Card, Badge, EmptyState, Spinner } from '../../components/ui';

export const NotificationsPage = () => {
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all');
  const [tab, setTab] = useState('notifications');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [nRes, aRes] = await Promise.all([
        api.get('/notifications', { params: { filter } }),
        api.get('/notifications/activities'),
      ]);
      setNotifications(nRes.data.notifications || []);
      setUnreadCount(nRes.data.unreadCount || 0);
      setActivities(aRes.data.activities || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      toast.success('All notifications marked as read.');
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/90">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
            Inbox &amp; Log
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
            Notifications &amp; Activity
          </h1>
          <p className="text-sm text-slate-600">
            {unreadCount} unread alert{unreadCount === 1 ? '' : 's'} across reminders, documents, and tasks.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Mark all as read
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
          <button
            type="button"
            onClick={() => setTab('notifications')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              tab === 'notifications'
                ? 'bg-[#fffefc] text-teal-900 shadow-xs border border-slate-200/90'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Notifications
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              tab === 'history'
                ? 'bg-[#fffefc] text-teal-900 shadow-xs border border-slate-200/90'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Activity History
          </button>
        </div>

        {tab === 'notifications' && (
          <div className="flex flex-wrap gap-1.5">
            {['all', 'unread', 'expiry', 'reminder', 'document', 'task'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium capitalize cursor-pointer ${
                  filter === f
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <Spinner label="Loading notifications..." />
      ) : tab === 'notifications' ? (
        notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You're all caught up"
            description="Notifications for document analyses, upcoming expiries, and scheduled reminders will appear here."
          />
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <Card
                key={n._id}
                padding="p-4"
                className={n.read ? '' : 'bg-teal-50/45 border-teal-200 border-l-[3px] border-l-teal-700'}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {!n.read && (
                        <span className="h-2 w-2 rounded-full bg-teal-600 shrink-0" aria-label="Unread" />
                      )}
                      <h2 className="text-sm font-semibold text-slate-900">{n.title}</h2>
                      <Badge
                        tone={
                          n.severity === 'urgent'
                            ? 'danger'
                            : n.severity === 'warning'
                              ? 'warning'
                              : n.severity === 'success'
                                ? 'success'
                                : 'neutral'
                        }
                      >
                        {n.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{n.message}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatRelativeTime(n.createdAt)}
                      </span>
                      {n.relatedDocumentId?._id && (
                        <Link
                          to={`/app/documents/${n.relatedDocumentId._id}`}
                          className="inline-flex items-center gap-1 text-teal-700 hover:underline"
                        >
                          <FileText className="h-3 w-3" />
                          {n.relatedDocumentId.name}
                        </Link>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!n.read && (
                      <Button variant="ghost" size="sm" onClick={() => markRead(n._id)}>
                        Mark read
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteNotification(n._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                      aria-label="Delete notification"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card>
          {activities.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No activity logged yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activities.map((a) => (
                <li key={a._id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-800">{a.description}</span>
                  <span className="text-xs text-slate-500 shrink-0">
                    {formatRelativeTime(a.timestamp || a.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
};
