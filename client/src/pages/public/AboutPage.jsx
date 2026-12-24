import { Link } from 'react-router-dom';
import { Globe2, Shield, Languages, Accessibility, ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui';

export const AboutPage = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
    {/* Editorial Split Hero */}
    <div className="grid lg:grid-cols-12 gap-8 pb-10 border-b border-slate-300/80 items-end">
      <div className="lg:col-span-8 space-y-4">
        <div className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-amber-800">
          <span className="h-px w-8 bg-amber-700/60" aria-hidden="true" />
          <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>About LifeEase</span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-slate-900 tracking-tight leading-[1.08]">
          Everyone deserves to understand the documents that affect their life.
        </h1>
      </div>
      <div className="lg:col-span-4">
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          LifeEase is an AI-powered personal document intelligence and accessibility platform created
          to help individuals organize, understand, and act on critical educational, financial,
          vehicle, property, and government paperwork.
        </p>
      </div>
    </div>

    {/* Ruled Three Pillars (no boxy borders) */}
    <div className="grid md:grid-cols-3 gap-8">
      <div className="space-y-3 pt-5 border-t-2 border-teal-700">
        <Languages className="h-5 w-5 text-teal-700" aria-hidden="true" />
        <h2 className="font-display text-lg font-semibold text-slate-900 tracking-normal">
          Bridging Language Gaps
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Users can read summaries, legal terms, and AI answers in English, Marathi (मराठी), or
          Hindi (हिन्दी) — matching their comfort level.
        </p>
      </div>
      <div className="space-y-3 pt-5 border-t-2 border-amber-700">
        <Accessibility className="h-5 w-5 text-amber-800" aria-hidden="true" />
        <h2 className="font-display text-lg font-semibold text-slate-900 tracking-normal">
          Accessible by Design
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Adjustable font scaling, high-contrast mode, keyboard navigation, voice input, and
          read-aloud synthesis lower barriers for low digital literacy and visual fatigue.
        </p>
      </div>
      <div className="space-y-3 pt-5 border-t-2 border-slate-700">
        <Shield className="h-5 w-5 text-slate-800" aria-hidden="true" />
        <h2 className="font-display text-lg font-semibold text-slate-900 tracking-normal">
          Privacy &amp; Accuracy First
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Every document is privately scoped to its owner. AI-extracted fields and deadlines are
          clearly marked for user verification before reminders are scheduled.
        </p>
      </div>
    </div>

    {/* Editorial SDG 10 Pull-Quote Dossier */}
    <div className="rounded-3xl bg-teal-900 text-white p-8 sm:p-12 shadow-lg ring-1 ring-teal-950/30 grid lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-8 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-200">
          UN SDG 10 · Reduced Inequalities
        </p>
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-snug">
          Alignment with UN SDG 10 – Reduced Inequalities
        </h2>
        <p className="text-teal-100/90 leading-relaxed">
          Complex administrative language disproportionately disadvantages first-generation students,
          migrant workers, rural families, and older adults. By translating bureaucratic documents
          into plain, actionable guidance with deadline protection, LifeEase promotes equitable
          access to education scholarships, legal rights, insurance benefits, and civic services.
        </p>
      </div>
      <div className="lg:col-span-4 flex lg:justify-end">
        <Link to="/register">
          <Button size="lg" className="bg-[#fffefc] text-teal-900 hover:bg-amber-50 shadow-sm">
            Get Started with LifeEase
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </div>
  </div>
);
