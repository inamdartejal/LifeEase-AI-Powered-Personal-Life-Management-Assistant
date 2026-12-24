import { Link } from 'react-router-dom';
import {
  UserCheck,
  FolderKanban,
  BrainCircuit,
  Languages,
  MessageSquareText,
  ListChecks,
  BellRing,
  Accessibility,
  LayoutDashboard,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../../components/ui';

const MODULES = [
  { num: '01', icon: UserCheck, title: 'Accounts & Preferences', desc: 'Secure JWT login, password reset, preferred language (English/Marathi/Hindi), explanation style, and accessibility settings.' },
  { num: '02', icon: FolderKanban, title: 'Smart Document Vault', desc: 'Private PDF, JPG, and PNG upload with AI categorization across 7 categories, search, type filtering, metadata editing, and preview.' },
  { num: '03', icon: BrainCircuit, title: 'AI Extraction & Verification', desc: 'PDF parsing + Tesseract.js OCR + Gemini structured JSON extraction for fields, dates, amounts, names, and human verification.' },
  { num: '04', icon: Languages, title: 'Simplifier & Translator', desc: 'Plain-language summaries, jargon glossary, Marathi/Hindi translation, and an instant paragraph simplifier.' },
  { num: '05', icon: MessageSquareText, title: 'RAG AI Document Assistant', desc: 'Ask questions strictly grounded in your uploaded documents with page citations, document scoping, and comparison support.' },
  { num: '06', icon: ListChecks, title: 'Action Checklists', desc: 'Automatically turn document obligations and required paperwork into interactive, trackable checklists.' },
  { num: '07', icon: BellRing, title: 'Smart Deadline Reminders', desc: 'Scheduled node-cron reminders with customizable intervals (30d, 7d, 1d), recurring rollovers, duplicate prevention, and SMTP email.' },
  { num: '08', icon: Accessibility, title: 'Voice & Accessibility', desc: 'Web Speech voice input and text-to-speech playback, adjustable font sizes, high contrast mode, and keyboard-friendly controls.' },
  { num: '09', icon: LayoutDashboard, title: 'Personal Dashboard', desc: 'Live category distribution charts, expiry alerts, pending verification prompts, activity history, and unread notifications.' },
];

export const FeaturesPage = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
    {/* Editorial Header */}
    <div className="pb-8 border-b border-slate-300/80 space-y-4">
      <div className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-amber-800">
        <span className="h-px w-8 bg-amber-700/60" aria-hidden="true" />
        <span>Platform Architecture</span>
      </div>
      <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-slate-900 tracking-tight leading-[1.08] max-w-3xl">
        All 9 LifeEase modules working together
      </h1>
      <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
        From private upload to OCR, Gemini analysis, RAG answers, checklists, and deadline alerts —
        backed by real APIs and MongoDB persistence.
      </p>
    </div>

    {/* Editorial Ruled Index List */}
    <div className="divide-y divide-slate-200 border-b border-slate-200">
      {MODULES.map(({ num, icon: Icon, title, desc }) => (
        <div
          key={num}
          className="py-6 sm:py-7 grid grid-cols-12 gap-4 sm:gap-6 items-start"
        >
          <div className="col-span-3 sm:col-span-2 flex items-center gap-3">
            <span className="font-editorial text-2xl sm:text-3xl italic text-amber-700/80 tabular-nums">
              {num}
            </span>
            <div className="hidden sm:flex h-9 w-9 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 items-center justify-center shrink-0">
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <div className="col-span-9 sm:col-span-4">
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 tracking-normal">
              {title}
            </h2>
          </div>
          <p className="col-span-12 sm:col-span-6 text-sm text-slate-600 leading-relaxed">
            {desc}
          </p>
        </div>
      ))}
    </div>

    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/register">
          <Button size="lg">
            Create your account
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
        <Link to="/login">
          <Button variant="secondary" size="lg">
            I already have an account
          </Button>
        </Link>
      </div>
    </div>
  </div>
);
