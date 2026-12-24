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
} from 'lucide-react';
import { Button, Card } from '../../components/ui';

const MODULES = [
  { icon: UserCheck, title: '1. Accounts & Preferences', desc: 'Secure JWT login, password reset, preferred language (English/Marathi/Hindi), explanation style, and accessibility settings.' },
  { icon: FolderKanban, title: '2. Smart Document Vault', desc: 'Private PDF, JPG, and PNG upload with AI categorization across 7 categories, search, type filtering, metadata editing, and preview.' },
  { icon: BrainCircuit, title: '3. AI Extraction & Verification', desc: 'PDF parsing + Tesseract.js OCR + Gemini structured JSON extraction for fields, dates, amounts, names, and human verification.' },
  { icon: Languages, title: '4. Simplifier & Translator', desc: 'Plain-language summaries, jargon glossary, Marathi/Hindi translation, and an instant paragraph simplifier.' },
  { icon: MessageSquareText, title: '5. RAG AI Document Assistant', desc: 'Ask questions strictly grounded in your uploaded documents with page citations, document scoping, and comparison support.' },
  { icon: ListChecks, title: '6. Action Checklists', desc: 'Automatically turn document obligations and required paperwork into interactive, trackable checklists.' },
  { icon: BellRing, title: '7. Smart Deadline Reminders', desc: 'Scheduled node-cron reminders with customizable intervals (30d, 7d, 1d), recurring rollovers, duplicate prevention, and SMTP email.' },
  { icon: Accessibility, title: '8. Voice & Accessibility', desc: 'Web Speech voice input and text-to-speech playback, adjustable font sizes, high contrast mode, and keyboard-friendly controls.' },
  { icon: LayoutDashboard, title: '9. Personal Dashboard', desc: 'Live category distribution charts, expiry alerts, pending verification prompts, activity history, and unread notifications.' },
];

export const FeaturesPage = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
    <div className="max-w-3xl space-y-3">
      <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
        All 9 LifeEase modules working together
      </h1>
      <p className="text-lg text-slate-600">
        From private upload to OCR, Gemini analysis, RAG answers, checklists, and deadline alerts —
        backed by real APIs and MongoDB persistence.
      </p>
    </div>

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {MODULES.map(({ icon: Icon, title, desc }) => (
        <Card key={title} className="space-y-3">
          <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
        </Card>
      ))}
    </div>

    <div className="flex flex-wrap items-center gap-3 pt-4">
      <Link to="/register">
        <Button size="lg">Create your account</Button>
      </Link>
      <Link to="/login">
        <Button variant="secondary" size="lg">I already have an account</Button>
      </Link>
    </div>
  </div>
);
