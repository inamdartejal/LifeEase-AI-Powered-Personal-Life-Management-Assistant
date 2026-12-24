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
  FileText,
} from 'lucide-react';
import { Button } from '../../components/ui';

export const LandingPage = () => {
  const journey = [
    { step: '01', icon: Upload, title: 'Upload securely', desc: 'PDF, JPG, or PNG stored privately for your account only.' },
    { step: '02', icon: Sparkles, title: 'Understand with AI', desc: 'Gemini extracts facts, dates, amounts, and plain-language summaries.' },
    { step: '03', icon: CheckCircle2, title: 'Verify & act', desc: 'Confirm extracted dates, build checklists, and track every deadline.' },
  ];

  const impactStats = [
    { value: '3', label: 'Languages', detail: 'English, मराठी & हिन्दी' },
    { value: '7', label: 'Categories', detail: 'Auto-organized vault' },
    { value: '100%', label: 'Private', detail: 'Per-user isolated files' },
  ];

  return (
    <div>
      {/* Editorial Hero with Layered Paper Dossier */}
      <section className="relative bg-[#fffefc] border-b border-slate-200 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-[28rem] w-[28rem] rounded-full bg-amber-100/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-24 h-72 w-72 rounded-full bg-teal-100/40 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-amber-800">
              <span className="h-px w-8 bg-amber-700/60" aria-hidden="true" />
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>UN SDG 10 · Reduced Inequalities</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.7rem] font-semibold tracking-tight text-slate-900 leading-[1.06]">
              Important documents made{' '}
              <span className="text-teal-700 italic font-normal">simple, multilingual,</span>{' '}
              and actionable.
            </h1>

            <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
              LifeEase helps you read, simplify, translate, and manage vehicle insurance,
              scholarships, bills, and government notices — in English, Marathi, or Hindi — without
              missing a single deadline.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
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

            {/* Hairline-divided editorial trust ledger */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 pt-4 border-t border-slate-200/90 text-sm text-slate-700">
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                Private per-user storage
              </span>
              <span className="hidden sm:block h-4 w-px bg-slate-300" aria-hidden="true" />
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <Languages className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                English • मराठी • हिन्दी
              </span>
              <span className="hidden sm:block h-4 w-px bg-slate-300" aria-hidden="true" />
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                Human-verified deadlines
              </span>
            </div>
          </div>

          {/* Tilted Layered Paper Dossier Composition */}
          <div className="lg:col-span-5 relative py-4">
            {/* Back rotated original sheet */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute inset-x-4 top-1 -bottom-1 rounded-2xl bg-[#f2ede3] border border-slate-300/80 -rotate-3 shadow-sm"
            />
            {/* Secondary offset accent sheet */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute inset-x-3 top-2 bottom-0 rounded-2xl bg-teal-50/70 border border-teal-200/80 rotate-2"
            />

            {/* Front active dossier sheet */}
            <div className="relative rounded-2xl border border-slate-200 bg-[#fffefc] p-6 shadow-xl ring-1 ring-slate-900/[0.04] space-y-4">
              <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-600" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                    Illustrative Example · Page 2
                  </span>
                </div>
                <span className="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                  Plain Language
                </span>
              </div>

              <div className="relative bg-slate-50 border border-slate-200 rounded-xl p-4 pl-5 overflow-hidden">
                <span className="absolute inset-y-0 left-0 w-1 bg-slate-300" aria-hidden="true" />
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-500 mb-1">
                  Original Clause
                </p>
                <p className="font-editorial text-[0.98rem] text-slate-800 italic leading-relaxed">
                  “Failure to remit the premium within the stipulated grace period may result in
                  termination of policy benefits.”
                </p>
              </div>

              <div className="relative bg-teal-50/85 border border-teal-200 rounded-xl p-4 pl-5 overflow-hidden">
                <span className="absolute inset-y-0 left-0 w-1 bg-teal-700" aria-hidden="true" />
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-teal-800">
                    LifeEase Simple English
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-800">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Simplified
                  </span>
                </div>
                <p className="text-sm text-teal-950 font-medium leading-relaxed">
                  If you do not pay your insurance premium within the extra time provided, your
                  insurance benefits may stop.
                </p>
              </div>

              <div className="relative bg-amber-50/80 border border-amber-200/90 rounded-xl p-4 pl-5 overflow-hidden">
                <span className="absolute inset-y-0 left-0 w-1 bg-amber-700" aria-hidden="true" />
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-amber-800 mb-1">
                  मराठी (Marathi)
                </p>
                <p className="text-sm text-amber-900 leading-relaxed">
                  दिलेल्या अतिरिक्त वेळेत तुम्ही विम्याचा हप्ता न भरल्यास, तुमचे विमा लाभ बंद होऊ
                  शकतात.
                </p>
              </div>

              {/* Dossier footer strip */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  Vehicle_Insurance_2026.pdf
                </span>
                <span className="font-medium text-teal-800">Ready to verify</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Connected Editorial Timeline — How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-teal-800 mb-2">
              How It Works
            </p>
            <h2 className="font-editorial text-3xl sm:text-[2.4rem] font-semibold text-slate-900 leading-[1.12]">
              One document, from confusion to completed action
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
            Every workflow keeps you in control: AI extracts and simplifies, you verify important
            dates, and LifeEase tracks what comes next.
          </p>
        </div>

        <div className="relative pt-10 grid md:grid-cols-3 gap-10 md:gap-8">
          {/* Connecting dashed editorial rail on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-[3.35rem] left-[10%] right-[10%] border-t border-dashed border-slate-300"
          />

          {journey.map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="relative flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="relative z-10 h-12 w-12 rounded-2xl bg-[#fffefc] border border-slate-300 text-teal-700 shadow-xs flex items-center justify-center">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-editorial text-3xl italic font-medium text-amber-700/75 tabular-nums bg-slate-50 pr-2 relative z-10">
                  {step}
                </span>
              </div>
              <div className="space-y-1.5 pt-1">
                <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-xs">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Asymmetric Bento Grid — Capabilities */}
      <section className="bg-[#f4f0e7]/70 border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-800 mb-2">
              Platform Capabilities
            </p>
            <h2 className="font-editorial text-3xl sm:text-[2.4rem] font-semibold text-slate-900 leading-[1.12]">
              Built for clarity, privacy, and accessibility
            </h2>
            <p className="text-slate-600 mt-3 leading-relaxed">
              Designed for students, families, seniors, and anyone navigating paperwork across
              languages.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {/* Wide Bento Card 1 — Smart Reading & OCR */}
            <div className="lg:col-span-7 bg-[#fffefc] border border-slate-200 rounded-2xl p-7 shadow-xs flex flex-col justify-between gap-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 max-w-md">
                  <div className="h-10 w-10 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center mb-3">
                    <FileSearch className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Smart Reading &amp; OCR</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Extracts text and key fields from digital PDFs and scanned images (JPG/PNG)
                    with page references.
                  </p>
                </div>
              </div>
              {/* Decorative mini extraction strip */}
              <div className="grid sm:grid-cols-3 gap-2.5 pt-4 border-t border-slate-100 text-xs" aria-hidden="true">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2.5">
                  <p className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">Category</p>
                  <p className="font-semibold text-slate-800 mt-0.5">Vehicle Insurance</p>
                </div>
                <div className="rounded-xl bg-amber-50/75 border border-amber-200/80 px-3 py-2.5">
                  <p className="text-[10px] uppercase tracking-wide text-amber-800 font-semibold">Expiry Date</p>
                  <p className="font-semibold text-amber-900 mt-0.5">14 May 2027 · p.1</p>
                </div>
                <div className="rounded-xl bg-teal-50/75 border border-teal-200/80 px-3 py-2.5">
                  <p className="text-[10px] uppercase tracking-wide text-teal-800 font-semibold">Status</p>
                  <p className="font-semibold text-teal-900 mt-0.5">Ready for review</p>
                </div>
              </div>
            </div>

            {/* Compact Bento Card 2 — Multilingual */}
            <div className="lg:col-span-5 bg-[#fffefc] border border-slate-200 rounded-2xl p-7 shadow-xs flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 flex items-center justify-center mb-3">
                  <Languages className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Simple English, Marathi &amp; Hindi
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Translates dense legal or government clauses into clear everyday explanations you
                  actually understand.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100" aria-hidden="true">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                  English
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200">
                  मराठी
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-900 border border-teal-200">
                  हिन्दी
                </span>
              </div>
            </div>

            {/* Compact Bento Card 3 — Action Checklists */}
            <div className="lg:col-span-4 bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center">
                <CheckSquare className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Action Checklists</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Turns scholarship notices, bills, and policies into step-by-step checklists with
                required documents.
              </p>
            </div>

            {/* Compact Bento Card 4 — Reminders */}
            <div className="lg:col-span-4 bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
              <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 flex items-center justify-center">
                <BellRing className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Verified Deadline Reminders</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Confirm extracted dates first, then receive multi-interval alerts (30, 7, 1 day
                before expiry).
              </p>
            </div>

            {/* Compact Bento Card 5 — Voice & Accessibility */}
            <div className="lg:col-span-4 bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-700 flex items-center justify-center">
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Voice &amp; Accessibility Ready</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Read summaries aloud, speak questions in supported browsers, scale text size, and
                toggle high contrast.
              </p>
            </div>

            {/* Wide Bento Card 6 — Private AI Document Assistant */}
            <div className="lg:col-span-12 bg-[#fffefc] border border-slate-200 rounded-2xl p-7 shadow-xs grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-5 space-y-2.5">
                <div className="h-10 w-10 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center mb-3">
                  <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900">
                  Private AI Document Assistant
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Ask questions across your own uploaded files and get cited answers using
                  Retrieval-Augmented Generation.
                </p>
              </div>
              <div className="md:col-span-7 flex flex-col gap-3 w-full" aria-hidden="true">
                <div className="self-end max-w-[85%] rounded-2xl rounded-tr-sm bg-teal-700 text-white px-4 py-2.5 text-xs shadow-xs">
                  When does my vehicle insurance expire?
                </div>
                <div className="self-start w-full rounded-xl rounded-tl-sm bg-slate-50 border border-slate-200 pl-4 pr-4 py-3 text-xs text-slate-700 border-l-[3px] border-l-teal-700">
                  Your policy expires on <span className="font-semibold text-slate-900">14 May 2027</span>.
                  Remember to pay within the grace period to avoid losing coverage.
                  <div className="mt-2 pt-1.5 border-t border-slate-200/80 text-[10.5px] text-teal-800 font-medium">
                    Source: Vehicle_Insurance_2026.pdf · p.2
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Split Editorial SDG 10 Impact Dossier */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="rounded-3xl bg-teal-900 text-white overflow-hidden shadow-lg ring-1 ring-teal-950/30 relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-amber-200/10 blur-3xl"
          />
          <div className="relative grid lg:grid-cols-12">
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-4">
              <div className="inline-flex items-center gap-2.5 text-amber-200 text-xs font-semibold uppercase tracking-[0.12em]">
                <span className="h-px w-6 bg-amber-200/70" aria-hidden="true" />
                <span>Social Impact · SDG 10</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-[1.12]">
                Reducing inequalities caused by complex paperwork
              </h2>
              <p className="text-teal-100/90 leading-relaxed max-w-2xl">
                Millions miss scholarships, insurance renewals, or government entitlements simply
                because notices use dense legal wording or unfamiliar languages. LifeEase bridges
                that gap with plain explanations, Marathi and Hindi translation, voice read-aloud,
                and accessible reading sizes.
              </p>
              <div className="pt-3">
                <Link to="/register">
                  <Button size="lg" className="bg-[#fffefc] text-teal-900 hover:bg-amber-50 shadow-sm">
                    Start Using LifeEase
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 bg-teal-950/40 border-t lg:border-t-0 lg:border-l border-teal-700/60 p-8 sm:p-10 flex flex-col justify-center gap-6">
              {impactStats.map(({ value, label, detail }, idx) => (
                <div
                  key={label}
                  className={`flex items-baseline justify-between gap-4 ${
                    idx !== impactStats.length - 1 ? 'pb-5 border-b border-teal-700/60' : ''
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{label}</p>
                    <p className="text-xs text-teal-200/85 mt-0.5">{detail}</p>
                  </div>
                  <span className="font-editorial text-4xl font-semibold text-amber-200 tabular-nums">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
