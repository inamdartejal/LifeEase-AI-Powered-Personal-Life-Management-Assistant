import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  Trash2,
  AlertTriangle,
  Languages,
  ListChecks,
  FileText,
  Sparkles,
  Plus,
  Loader2,
  Calendar,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useSpeech } from '../../hooks/useSpeech';
import { DOCUMENT_CATEGORIES, LANGUAGES, EXPLANATION_STYLES } from '../../utils/constants';
import { formatDate, formatDateInput, formatFileSize } from '../../utils/formatters';
import { Button, Card, Badge, Spinner, Input, Select } from '../../components/ui';
import { ConfirmDialog } from '../../components/ui/Modal';
import { DocumentPreview } from '../../components/DocumentPreview';
import { ReadAloudButton } from '../../components/VoiceButton';

export const DocumentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const speech = useSpeech();

  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('extract');

  const [fields, setFields] = useState([]);
  const [dates, setDates] = useState([]);
  const [metaName, setMetaName] = useState('');
  const [metaCategory, setMetaCategory] = useState('Others');
  const [metaNotes, setMetaNotes] = useState('');
  const [createReminders, setCreateReminders] = useState(true);

  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [addingTasks, setAddingTasks] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [targetLang, setTargetLang] = useState(user?.preferredLanguage || 'marathi');
  const [targetStyle, setTargetStyle] = useState(user?.explanationStyle || 'simple');

  const hydrate = (d) => {
    setDoc(d);
    setMetaName(d.name || '');
    setMetaCategory(d.category || 'Others');
    setMetaNotes(d.userNotes || '');
    setFields(
      (d.extractedFields || []).map((f) => ({ ...f }))
    );
    setDates(
      (d.importantDates || []).map((dt) => ({
        ...dt,
        date: dt.date ? formatDateInput(dt.date) : '',
      }))
    );
  };

  const fetchDoc = useCallback(async () => {
    try {
      const { data } = await api.get(`/documents/${id}`);
      hydrate(data.document);
    } catch (err) {
      toast.error(err.message);
      navigate('/app/documents');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    fetchDoc();
  }, [fetchDoc]);

  useEffect(() => {
    if (doc?.processingStatus !== 'processing') return undefined;
    const timer = window.setInterval(fetchDoc, 3000);
    return () => window.clearInterval(timer);
  }, [doc?.processingStatus, fetchDoc]);

  const handleSaveMetadata = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(`/documents/${id}`, {
        name: metaName.trim(),
        category: metaCategory,
        userNotes: metaNotes,
        extractedFields: fields,
        importantDates: dates,
      });
      hydrate(data.document);
      toast.success('Document changes saved.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const { data } = await api.post(`/documents/${id}/verify`, {
        category: metaCategory,
        extractedFields: fields,
        importantDates: dates,
        createRemindersForVerifiedDates: createReminders,
      });
      hydrate(data.document);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setVerifying(false);
    }
  };

  const handleReanalyze = async () => {
    setReanalyzing(true);
    try {
      const { data } = await api.post(`/documents/${id}/reanalyze`);
      hydrate(data.document);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReanalyzing(false);
    }
  };

  const handleTranslate = async () => {
    setTranslating(true);
    try {
      const { data } = await api.post(`/documents/${id}/translate`, {
        language: targetLang,
        style: targetStyle,
      });
      hydrate(data.document);
      toast.success(`Generated ${targetLang} explanation!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setTranslating(false);
    }
  };

  const handleGenerateChecklist = async () => {
    setAddingTasks(true);
    try {
      const { data } = await api.post(`/documents/${id}/checklist`, {
        includeRequiredDocuments: true,
      });
      hydrate(data.document);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAddingTasks(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/documents/${id}`);
      toast.success('Document deleted.');
      navigate('/app/documents');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Spinner label="Loading document details..." />;
  if (!doc) return null;

  const translationSlot =
    targetLang === 'marathi' ? 'marathi' : targetLang === 'hindi' ? 'hindi' : 'simpleEnglish';
  const currentTranslation = doc.translations?.[translationSlot];
  const hasSelectedTranslation = Boolean(currentTranslation?.summary);

  // Use the selected language's translated text for both display and Read Aloud
  const bannerSummaryText =
    targetLang === 'english'
      ? currentTranslation?.summary || doc.summary?.simple || doc.summary?.short
      : currentTranslation?.summary || '';
  const bannerSpeakLanguage =
    targetLang === 'english' || currentTranslation?.summary ? targetLang : 'english';

  const handleSelectLanguage = (nextLang) => {
    speech.stopSpeaking();
    setTargetLang(nextLang);
  };

  const tabs = [
    { key: 'extract', label: 'Summary & Details', icon: CheckCircle2 },
    { key: 'summary', label: 'Translate & Listen', icon: Languages },
    { key: 'actions', label: 'To-Do Checklist', icon: ListChecks },
    { key: 'preview', label: 'Original File', icon: FileText },
  ];

  const readableMethod =
    doc.extractionMethod === 'gemini-vision'
      ? 'Visual reading'
      : doc.extractionMethod === 'ocr'
        ? 'Photo reading'
        : doc.extractionMethod === 'pdf-parse'
          ? 'PDF reading'
          : 'Uploaded';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200/90">
        <div className="space-y-2 min-w-0">
          <Link
            to="/app/documents"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to My Documents
          </Link>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 break-words leading-tight">
            {doc.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <Badge tone="teal">{doc.category}</Badge>
            <Badge tone={doc.verificationStatus === 'verified' ? 'success' : 'warning'}>
              {doc.verificationStatus === 'verified' ? 'Verified' : 'Pending verification'}
            </Badge>
            <span>{formatFileSize(doc.fileSize)}</span>
            <span>• {doc.pageCount} page{doc.pageCount === 1 ? '' : 's'}</span>
            <span>• {readableMethod}</span>
            <span>• Uploaded {formatDate(doc.createdAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={handleReanalyze} loading={reanalyzing}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh Summary
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </Button>
        </div>
      </div>

      {/* Live processing status */}
      {doc.processingStatus === 'processing' && (
        <Card className="bg-indigo-50 border-indigo-200 flex items-center gap-3">
          <Loader2 className="h-5 w-5 text-indigo-700 animate-spin shrink-0" />
          <div>
            <p className="text-sm font-semibold text-indigo-950">Processing document...</p>
            <p className="text-xs text-indigo-800">{doc.processingStage}</p>
          </div>
        </Card>
      )}

      {/* Uncertainty / error notes */}
      {(doc.processingError || doc.uncertaintyNotes?.length > 0) && (
        <Card className="bg-amber-50 border-amber-200 space-y-1.5">
          <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Important review notes
          </div>
          {doc.processingError && (
            <p className="text-xs text-rose-800 font-medium">{doc.processingError}</p>
          )}
          <ul className="list-disc list-inside text-xs text-amber-900 space-y-1">
            {doc.uncertaintyNotes?.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </Card>
      )}

      {/* Tabs */}
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80" role="tablist">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeTab === key}
            onClick={() => setActiveTab(key)}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === key
                ? 'bg-[#fffefc] text-teal-900 shadow-xs border border-slate-200/90'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* Instant Document Summary Banner (switches display & read-aloud with chosen language) */}
      {(doc.summary?.short || doc.summary?.simple || currentTranslation?.summary) && (
        <div className="rounded-2xl bg-teal-50 border border-teal-200 border-l-4 border-l-teal-700 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-teal-800">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              What this document is about
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-teal-200 bg-white overflow-hidden text-xs font-medium">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.value}
                    type="button"
                    onClick={() => handleSelectLanguage(l.value)}
                    className={`px-2.5 py-1 transition-colors cursor-pointer ${
                      targetLang === l.value
                        ? 'bg-teal-700 text-white'
                        : 'text-slate-700 hover:bg-teal-50'
                    }`}
                  >
                    {l.nativeLabel}
                  </button>
                ))}
              </div>
              {bannerSummaryText && (
                <ReadAloudButton
                  text={bannerSummaryText}
                  language={bannerSpeakLanguage}
                  speech={speech}
                  label="Listen"
                />
              )}
            </div>
          </div>

          {bannerSummaryText ? (
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
              {bannerSummaryText}
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-700">
                No {targetLang === 'marathi' ? 'Marathi (मराठी)' : 'Hindi (हिन्दी)'} summary yet. Generate it once to read and listen in{' '}
                {targetLang === 'marathi' ? 'Marathi' : 'Hindi'}.
              </p>
              <Button size="sm" onClick={handleTranslate} loading={translating}>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Translate to {targetLang === 'marathi' ? 'Marathi' : 'Hindi'}
              </Button>
            </div>
          )}

          {speech.speechError && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {speech.speechError}
            </p>
          )}
        </div>
      )}

      {/* TAB 1: Summary, Key Details & Saved Dates */}
      {activeTab === 'extract' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Key Details</h2>
                  <p className="text-xs text-slate-500">
                    Important info found in this document — like name, issuer, or ID number. You can edit or add your own notes here.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setFields([
                      ...fields,
                      { key: 'custom_field', label: '', value: '', pageNumber: 1, isUncertain: false },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add detail
                </Button>
              </div>

              {fields.length === 0 ? (
                <p className="text-sm text-slate-500 py-3">
                  No key details saved yet. Click <strong>Refresh Summary</strong> above to read this document automatically, or add a detail manually.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {fields.map((f, idx) => (
                    <div
                      key={idx}
                      className={`grid sm:grid-cols-12 gap-2 p-2.5 rounded-xl border ${
                        f.isUncertain ? 'bg-amber-50/60 border-amber-200' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <input
                        aria-label="Field label"
                        className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                        placeholder="Label"
                        value={f.label}
                        onChange={(e) => {
                          const next = [...fields];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setFields(next);
                        }}
                      />
                      <input
                        aria-label="Field value"
                        className="sm:col-span-6 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                        placeholder="Value"
                        value={f.value}
                        onChange={(e) => {
                          const next = [...fields];
                          next[idx] = { ...next[idx], value: e.target.value, isUncertain: false };
                          setFields(next);
                        }}
                      />
                      <div className="sm:col-span-2 flex items-center justify-between gap-1 px-1">
                        <span className="text-[11px] text-slate-500">p.{f.pageNumber || 1}</span>
                        <button
                          type="button"
                          onClick={() => setFields(fields.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-700 p-1"
                          aria-label="Remove field"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Saved Dates &amp; Reminders</h2>
                  <p className="text-xs text-slate-500">
                    Keep track of issue dates, renewal dates, or deadlines. We only set reminders after you confirm them.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setDates([
                      ...dates,
                      { label: 'Deadline', date: '', type: 'expiry', pageNumber: 1, reminderCreated: false },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add date
                </Button>
              </div>

              {dates.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No dates recorded yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {dates.map((dt, idx) => (
                    <div
                      key={idx}
                      className="grid sm:grid-cols-12 gap-2 p-2.5 rounded-xl border bg-slate-50 border-slate-200 items-center"
                    >
                      <input
                        aria-label="Date label"
                        className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                        placeholder="e.g. Policy Expiry"
                        value={dt.label}
                        onChange={(e) => {
                          const next = [...dates];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setDates(next);
                        }}
                      />
                      <input
                        type="date"
                        aria-label="Date value"
                        className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                        value={dt.date}
                        onChange={(e) => {
                          const next = [...dates];
                          next[idx] = { ...next[idx], date: e.target.value, dateText: e.target.value };
                          setDates(next);
                        }}
                      />
                      <select
                        aria-label="Date type"
                        className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
                        value={dt.type}
                        onChange={(e) => {
                          const next = [...dates];
                          next[idx] = { ...next[idx], type: e.target.value };
                          setDates(next);
                        }}
                      >
                        <option value="expiry">Expiry</option>
                        <option value="deadline">Deadline</option>
                        <option value="due">Due date</option>
                        <option value="start">Start date</option>
                        <option value="issued">Issued date</option>
                        <option value="other">Other</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setDates(dates.filter((_, i) => i !== idx))}
                        className="sm:col-span-1 text-slate-400 hover:text-rose-700 p-1 justify-self-end"
                        aria-label="Remove date"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      {dt.reminderCreated && (
                        <div className="sm:col-span-12 text-[11px] text-emerald-700 flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> Reminder scheduled from this confirmed date.
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <label className="flex items-center gap-2 text-sm text-slate-700 pt-1">
                <input
                  type="checkbox"
                  checked={createReminders}
                  onChange={(e) => setCreateReminders(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Automatically create reminders for verified expiry, deadline, and due dates
              </label>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button onClick={handleVerify} loading={verifying}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Confirm &amp; Verify Document
                </Button>
                <Button variant="secondary" onClick={handleSaveMetadata} loading={saving}>
                  Save Draft Edits
                </Button>
              </div>
            </Card>
          </div>

          {/* Right sidebar: Metadata & Quick Facts */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Document Details</h2>
              <Input
                id="meta-name"
                label="Display name"
                value={metaName}
                onChange={(e) => setMetaName(e.target.value)}
              />
              <Select
                id="meta-category"
                label="Category"
                value={metaCategory}
                onChange={(e) => setMetaCategory(e.target.value)}
              >
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
              <div>
                <label htmlFor="meta-notes" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Notes
                </label>
                <textarea
                  id="meta-notes"
                  rows={3}
                  value={metaNotes}
                  onChange={(e) => setMetaNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
                />
              </div>
              <Button variant="secondary" size="sm" className="w-full" onClick={handleSaveMetadata} loading={saving}>
                Update Metadata
              </Button>
            </Card>

            {(doc.amounts?.length > 0 || doc.names?.length > 0) && (
              <Card className="space-y-3">
                <h2 className="text-base font-semibold text-slate-900">Key Amounts &amp; Names</h2>
                {doc.amounts?.map((a, i) => (
                  <div key={`a-${i}`} className="flex justify-between text-sm gap-2">
                    <span className="text-slate-600">{a.label}</span>
                    <span className="font-semibold text-slate-900">{a.value}</span>
                  </div>
                ))}
                {doc.names?.map((n, i) => (
                  <div key={`n-${i}`} className="flex justify-between text-sm gap-2">
                    <span className="text-slate-600">{n.label}</span>
                    <span className="font-medium text-slate-900 text-right">{n.value}</span>
                  </div>
                ))}
              </Card>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Simplify & Translate */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Summary {targetLang !== 'english' ? `(${targetLang === 'marathi' ? 'मराठी' : 'हिन्दी'})` : ''}
                </h2>
                {bannerSummaryText && (
                  <ReadAloudButton
                    text={bannerSummaryText}
                    language={bannerSpeakLanguage}
                    speech={speech}
                    label="Listen"
                  />
                )}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {bannerSummaryText ||
                  (targetLang === 'english'
                    ? 'No summary generated yet. Click Refresh Summary above.'
                    : `Click "Generate Explanation" below to view and listen in ${
                        targetLang === 'marathi' ? 'Marathi' : 'Hindi'
                      }.`)}
              </p>
            </Card>
            <Card className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Detailed Explanation {targetLang !== 'english' ? `(${targetLang === 'marathi' ? 'मराठी' : 'हिन्दी'})` : ''}
                </h2>
                {(targetLang === 'english'
                  ? currentTranslation?.explanation || doc.summary?.detailed || doc.summary?.short
                  : currentTranslation?.explanation || currentTranslation?.summary) && (
                  <ReadAloudButton
                    text={
                      targetLang === 'english'
                        ? currentTranslation?.explanation || doc.summary?.detailed || doc.summary?.short
                        : currentTranslation?.explanation || currentTranslation?.summary
                    }
                    language={targetLang}
                    speech={speech}
                    label="Listen"
                  />
                )}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {targetLang === 'english'
                  ? currentTranslation?.explanation || doc.summary?.detailed || doc.summary?.short || 'No detailed explanation yet.'
                  : hasSelectedTranslation
                    ? currentTranslation?.explanation || currentTranslation?.summary
                    : `Click "Generate Explanation" below to view and listen in ${
                        targetLang === 'marathi' ? 'Marathi' : 'Hindi'
                      }.`}
              </p>
            </Card>
          </div>

          {/* Multilingual Generator */}
          <Card className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <Select
                  id="tr-lang"
                  label="Translate &amp; explain in"
                  value={targetLang}
                  onChange={(e) => handleSelectLanguage(e.target.value)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label} ({l.nativeLabel})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex-1">
                <Select
                  id="tr-style"
                  label="Explanation style"
                  value={targetStyle}
                  onChange={(e) => setTargetStyle(e.target.value)}
                >
                  {EXPLANATION_STYLES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </Select>
              </div>
              <Button onClick={handleTranslate} loading={translating}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Generate Explanation
              </Button>
            </div>

            {(currentTranslation?.summary || currentTranslation?.explanation || currentTranslation?.keyPoints?.length > 0) && (
              <div className="rounded-xl bg-teal-50 border border-teal-200 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                    {targetLang} explanation
                  </span>
                  <ReadAloudButton
                    text={[currentTranslation.summary, currentTranslation.explanation].filter(Boolean).join('. ')}
                    language={targetLang}
                    speech={speech}
                  />
                </div>
                {currentTranslation.summary && (
                  <p className="text-base font-medium text-teal-950 leading-relaxed">
                    {currentTranslation.summary}
                  </p>
                )}
                {currentTranslation.explanation && (
                  <p className="text-sm text-teal-900 leading-relaxed whitespace-pre-line">
                    {currentTranslation.explanation}
                  </p>
                )}
                {currentTranslation.keyPoints?.length > 0 && (
                  <ul className="list-disc list-inside text-sm text-teal-950 space-y-1">
                    {currentTranslation.keyPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Card>

          {/* Conditions & Glossary */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Important Conditions &amp; Rules</h2>
              {doc.conditions?.length > 0 ? (
                <ul className="list-disc list-inside text-sm text-slate-700 space-y-1.5">
                  {doc.conditions.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">No special conditions extracted.</p>
              )}
            </Card>
            <Card className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Difficult Terms Explained</h2>
              {doc.glossary?.length > 0 ? (
                <dl className="space-y-2.5">
                  {doc.glossary.map((g, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <dt className="text-sm font-semibold text-slate-900">{g.term}</dt>
                      <dd className="text-xs text-slate-600 mt-0.5">{g.simpleExplanation}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm text-slate-500">No jargon terms identified.</p>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: Action Checklist */}
      {activeTab === 'actions' && (
        <Card className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recommended Action Steps</h2>
              <p className="text-xs text-slate-500">
                Document-backed steps are clearly separated from general guidance.
              </p>
            </div>
            <Button onClick={handleGenerateChecklist} loading={addingTasks}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add All to My Checklists
            </Button>
          </div>

          {doc.suggestedActions?.length === 0 && (!doc.requiredDocuments || doc.requiredDocuments.length === 0) ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No action items identified yet. You can add manual tasks anytime in Action Checklists.
            </p>
          ) : (
            <div className="space-y-3">
              {doc.suggestedActions?.map((action, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{action.title}</p>
                      <Badge tone={action.sourceType === 'document' ? 'teal' : 'neutral'}>
                        {action.sourceType === 'document'
                          ? `From document${action.pageNumber ? ` (p.${action.pageNumber})` : ''}`
                          : 'General guidance'}
                      </Badge>
                      {action.addedToChecklist && <Badge tone="success">Added to checklist</Badge>}
                    </div>
                    {action.description && (
                      <p className="text-xs text-slate-600">{action.description}</p>
                    )}
                    {action.dueDate && (
                      <p className="text-xs text-amber-800">Due: {formatDate(action.dueDate)}</p>
                    )}
                  </div>
                </div>
              ))}

              {doc.requiredDocuments?.length > 0 && (
                <div className="pt-3 border-t border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">
                    Required Supporting Documents Mentioned
                  </h3>
                  <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                    {doc.requiredDocuments.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {/* TAB 4: Original Private File & Extracted Text */}
      {activeTab === 'preview' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <Card>
              <DocumentPreview
                documentId={doc._id}
                mimeType={doc.mimeType}
                filename={doc.originalFilename}
              />
            </Card>
          </div>
          <div className="lg:col-span-5">
            <Card className="space-y-3 h-full">
              <h2 className="text-base font-semibold text-slate-900">Extracted Text &amp; Pages</h2>
              <div className="max-h-[540px] overflow-y-auto space-y-3 pr-1">
                {doc.pages?.length > 0 ? (
                  doc.pages.map((p) => (
                    <div key={p.pageNumber} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-semibold text-teal-800 mb-1">
                        Page {p.pageNumber}
                      </p>
                      <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {p.text || '(No text extracted on this page)'}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 whitespace-pre-wrap">
                    {doc.extractedText || 'No text extracted from this document.'}
                  </p>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete document?"
        description={`This permanently removes "${doc.name}", its stored file, and any linked reminders or checklist tasks.`}
      />
    </div>
  );
};
