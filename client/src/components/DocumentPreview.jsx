import { useEffect, useState } from 'react';
import { FileText, Download, AlertCircle, Loader2 } from 'lucide-react';
import { fetchAuthenticatedFileUrl } from '../services/api';
import { Button } from './ui';

export const DocumentPreview = ({ documentId, mimeType, filename }) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let objectUrl = null;
    setLoading(true);
    setError('');

    fetchAuthenticatedFileUrl(documentId)
      .then(({ url }) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setBlobUrl(url);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load private document preview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [documentId]);

  const handleDownload = () => {
    if (!blobUrl) return;
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename || 'document';
    link.click();
  };

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center bg-slate-50 rounded-xl border border-slate-200 text-slate-600">
        <Loader2 className="h-6 w-6 animate-spin text-teal-700 mb-2" />
        <span className="text-sm">Loading encrypted document preview...</span>
      </div>
    );
  }

  if (error || !blobUrl) {
    return (
      <div className="h-72 flex flex-col items-center justify-center bg-rose-50 rounded-xl border border-rose-200 text-rose-800 p-6 text-center">
        <AlertCircle className="h-7 w-7 mb-2" />
        <p className="text-sm font-medium">{error || 'Preview unavailable.'}</p>
      </div>
    );
  }

  const isPdf = mimeType === 'application/pdf';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-slate-600 min-w-0">
          <FileText className="h-4 w-4 text-teal-700 shrink-0" />
          <span className="truncate">{filename}</span>
        </div>
        <Button variant="secondary" size="sm" onClick={handleDownload}>
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>

      <div className="bg-slate-100 border border-slate-200 rounded-xl overflow-hidden">
        {isPdf ? (
          <iframe
            src={blobUrl}
            title={`Preview of ${filename}`}
            className="w-full h-[540px] bg-white"
          />
        ) : (
          <div className="flex items-center justify-center p-4 bg-slate-50">
            <img
              src={blobUrl}
              alt={`Uploaded document: ${filename}`}
              className="max-h-[540px] w-auto rounded-lg shadow-xs object-contain"
            />
          </div>
        )}
      </div>
    </div>
  );
};
