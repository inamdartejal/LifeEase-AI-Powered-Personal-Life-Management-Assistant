import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  Plus,
  CheckCircle2,
  Trash2,
  Calendar,
  RefreshCw,
  AlertTriangle,
  FileText,
  Edit3,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { daysUntilDate, formatDate, formatDateInput } from '../../utils/formatters';
import { Button, Card, Badge, EmptyState, Input, Select, Spinner } from '../../components/ui';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';

export const RemindersPage = () => {
  const toast = useToast();
  const [reminders, setReminders] = useState([]);
  const [expiredDocs, setExpiredDocs] = useState([]);
  const [counts, setCounts] = useState({ total: 0, upcoming: 0, due: 0, overdue: 0, completed: 0, expiredDocuments: 0 });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    reminderDate: '',
    intervalsText: '30, 7, 1',
    recurring: 'none',
    emailEnabled: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadReminders = useCallback(async () => {
    try {
      const { data } = await api.get('/reminders', { params: { status: filter } });
      setReminders(data.reminders || []);
      setExpiredDocs(data.expiredDocuments || []);
      setCounts(data.counts || {});
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, toast]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: '',
      description: '',
      reminderDate: '',
      intervalsText: '30, 7, 1',
      recurring: 'none',
      emailEnabled: true,
    });
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      title: r.title,
      description: r.description || '',
      reminderDate: formatDateInput(r.reminderDate),
      intervalsText: (r.intervals || [30, 7, 1]).join(', '),
      recurring: r.recurring || 'none',
      emailEnabled: r.emailEnabled !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const intervals = form.intervalsText
      .split(',')
      .map((s) => Number.parseInt(s.trim(), 10))
      .filter((n) => Number.isFinite(n) && n >= 0);

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        reminderDate: form.reminderDate,
        intervals: intervals.length ? intervals : [30, 7, 1],
        recurring: form.recurring,
        emailEnabled: form.emailEnabled,
      };
      if (editing) {
        await api.put(`/reminders/${editing._id}`, payload);
        toast.success('Reminder updated.');
      } else {
        await api.post('/reminders', payload);
        toast.success('Reminder scheduled.');
      }
      setModalOpen(false);
      await loadReminders();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleComplete = async (r) => {
    try {
      const { data } = await api.put(`/reminders/${r._id}`, {
        completed: r.status !== 'completed',
      });
      toast.success(data.message);
      await loadReminders();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCheckNow = async () => {
    setChecking(true);
    try {
      const { data } = await api.post('/reminders/check-now');
      toast.success(data.message);
      await loadReminders();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChecking(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/reminders/${deleteTarget._id}`);
      toast.success('Reminder deleted.');
      setDeleteTarget(null);
      await loadReminders();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/90">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
            Deadline Tracker
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
            Reminders &amp; Deadlines
          </h1>
          <p className="text-sm text-slate-600">
            Track upcoming renewals, due dates, recurring bills, and expired documents.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={handleCheckNow} loading={checking}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Check Due Alerts
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Reminder
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
        {[
          { key: 'all', label: `All (${counts.total || 0})` },
          { key: 'upcoming', label: `Upcoming (${counts.upcoming || 0})` },
          { key: 'due', label: `Due Today (${counts.due || 0})` },
          { key: 'overdue', label: `Overdue (${counts.overdue || 0})` },
          { key: 'completed', label: `Completed (${counts.completed || 0})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              filter === tab.key
                ? 'bg-[#fffefc] text-teal-900 shadow-xs border border-slate-200/90'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Expired Documents Alert */}
      {expiredDocs.length > 0 && (
        <Card className="bg-rose-50 border-rose-200 space-y-2.5">
          <div className="flex items-center gap-2 text-rose-900 font-semibold text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {expiredDocs.length} Expired Document{expiredDocs.length === 1 ? '' : 's'}
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {expiredDocs.map((d) => (
              <Link
                key={d._id}
                to={`/app/documents/${d._id}`}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-rose-200 text-xs text-rose-900 hover:bg-rose-100/50"
              >
                <span className="font-medium truncate">{d.name}</span>
                <span className="shrink-0">{formatDate(d.expiryDate)}</span>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {loading ? (
        <Spinner label="Loading reminders..." />
      ) : reminders.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="No reminders here"
          description="Verify extracted dates on any document or create a manual reminder with custom alert intervals."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Reminder
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {reminders.map((r) => {
            const days = daysUntilDate(r.reminderDate);
            const tone =
              r.status === 'completed'
                ? 'success'
                : r.status === 'overdue' || r.status === 'due'
                  ? 'danger'
                  : days !== null && days <= 7
                    ? 'warning'
                    : 'teal';
            return (
              <Card key={r._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      className={`text-base font-semibold ${
                        r.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {r.title}
                    </h2>
                    <Badge tone={tone}>
                      {r.status === 'completed'
                        ? 'Completed'
                        : r.status === 'overdue'
                          ? `Overdue ${Math.abs(days)}d`
                          : r.status === 'due'
                            ? 'Due today'
                            : `In ${days}d`}
                    </Badge>
                    {r.recurring !== 'none' && <Badge tone="indigo">Repeats {r.recurring}</Badge>}
                    {r.source === 'verified_document' && <Badge tone="teal">Verified doc</Badge>}
                  </div>
                  {r.description && <p className="text-xs text-slate-600">{r.description}</p>}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(r.reminderDate)}
                    </span>
                    <span>Alerts: {(r.intervals || []).map((d) => `${d}d`).join(', ')} before</span>
                    {r.sentIntervals?.length > 0 && (
                      <span>Sent: {r.sentIntervals.map((s) => s.key).join(', ')}</span>
                    )}
                    {r.documentId?._id && (
                      <Link
                        to={`/app/documents/${r.documentId._id}`}
                        className="inline-flex items-center gap-1 text-teal-700 hover:underline"
                      >
                        <FileText className="h-3 w-3" />
                        {r.documentId.name}
                      </Link>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant={r.status === 'completed' ? 'secondary' : 'subtle'}
                    size="sm"
                    onClick={() => toggleComplete(r)}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {r.status === 'completed' ? 'Reopen' : 'Done'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => openEdit(r)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    aria-label={`Edit ${r.title}`}
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(r)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                    aria-label={`Delete ${r.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Reschedule or Edit Reminder' : 'Create Reminder'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            id="rem-title"
            label="Reminder title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Renew vehicle insurance"
          />
          <div>
            <label htmlFor="rem-desc" className="block text-sm font-medium text-slate-800 mb-1.5">
              Description (optional)
            </label>
            <textarea
              id="rem-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              id="rem-date"
              label="Target deadline date"
              type="date"
              required
              value={form.reminderDate}
              onChange={(e) => setForm({ ...form, reminderDate: e.target.value })}
            />
            <Select
              id="rem-rec"
              label="Recurring schedule"
              value={form.recurring}
              onChange={(e) => setForm({ ...form, recurring: e.target.value })}
            >
              <option value="none">One-time</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </Select>
          </div>
          <Input
            id="rem-intervals"
            label="Alert intervals (days before deadline)"
            helper="Comma-separated, e.g. 30, 7, 1"
            value={form.intervalsText}
            onChange={(e) => setForm({ ...form, intervalsText: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.emailEnabled}
              onChange={(e) => setForm({ ...form, emailEnabled: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            Send email notification when SMTP is configured
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Update Reminder' : 'Schedule Reminder'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete reminder?"
        description={`Remove "${deleteTarget?.title}" permanently?`}
      />
    </div>
  );
};
