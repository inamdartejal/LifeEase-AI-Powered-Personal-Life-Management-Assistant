import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileSearch,
  Languages,
  MessageSquareText,
  BellRing,
  CheckSquare,
  ShieldCheck,
  Volume2,
  Globe2,
  Upload,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../../components/ui';

export const LandingPage = () => {
  const capabilities = [
    {
      icon: FileSearch,
      title: 'Smart Reading & OCR',
      desc: 'Extracts text and key fields from digital PDFs and scanned images (JPG/PNG) with page references.',
    },
    {
      icon: Languages,
      title: 'Simple English, Marathi & Hindi',
      desc: 'Translates dense legal or government clauses into clear everyday explanations you actually understand.',
    },
    {
      icon: MessageSquareText,
      title: 'Private AI Document Assistant',
      desc: 'Ask questions across your own uploaded files and get cited answers using Retrieval-Augmented Generation.',
    },
    {
      icon: CheckSquare,
      title: 'Action Checklists',
      desc: 'Turns scholarship notices, bills, and policies into step-by-step checklists with required documents.',
    },
    {
      icon: BellRing,
      title: 'Verified Deadline Reminders',
      desc: 'Confirm extracted dates first, then receive multi-interval alerts (30, 7, 1 day before expiry).',
    },
    {
      icon: Volume2,
      title: 'Voice & Accessibility Ready',
      desc: 'Read summaries aloud, speak questions in supported browsers, scale text size, and toggle high contrast.',
    },
  ];

  const journey = [
    { step: '01', icon: Upload, title: 'Upload securely', desc: 'PDF, JPG, or PNG stored privately for your account only.' },
    { step: '02', icon: Sparkles, title: 'Understand with AI', desc: 'Gemini extracts facts, dates, amounts, and plain-language summaries.' },
    { step: '03', icon: CheckCircle2, title: 'Verify & act', desc: 'Confirm extracted dates, build checklists, and track every deadline.' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-white border-b border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              UN SDG 10 – Reduced Inequalities
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Important documents made{' '}
              <span className="text-teal-700">simple, multilingual,</span> and actionable.
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
              LifeEase helps you read, simplify, translate, and manage vehicle insurance,
              scholarships, bills, and government notices — in English, Marathi, or Hindi — without
              missing a single deadline.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/register">
                <Button size="lg">
                  Create Free Account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="secondary" size="lg">
                  Explore Features
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                Private per-user storage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Languages className="h-4 w-4 text-teal-700" aria-hidden="true" />
                English • मराठी • हिन्दी
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                Human-verified deadlines
              </span>
            </div>
          </div>

          {/* Illustrative example card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Illustrative Example
                </span>
                <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                  Plain Language
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-slate-500 mb-1">Original Clause</p>
                <p className="text-sm text-slate-800 italic">
                  “Failure to remit the premium within the stipulated grace period may result in
                  termination of policy benefits.”
                </p>
              </div>
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-teal-800 mb-1">LifeEase Simple English</p>
                <p className="text-sm text-teal-950 font-medium">
                  If you do not pay your insurance premium within the extra time provided, your
                  insurance benefits may stop.
                </p>
              </div>
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-indigo-800 mb-1">मराठी (Marathi)</p>
                <p className="text-sm text-indigo-950">
                  दिलेल्या अतिरिक्त वेळेत तुम्ही विम्याचा हप्ता न भरल्यास, तुमचे विमा लाभ बंद होऊ
                  शकतात.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-3xl font-bold text-slate-900">
            One document, from confusion to completed action
          </h2>
          <p className="text-slate-600 mt-2">
            Every workflow keeps you in control: AI extracts and simplifies, you verify important
            dates, and LifeEase tracks what comes next.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {journey.map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-sm font-bold text-slate-300 tabular-nums">{step}</span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-3xl font-bold text-slate-900">
              Built for clarity, privacy, and accessibility
            </h2>
            <p className="text-slate-600 mt-2">
              Designed for students, families, seniors, and anyone navigating paperwork across
              languages.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="p-6 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="h-10 w-10 rounded-xl bg-white border border-slate-200 text-teal-700 flex items-center justify-center">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SDG 10 Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-3xl bg-teal-900 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-teal-200 text-sm font-semibold uppercase tracking-wide">
              Social Impact • SDG 10
            </p>
            <h2 className="text-3xl font-bold">
              Reducing inequalities caused by complex paperwork
            </h2>
            <p className="text-teal-100 leading-relaxed">
              Millions miss scholarships, insurance renewals, or government entitlements simply
              because notices use dense legal wording or unfamiliar languages. LifeEase bridges that
              gap with plain explanations, Marathi and Hindi translation, voice read-aloud, and
              accessible reading sizes.
            </p>
          </div>
          <Link to="/register" className="shrink-0">
            <Button size="lg" className="bg-white text-teal-900 hover:bg-teal-50">
              Start Using LifeEase
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};
