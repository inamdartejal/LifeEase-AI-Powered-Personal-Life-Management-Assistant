import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Plus,
  Trash2,
  Calendar,
  FileText,
  Edit3,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatDateInput } from '../../utils/formatters';
import { Button, Card, Badge, EmptyState, Input, Select, Spinner } from '../../components/ui';
import { ProgressBar } from '../../components/charts/Charts';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';

export const ChecklistsPage = () => {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, completionRate: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    checklistGroup: 'General',
    dueDate: '',
    priority: 'medium',
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks', { params: { status: statusFilter } });
      setTasks(data.tasks || []);
      setStats(data.stats || { total: 0, completed: 0, pending: 0, completionRate: 0 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const openCreate = () => {
    setEditingTask(null);
    setForm({ title: '', description: '', checklistGroup: 'General', dueDate: '', priority: 'medium' });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditingTask(t);
    setForm({
      title: t.title,
      description: t.description || '',
      checklistGroup: t.checklistGroup || 'General',
      dueDate: t.dueDate ? formatDateInput(t.dueDate) : '',
      priority: t.priority || 'medium',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Task title is required.');
      return;
    }
    setSaving(true);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, form);
        toast.success('Checklist item updated.');
      } else {
        await api.post('/tasks', form);
        toast.success('Task added to checklist.');
      }
      setModalOpen(false);
      await loadTasks();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleComplete = async (task) => {
    try {
      await api.put(`/tasks/${task._id}`, { completed: !task.completed });
      await loadTasks();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/tasks/${deleteTarget._id}`);
      toast.success('Task removed.');
      setDeleteTarget(null);
      await loadTasks();
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Group tasks by checklistGroup
  const grouped = tasks.reduce((acc, task) => {
    const key = task.checklistGroup || 'General';
    if (!acc[key]) acc[key] = [];
    acc[key].push(task);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/90">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
            Action Plan
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
            Action Checklists
          </h1>
          <p className="text-sm text-slate-600">
            Track required paperwork, application steps, and document follow-ups.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Action Item
        </Button>
      </div>

      {/* Summary Bar */}
      <div className="bg-[#fffefc] border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-teal-800 via-teal-600 to-amber-600" aria-hidden="true" />
        <div className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
            {['all', 'pending', 'completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#fffefc] text-teal-900 shadow-xs border border-slate-200/90'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-600">
            {stats.pending} pending • {stats.completed} completed
          </p>
        </div>
        <ProgressBar completed={stats.completed} total={stats.total} label="Overall checklist progress" />
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading checklists..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No action items yet"
          description="Generate checklists automatically from any analyzed document, or add a personal task manually."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create First Task
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {Object.entries(grouped).map(([groupName, groupTasks]) => {
            const done = groupTasks.filter((t) => t.completed).length;
            return (
              <Card key={groupName} padding="p-6" className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <h2 className="font-editorial text-xl font-semibold text-slate-900">{groupName}</h2>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {done}/{groupTasks.length} done
                  </span>
                </div>
                <ul className="divide-y divide-slate-100">
                  {groupTasks.map((task) => (
                    <li key={task._id} className="py-3 flex items-start justify-between gap-3">
                      <label className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleComplete(task)}
                          className="mt-1 h-4.5 w-4.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                        />
                        <div className="min-w-0 space-y-1">
                          <p
                            className={`text-sm font-medium ${
                              task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="text-xs text-slate-600">{task.description}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              tone={
                                task.priority === 'high'
                                  ? 'danger'
                                  : task.priority === 'medium'
                                    ? 'warning'
                                    : 'neutral'
                              }
                            >
                              {task.priority}
                            </Badge>
                            {task.sourceType === 'document' && (
                              <Badge tone="teal">From document</Badge>
                            )}
                            {task.sourceType === 'general_guidance' && (
                              <Badge tone="indigo">General guidance</Badge>
                            )}
                            {task.dueDate && (
                              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                <Calendar className="h-3 w-3" aria-hidden="true" />
                                {formatDate(task.dueDate)}
                              </span>
                            )}
                            {task.documentId?._id && (
                              <Link
                                to={`/app/documents/${task.documentId._id}`}
                                className="inline-flex items-center gap-1 text-xs text-teal-700 hover:underline"
                              >
                                <FileText className="h-3 w-3" aria-hidden="true" />
                                {task.documentId.name}
                              </Link>
                            )}
                          </div>
                        </div>
                      </label>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEdit(task)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          aria-label={`Edit ${task.title}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(task)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                          aria-label={`Delete ${task.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Action Item' : 'New Action Item'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="task-title"
            label="Task title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Prepare income certificate"
          />
          <div>
            <label htmlFor="task-desc" className="block text-sm font-medium text-slate-800 mb-1.5">
              Description (optional)
            </label>
            <textarea
              id="task-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              id="task-group"
              label="Checklist group"
              value={form.checklistGroup}
              onChange={(e) => setForm({ ...form, checklistGroup: e.target.value })}
            />
            <Input
              id="task-due"
              label="Due date"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
          <Select
            id="task-priority"
            label="Priority"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>
              {editingTask ? 'Save Changes' : 'Add Item'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete task?"
        description={`Remove "${deleteTarget?.title}" from your checklist?`}
      />
    </div>
  );
};
