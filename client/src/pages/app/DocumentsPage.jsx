import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Upload,
  Search,
  FileText,
  Image as ImageIcon,
  Trash2,
  Eye,
  FolderOpen,
  Calendar,
  Loader2,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { DOCUMENT_CATEGORIES, CATEGORY_COLORS } from '../../utils/constants';
import { formatDate, formatFileSize, getExpiryLabel } from '../../utils/formatters';
import { Button, Card, Badge, EmptyState, Input, Select, Spinner } from '../../components/ui';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';

const STATUS_BADGE = {
  uploaded: { label: 'Uploaded', tone: 'neutral' },
  processing: { label: 'Processing', tone: 'indigo' },
  needs_review: { label: 'Needs Review', tone: 'warning' },
  completed: { label: 'Verified', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
};

export const DocumentsPage = () => {
  const toast = useToast();
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [fileType, setFileType] = useState('');
  const [sort, setSort] = useState('newest');

  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [docName, setDocName] = useState('');
  const [docCategory, setDocCategory] = useState('');
  const [docNotes, setDocNotes] = useState('');
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDocuments = useCallback(async () => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (fileType) params.fileType = fileType;
      if (sort) params.sort = sort;
      const { data } = await api.get('/documents', { params });
      setDocuments(data.documents || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, fileType, sort, toast]);

  useEffect(() => {
    const timer = window.setTimeout(loadDocuments, 220);
    return () => window.clearTimeout(timer);
  }, [loadDocuments]);

  // Poll gently while any document is still processing
  useEffect(() => {
    const hasProcessing = documents.some((d) => d.processingStatus === 'processing');
    if (!hasProcessing) return undefined;
    const interval = window.setInterval(loadDocuments, 3500);
    return () => window.clearInterval(interval);
  }, [documents, loadDocuments]);

  const handleFilePick = (file) => {
    if (!file) return;
    const allowedMimes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/pjpeg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
    ];
    const ext = (file.name || '').toLowerCase().match(/\.[^.]+$/)?.[0] || '';
    const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'];
    if (!allowedMimes.includes((file.type || '').toLowerCase()) && !allowedExts.includes(ext)) {
      toast.error('Please upload a PDF, JPG, PNG, WebP, or HEIC photo/document.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast.error('Maximum file size is 20 MB.');
      return;
    }
    setSelectedFile(file);
    if (!docName) {
      setDocName(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a file first.');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (docName.trim()) formData.append('name', docName.trim());
      if (docCategory) formData.append('category', docCategory);
      if (docNotes.trim()) formData.append('notes', docNotes.trim());

      const { data } = await api.post('/documents/upload', formData);
      toast.success('Document uploaded securely! Processing has started.');
      setUploadOpen(false);
      setSelectedFile(null);
      setDocName('');
      setDocCategory('');
      setDocNotes('');
      await loadDocuments();
      if (data.document?._id) {
        navigate(`/app/documents/${data.document._id}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/documents/${deleteTarget._id}`);
      toast.success('Document deleted securely.');
      setDeleteTarget(null);
      await loadDocuments();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/90">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
            Private Vault
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
            My Documents
          </h1>
          <p className="text-sm text-slate-600">
            Secure, private vault for your personal PDFs and scanned images.
          </p>
        </div>
        <Button onClick={() => setUploadOpen(true)}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          Upload Document
        </Button>
      </div>

      {/* Filters — Signature Forest-Teal Vault Toolbar */}
      <div className="relative rounded-2xl bg-teal-900 p-4 shadow-sm ring-1 ring-teal-950/20 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or category..."
              aria-label="Search documents"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#fffefc] border border-teal-700/40 text-slate-900 placeholder:text-slate-400 focus:border-amber-200 focus:ring-2 focus:ring-amber-200/30 focus:outline-none"
            />
          </div>
          <Select
            id="filter-cat"
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {DOCUMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Select
            id="filter-type"
            aria-label="Filter by file type"
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
          >
            <option value="">All file types</option>
            <option value="pdf">PDF documents</option>
            <option value="image">Images (JPG / PNG)</option>
          </Select>
          <Select
            id="filter-sort"
            aria-label="Sort documents"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name (A–Z)</option>
            <option value="expiry">Soonest expiry</option>
          </Select>
        </div>
      </div>

      {/* Document List */}
      {loading ? (
        <Spinner label="Loading your documents..." />
      ) : documents.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={search || category || fileType ? 'No matching documents' : 'Your document vault is empty'}
          description={
            search || category || fileType
              ? 'Try clearing your search or filters.'
              : 'Upload a PDF, JPG, or PNG document to automatically extract information, translate into Marathi or Hindi, and track deadlines.'
          }
          action={
            <Button onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload First Document
            </Button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => {
            const cat = CATEGORY_COLORS[doc.category] || CATEGORY_COLORS.Others;
            const st = STATUS_BADGE[doc.processingStatus] || STATUS_BADGE.uploaded;
            const exp = getExpiryLabel(doc.expiryDate);
            const isPdf = doc.mimeType === 'application/pdf';

            return (
              <div
                key={doc._id}
                className="group relative bg-[#fffefc] border border-slate-200/90 rounded-2xl shadow-xs hover:shadow-md hover:border-slate-300 transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Category top file-folder accent bar */}
                <div
                  aria-hidden="true"
                  className="h-1.5 w-full"
                  style={{ backgroundColor: cat.hex }}
                />

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200/80 text-teal-700 flex items-center justify-center shrink-0">
                          {isPdf ? (
                            <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                          ) : (
                            <ImageIcon className="h-4.5 w-4.5" aria-hidden="true" />
                          )}
                        </div>
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                          {isPdf ? 'PDF' : 'Image'}
                        </span>
                      </div>
                      <Badge tone={st.tone}>
                        {doc.processingStatus === 'processing' && (
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        )}
                        {st.label}
                      </Badge>
                    </div>

                    <div>
                      <Link
                        to={`/app/documents/${doc._id}`}
                        className="font-editorial text-lg font-semibold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-1"
                      >
                        {doc.name}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {formatFileSize(doc.fileSize)} • {formatDate(doc.createdAt)}
                        {doc.subCategory ? ` • ${doc.subCategory}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${cat.bg} ${cat.text} ${cat.border}`}
                      >
                        {doc.category}
                      </span>
                      {exp && (
                        <Badge tone={exp.tone === 'danger' ? 'danger' : exp.tone === 'warning' ? 'warning' : 'neutral'}>
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {exp.label}
                        </Badge>
                      )}
                    </div>

                    {doc.summary?.short && (
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed pt-1">
                        {doc.summary.short}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-dashed border-slate-200">
                    <Link to={`/app/documents/${doc._id}`}>
                      <Button variant="subtle" size="sm">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Open &amp; Verify
                      </Button>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(doc)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                      aria-label={`Delete ${doc.name}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => !uploading && setUploadOpen(false)}
        title="Upload Personal Document"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilePick(e.dataTransfer.files?.[0]);
            }}
            className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center bg-slate-50 hover:border-teal-500 transition-colors"
          >
            <Upload className="h-8 w-8 text-teal-700 mx-auto mb-2" aria-hidden="true" />
            {selectedFile ? (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">{selectedFile.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(selectedFile.size)}</p>
              </div>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-800">
                  Drag and drop your file here, or choose from device
                </p>
                <p className="text-xs text-slate-500 mt-1">PDF, JPG, PNG, WebP, or HEIC phone scan • Max 20 MB</p>
              </>
            )}
            <label className="inline-block mt-3">
              <span className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-sm font-medium text-slate-800 hover:bg-slate-100 cursor-pointer">
                {selectedFile ? 'Change file' : 'Select file or photo'}
              </span>
              <input
                type="file"
                accept="image/*,.pdf,application/pdf,.heic,.heif,.webp"
                className="sr-only"
                onChange={(e) => handleFilePick(e.target.files?.[0])}
              />
            </label>
          </div>

          <Input
            id="upload-name"
            label="Document name"
            value={docName}
            onChange={(e) => setDocName(e.target.value)}
            placeholder="e.g. Car Insurance Policy 2026"
          />

          <Select
            id="upload-category"
            label="Category (optional — AI can auto-detect)"
            value={docCategory}
            onChange={(e) => setDocCategory(e.target.value)}
          >
            <option value="">Let AI categorize automatically</option>
            {DOCUMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>

          <div>
            <label htmlFor="upload-notes" className="block text-sm font-medium text-slate-800 mb-1.5">
              Personal notes (optional)
            </label>
            <textarea
              id="upload-notes"
              rows={2}
              value={docNotes}
              onChange={(e) => setDocNotes(e.target.value)}
              placeholder="Add any context you want to remember..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setUploadOpen(false)} disabled={uploading}>
              Cancel
            </Button>
            <Button type="submit" loading={uploading} disabled={!selectedFile}>
              Upload &amp; Analyze
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete document?"
        description={`This will permanently delete "${deleteTarget?.name}", its saved file, and any linked reminders or tasks.`}
      />
    </div>
  );
};
