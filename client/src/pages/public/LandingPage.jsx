import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  Languages,
  MessageSquareText,
  BellRing,
  CheckSquare,
  Volume2,
  Upload,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  Mic,
} from 'lucide-react';
import { Button } from '../../components/ui';

export const LandingPage = () => {
  const journey = [
    {
      step: '1',
      icon: Upload,
      title: 'Upload a photo or PDF',
      desc: 'Add any bill, certificate, notice, or insurance paper.',
      accent: 'bg-teal-50 text-teal-700 border-teal-200',
    },
    {
      step: '2',
      icon: Sparkles,
      title: 'Get a clear summary',
      desc: 'Read what it says in easy English, Marathi, or Hindi.',
      accent: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    {
      step: '3',
      icon: CheckCircle2,
      title: 'Never miss a date',
      desc: 'Save checklists and get timely deadline reminders.',
      accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
  ];

  const categories = [
    { emoji: '🎓', name: 'Certificates & School' },
    { emoji: '🚗', name: 'Vehicle Insurance' },
    { emoji: '💡', name: 'Bills & Payments' },
    { emoji: '🏠', name: 'Rent & Property' },
    { emoji: '🏛️', name: 'Government Papers' },
    { emoji: '🪪', name: 'Personal IDs' },
  ];

  return (
    <div className="w-full">
      {/* Full-Width Editorial Hero */}
      <section className="relative bg-[#fffefc] border-b border-slate-200 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-[28rem] w-[28rem] rounded-full bg-amber-100/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-24 h-72 w-72 rounded-full bg-teal-100/40 blur-3xl"
        />

        <div className="relative w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-editorial text-4xl sm:text-5xl xl:text-[3.85rem] font-semibold tracking-tight text-slate-900 leading-[1.06]">
              Important papers made{' '}
              <span className="text-teal-700 italic font-normal">easy to read</span>{' '}
              and remember.
            </h1>

            <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
              Upload any certificate, bill, insurance paper, or notice. LifeEase reads it for you,
              explains it in plain words, translates it to Marathi or Hindi, and reminds you before
              any due date.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/register">
                <Button size="lg">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="secondary" size="lg">
                  See What It Does
                </Button>
              </Link>
            </div>

            {/* Visual document type chips */}
            <div className="flex flex-wrap gap-2 pt-3">
              {categories.map((c) => (
                <span
                  key={c.name}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                >
                  <span aria-hidden="true">{c.emoji}</span>
                  {c.name}
                </span>
              ))}
            </div>
          </div>

          {/* Layered Visual Before → After Example */}
          <div className="lg:col-span-6 relative py-4">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute inset-x-4 top-1 -bottom-1 rounded-2xl bg-[#f2ede3] border border-slate-300/80 -rotate-2 shadow-sm"
            />
            <div className="relative rounded-2xl border border-slate-200 bg-[#fffefc] p-6 sm:p-7 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <FileText className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  Vehicle_Insurance.pdf
                </span>
                <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Easy Summary
                </span>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 pl-5 border-l-4 border-l-slate-400">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                  Original hard wording
                </p>
                <p className="font-editorial text-sm sm:text-base text-slate-800 italic">
                  “Failure to remit the premium within the stipulated grace period may result in
                  termination of policy benefits.”
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 space-y-1">
                  <p className="text-[11px] font-semibold text-teal-800 uppercase tracking-wide">
                    English
                  </p>
                  <p className="text-sm text-teal-950 font-medium leading-relaxed">
                    Pay your insurance bill on time, or your insurance cover will stop.
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-1">
                  <p className="text-[11px] font-semibold text-amber-800 uppercase tracking-wide">
                    मराठी
                  </p>
                  <p className="text-sm text-amber-900 leading-relaxed">
                    विम्याचा हप्ता वेळेवर भरा, नाहीतर तुमचे विमा लाभ बंद होतील.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                <span className="inline-flex items-center gap-1.5 text-amber-800 font-medium">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Due date spotted: 14 May 2027
                </span>
                <span className="inline-flex items-center gap-1.5 text-teal-800 font-medium">
                  <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                  Reminder ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual 3-Step Flow */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-teal-700">
            How It Works
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900">
            3 easy steps for every document
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 relative">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-14 left-[18%] right-[18%] border-t-2 border-dashed border-slate-300"
          />
          {journey.map(({ step, icon: Icon, title, desc, accent }) => (
            <div
              key={step}
              className="relative bg-[#fffefc] border border-slate-200 rounded-2xl p-7 text-center shadow-xs space-y-4"
            >
              <div className={`relative z-10 h-16 w-16 mx-auto rounded-2xl border flex items-center justify-center ${accent}`}>
                <Icon className="h-7 w-7" aria-hidden="true" />
              </div>
              <span className="inline-block px-2.5 py-0.5 text-xs font-bold rounded-full bg-slate-100 text-slate-700">
                Step {step}
              </span>
              <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Feature Showcase (Replaces Image 3 — super clear & graphical) */}
      <section className="bg-[#f4f0e7]/70 border-y border-slate-200 py-16">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-800">
                Everything In One Place
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900">
                What LifeEase helps you do
              </h2>
            </div>
            <Link to="/features">
              <Button variant="secondary" size="sm">
                View all features
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1: Read & Understand */}
            <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="h-11 w-11 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Reads Any Paper</h3>
                <p className="text-sm text-slate-600">
                  Upload a PDF or photo. We pull out the name, dates, amounts, and give you a short summary.
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs" aria-hidden="true">
                <div className="flex justify-between"><span className="text-slate-500">Type</span><span className="font-semibold text-slate-900">Course Certificate</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Issued</span><span className="font-semibold text-slate-900">28 Sep 2026</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Folder</span><span className="font-semibold text-teal-700">Educational</span></div>
              </div>
            </div>

            {/* Card 2: Translate */}
            <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="h-11 w-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center">
                  <Languages className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Your Own Language</h3>
                <p className="text-sm text-slate-600">
                  Read and listen to any document in everyday English, Marathi, or Hindi.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold" aria-hidden="true">
                <div className="py-2.5 rounded-xl bg-slate-100 text-slate-800 border border-slate-200">English</div>
                <div className="py-2.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">मराठी</div>
                <div className="py-2.5 rounded-xl bg-teal-50 text-teal-900 border border-teal-200">हिन्दी</div>
              </div>
            </div>

            {/* Card 3: Ask Questions */}
            <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="h-11 w-11 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center">
                  <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Ask Any Question</h3>
                <p className="text-sm text-slate-600">
                  Type or speak a question and get a direct answer from your saved papers.
                </p>
              </div>
              <div className="space-y-2 text-xs" aria-hidden="true">
                <div className="ml-auto w-fit px-3 py-1.5 rounded-xl bg-teal-700 text-white">When is it due?</div>
                <div className="w-fit px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 border border-slate-200">Due on 14 May 2027 (Page 2)</div>
              </div>
            </div>

            {/* Card 4: Checklists */}
            <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="h-11 w-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                  <CheckSquare className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Step-by-Step Checklists</h3>
                <p className="text-sm text-slate-600">
                  Know exactly what to do next and tick off each step as you finish it.
                </p>
              </div>
              <div className="space-y-1.5 text-xs" aria-hidden="true">
                <div className="flex items-center gap-2 text-emerald-700"><CheckCircle2 className="h-4 w-4" /><span className="line-through">Keep marksheet ready</span></div>
                <div className="flex items-center gap-2 text-slate-700"><span className="h-4 w-4 rounded border border-slate-300 inline-block" /><span>Submit form online</span></div>
              </div>
            </div>

            {/* Card 5: Reminders */}
            <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="h-11 w-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center">
                  <BellRing className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Deadline Reminders</h3>
                <p className="text-sm text-slate-600">
                  Get friendly alerts before bills, renewals, or applications are due.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs" aria-hidden="true">
                <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-medium">1 month before</span>
                <span className="px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-900 font-medium">1 week before</span>
                <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-900 font-medium">1 day</span>
              </div>
            </div>

            {/* Card 6: Voice & Safe Storage */}
            <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="h-11 w-11 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Listen &amp; Speak</h3>
                <p className="text-sm text-slate-600">
                  Prefer listening over reading? Hear any summary read aloud or speak your question.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-700" aria-hidden="true">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 font-medium">
                  <Mic className="h-3.5 w-3.5 text-teal-700" /> Voice ask
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 font-medium">
                  <Volume2 className="h-3.5 w-3.5 text-teal-700" /> Read aloud
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Friendly CTA Banner */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16">
        <div className="rounded-3xl bg-teal-900 text-white p-8 sm:p-12 shadow-lg grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-amber-200 text-xs font-semibold uppercase tracking-wide">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Your papers stay private</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight">
              Stop guessing what your papers say.
            </h2>
            <p className="text-teal-100/90 text-base max-w-2xl leading-relaxed">
              Only you can see your uploaded files. Start for free in less than a minute and keep
              all your family's important papers organized in one calm place.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link to="/register">
              <Button size="lg" className="bg-[#fffefc] text-teal-900 hover:bg-amber-50 shadow-sm">
                Create Free Account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
