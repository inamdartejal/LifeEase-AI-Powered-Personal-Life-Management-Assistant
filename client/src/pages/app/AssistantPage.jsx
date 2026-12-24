import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  Mic,
  MicOff,
  Trash2,
  FileText,
  Sparkles,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useSpeech } from '../../hooks/useSpeech';
import { LANGUAGES } from '../../utils/constants';
import { Button, Card, Badge, Select } from '../../components/ui';
import { ReadAloudButton } from '../../components/VoiceButton';

const EXAMPLE_QUESTIONS = [
  'What is the expiry date of my vehicle insurance?',
  'Which documents are required for my scholarship?',
  'Which of my documents will expire next month?',
  'Compare my uploaded documents and list missing details.',
  'Summarize my latest notice in simple Marathi.',
];

export const AssistantPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const speech = useSpeech();

  const [messages, setMessages] = useState([]);
  const [docs, setDocs] = useState([]);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [language, setLanguage] = useState(user?.preferredLanguage || 'english');
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    Promise.all([api.get('/assistant/history'), api.get('/documents')])
      .then(([histRes, docRes]) => {
        setMessages(histRes.data.messages || []);
        setDocs(docRes.data.documents || []);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const toggleDocScope = (id) => {
    setSelectedDocIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSend = async (customText) => {
    const q = (customText ?? question).trim();
    if (!q || sending) return;
    setQuestion('');
    setSending(true);
    try {
      const { data } = await api.post('/assistant/ask', {
        question: q,
        language,
        documentIds: selectedDocIds,
      });
      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
      if (user?.accessibility?.voiceAutoRead && speech.ttsSupported) {
        speech.speak(data.assistantMessage.content, language);
      }
    } catch (err) {
      toast.error(err.message);
      setQuestion(q);
    } finally {
      setSending(false);
    }
  };

  const handleVoiceToggle = () => {
    if (speech.isListening) {
      speech.stopListening();
    } else {
      speech.startListening({
        language,
        onResult: (transcript) => {
          setQuestion((prev) => (prev ? `${prev} ${transcript}` : transcript));
        },
      });
    }
  };

  const handleClear = async () => {
    try {
      await api.delete('/assistant/history');
      setMessages([]);
      toast.success('Conversation history cleared.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">AI Document Assistant</h1>
          <p className="text-sm text-slate-600 mt-1">
            Ask questions strictly grounded in your uploaded documents with page citations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-40">
            <Select
              id="assistant-lang"
              aria-label="Response language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label} ({l.nativeLabel})
                </option>
              ))}
            </Select>
          </div>
          {messages.length > 0 && (
            <Button variant="secondary" size="sm" onClick={handleClear}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Document Scope Sidebar */}
        <Card className="lg:col-span-3 space-y-3 h-fit">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Document Scope</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedDocIds.length === 0
                ? 'Searching across all your documents'
                : `Focused on ${selectedDocIds.length} selected document${selectedDocIds.length === 1 ? '' : 's'}`}
            </p>
          </div>

          {docs.length === 0 ? (
            <p className="text-xs text-slate-500">
              No documents yet.{' '}
              <Link to="/app/documents" className="text-teal-700 underline">
                Upload one
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
              {docs.map((d) => {
                const checked = selectedDocIds.includes(d._id);
                return (
                  <label
                    key={d._id}
                    className={`flex items-start gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-teal-50 border-teal-300 text-teal-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDocScope(d._id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded text-teal-700 focus:ring-teal-600"
                    />
                    <span className="line-clamp-2 font-medium">{d.name}</span>
                  </label>
                );
              })}
            </div>
          )}

          {selectedDocIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedDocIds([])}
              className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
            >
              Reset to all documents
            </button>
          )}
        </Card>

        {/* Chat Area */}
        <Card padding="p-0" className="lg:col-span-9 flex flex-col min-h-[540px] max-h-[72vh]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {loading ? (
              <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
                <Loader2 className="h-5 w-5 animate-spin mr-2 text-teal-700" />
                Loading conversation...
              </div>
            ) : messages.length === 0 ? (
              <div className="py-10 px-4 text-center space-y-5">
                <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Ask anything about your uploaded documents
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                    LifeEase searches your private documents using RAG and cites exact file names
                    and page numbers.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
                  {EXAMPLE_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="px-3 py-1.5 rounded-full text-xs bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 hover:border-teal-200 text-slate-700 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2.5 ${
                      msg.role === 'user'
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-900'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.content}</p>

                    {msg.role === 'assistant' && (
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {msg.notFoundInDocuments && (
                            <Badge tone="warning">Not found in your documents</Badge>
                          )}
                          {msg.hasGeneralGuidance && (
                            <Badge tone="indigo">Includes general guidance</Badge>
                          )}
                          {msg.retrievalMode && msg.retrievalMode !== 'none' && (
                            <span className="text-[11px] text-slate-500">
                              Retrieval: {msg.retrievalMode.replace('_', ' ')}
                            </span>
                          )}
                          <ReadAloudButton
                            text={msg.content}
                            language={msg.language || language}
                            speech={speech}
                            label="Read aloud"
                          />
                        </div>

                        {msg.sources?.length > 0 && (
                          <div className="pt-2 border-t border-slate-200 space-y-1.5">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Sources
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.sources.map((src, i) => (
                                <Link
                                  key={`${src.documentId}-${i}`}
                                  to={`/app/documents/${src.documentId}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs text-teal-800 hover:border-teal-400"
                                >
                                  <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span className="truncate max-w-[180px]">{src.documentName}</span>
                                  <span className="text-slate-500">p.{src.pageNumber || 1}</span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-600 inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
                  Searching your documents &amp; drafting answer...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {speech.speechError && (
            <div className="mx-4 mb-2 flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{speech.speechError}</span>
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-slate-200 bg-white rounded-b-xl flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                speech.isListening
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
              title={speech.sttSupported ? 'Ask using voice' : 'Voice input unavailable in this browser'}
              aria-label={speech.isListening ? 'Stop voice input' : 'Start voice input'}
            >
              {speech.isListening ? (
                <MicOff className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Mic className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>

            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                speech.isListening
                  ? 'Listening... speak your question'
                  : 'Ask about deadlines, required documents, conditions...'
              }
              aria-label="Ask a question about your documents"
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
            />

            <Button type="submit" disabled={!question.trim() || sending} aria-label="Send question">
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Ask</span>
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
