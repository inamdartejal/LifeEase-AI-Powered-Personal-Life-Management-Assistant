import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Languages, ArrowRight, FileText } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useSpeech } from '../../hooks/useSpeech';
import { LANGUAGES, EXPLANATION_STYLES } from '../../utils/constants';
import { Button, Card, Badge, Select, Spinner } from '../../components/ui';
import { ReadAloudButton } from '../../components/VoiceButton';

export const AnalysisPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const speech = useSpeech();

  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [passage, setPassage] = useState('');
  const [language, setLanguage] = useState(user?.preferredLanguage || 'english');
  const [style, setStyle] = useState(user?.explanationStyle || 'simple');
  const [explaining, setExplaining] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api
      .get('/documents')
      .then(({ data }) => setDocs(data.documents || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleExplain = async (e) => {
    e.preventDefault();
    if (!passage.trim()) {
      toast.error('Paste a paragraph or legal clause first.');
      return;
    }
    setExplaining(true);
    setResult(null);
    try {
      const { data } = await api.post('/documents/explain-passage', {
        passage: passage.trim(),
        language,
        style,
      });
      setResult(data.result);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200/90 space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
          Simplifier &amp; Translator
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
          AI Document Analysis &amp; Translator
        </h1>
        <p className="text-sm text-slate-600">
          Simplify complicated clauses into everyday English, Marathi (मराठी), or Hindi (हिन्दी).
        </p>
      </div>

      {/* Instant Paragraph Simplifier */}
      <div className="bg-[#fffefc] border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
        <div className="relative bg-teal-900 text-white px-6 py-4 flex items-center gap-3 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="relative h-9 w-9 rounded-xl bg-amber-200/15 border border-amber-200/35 text-amber-200 flex items-center justify-center shrink-0">
            <Languages className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="relative">
            <h2 className="font-editorial text-xl font-semibold text-white leading-tight">
              Instant Paragraph Simplifier
            </h2>
            <p className="text-xs text-teal-100/80">
              Paste any difficult sentence from a notice, agreement, or policy.
            </p>
          </div>
        </div>
        <div className="p-6 space-y-4">

        <form onSubmit={handleExplain} className="space-y-4">
          <textarea
            rows={4}
            value={passage}
            onChange={(e) => setPassage(e.target.value)}
            placeholder='Example: "Failure to remit the premium within the stipulated grace period may result in termination of policy benefits."'
            aria-label="Original paragraph to simplify"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
          />

          <div className="grid sm:grid-cols-3 gap-3 items-end">
            <Select
              id="sim-lang"
              label="Target language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label} ({l.nativeLabel})
                </option>
              ))}
            </Select>
            <Select
              id="sim-style"
              label="Explanation style"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
            >
              {EXPLANATION_STYLES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>
            <Button type="submit" loading={explaining}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Simplify &amp; Translate
            </Button>
          </div>
        </form>

        {result && (
          <div className="rounded-xl bg-teal-50/85 border border-teal-200 border-l-4 border-l-teal-700 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                Simple Explanation ({language})
              </span>
              <ReadAloudButton
                text={`${result.simpleExplanation}. ${result.importantTakeaway || ''}`}
                language={language}
                speech={speech}
              />
            </div>
            <p className="text-base font-medium text-teal-950 leading-relaxed">
              {result.simpleExplanation}
            </p>
            {result.importantTakeaway && (
              <p className="text-sm text-teal-900 bg-white/70 border border-teal-200 rounded-lg p-3">
                <strong>Key takeaway:</strong> {result.importantTakeaway}
              </p>
            )}
            {result.difficultTerms?.length > 0 && (
              <div className="pt-1">
                <p className="text-xs font-semibold text-teal-900 mb-1.5">Terms explained:</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {result.difficultTerms.map((t, i) => (
                    <div key={i} className="bg-white/80 rounded-lg p-2.5 text-xs border border-teal-200">
                      <span className="font-semibold text-slate-900">{t.term}: </span>
                      <span className="text-slate-700">{t.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        </div>
      </div>

      {/* Analyzed Documents Queue */}
      <Card padding="p-6" className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="font-editorial text-xl font-semibold text-slate-900">Your Uploaded Document Analyses</h2>
          <Link to="/app/documents" className="text-xs font-semibold text-teal-700 hover:underline">
            Upload new
          </Link>
        </div>
        {loading ? (
          <Spinner label="Loading documents..." />
        ) : docs.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Upload a document first to inspect its AI summary, glossary, and translations.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {docs.map((d) => (
              <div key={d._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <FileText className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{d.name}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {d.summary?.short || d.processingStage}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone={d.verificationStatus === 'verified' ? 'success' : 'warning'}>
                    {d.verificationStatus === 'verified' ? 'Verified' : 'Review'}
                  </Badge>
                  <Link to={`/app/documents/${d._id}`}>
                    <Button variant="secondary" size="sm">
                      Open
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
