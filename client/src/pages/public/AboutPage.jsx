import { Link } from 'react-router-dom';
import {
  Languages,
  ShieldCheck,
  HeartHandshake,
  ArrowRight,
  Clock,
  FileText,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../../components/ui';

export const AboutPage = () => (
  <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 space-y-14">
    {/* Friendly Full-Width Split Hero */}
    <div className="grid lg:grid-cols-12 gap-10 items-center pb-12 border-b border-slate-200">
      <div className="lg:col-span-7 space-y-5">
        <span className="inline-block px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold uppercase tracking-wide">
          About LifeEase
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-slate-900 leading-[1.1]">
          Everyone should be able to understand their own important papers.
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
          Bills, certificates, insurance papers, and official letters can be hard to read.
          LifeEase turns them into short, clear notes in your language so you always know what
          matters and what to do next.
        </p>
        <Link to="/register" className="inline-block pt-1">
          <Button size="lg">
            Try LifeEase Free
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      {/* Simple Visual Story Card */}
      <div className="lg:col-span-5 grid grid-cols-2 gap-4">
        <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 space-y-2 shadow-xs">
          <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-base font-semibold text-slate-900">Less confusion</p>
          <p className="text-xs text-slate-600">Plain words instead of long hard lines.</p>
        </div>
        <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 space-y-2 shadow-xs">
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
            <Languages className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-base font-semibold text-slate-900">Your language</p>
          <p className="text-xs text-slate-600">English, Marathi, and Hindi ready.</p>
        </div>
        <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 space-y-2 shadow-xs">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-base font-semibold text-slate-900">Save time</p>
          <p className="text-xs text-slate-600">Find any saved paper in seconds.</p>
        </div>
        <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-6 space-y-2 shadow-xs">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-base font-semibold text-slate-900">Only yours</p>
          <p className="text-xs text-slate-600">Your files stay safe and private.</p>
        </div>
      </div>
    </div>

    {/* Three Simple Promises */}
    <div className="grid md:grid-cols-3 gap-6">
      <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-7 space-y-3 shadow-xs border-t-4 border-t-teal-700">
        <Languages className="h-6 w-6 text-teal-700" aria-hidden="true" />
        <h2 className="text-xl font-semibold text-slate-900">Easy to understand</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          No confusing words. Every document is explained in everyday English, Marathi (मराठी), or
          Hindi (हिन्दी).
        </p>
      </div>
      <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-7 space-y-3 shadow-xs border-t-4 border-t-amber-600">
        <HeartHandshake className="h-6 w-6 text-amber-800" aria-hidden="true" />
        <h2 className="text-xl font-semibold text-slate-900">Made for everyone</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Helpful for students, parents, elders, and anyone who wants to handle paperwork quickly
          without stress.
        </p>
      </div>
      <div className="bg-[#fffefc] border border-slate-200 rounded-2xl p-7 space-y-3 shadow-xs border-t-4 border-t-emerald-700">
        <ShieldCheck className="h-6 w-6 text-emerald-700" aria-hidden="true" />
        <h2 className="text-xl font-semibold text-slate-900">You stay in control</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Always double-check saved dates and details before setting a reminder. Delete any file
          whenever you want.
        </p>
      </div>
    </div>

    {/* Who Uses It */}
    <div className="rounded-3xl bg-teal-900 text-white p-8 sm:p-12 shadow-lg grid lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7 space-y-4">
        <div className="inline-flex items-center gap-2 text-amber-200 text-xs font-semibold uppercase tracking-wide">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Built for Everyday Life</span>
        </div>
        <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-snug">
          Simple help for real documents you already have
        </h2>
        <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-teal-100">
          {[
            'School & course certificates',
            'Car & bike insurance papers',
            'Electricity & utility bills',
            'Rental & home agreements',
            'Scholarship notices & forms',
            'Personal IDs & receipts',
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-amber-200 shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:col-span-5 flex lg:justify-end">
        <Link to="/register">
          <Button size="lg" className="bg-[#fffefc] text-teal-900 hover:bg-amber-50 shadow-sm">
            Create Free Account
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </div>
  </div>
);
