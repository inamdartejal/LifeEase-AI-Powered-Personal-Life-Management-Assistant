import { ShieldCheck, Languages, CheckCircle2, Globe2 } from 'lucide-react';

/**
 * Pure presentational split-screen layout shell for auth pages.
 * Renders no logic, state, or interactive elements of its own.
 */
export const AuthShell = ({ title, subtitle, children, wide = false }) => (
  <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-12">
    {/* Left Editorial Panel */}
    <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 bg-teal-900 text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-amber-200/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-20 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl"
      />
      {/* Subtle architectural line motif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      <div className="relative space-y-6">
        <div className="inline-flex items-center gap-2.5 text-amber-200 text-xs font-semibold uppercase tracking-[0.12em]">
          <span className="h-px w-6 bg-amber-200/70" aria-hidden="true" />
          <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>UN SDG 10 · Reduced Inequalities</span>
        </div>

        <h2 className="font-editorial text-3xl xl:text-4xl font-semibold leading-[1.12] text-white">
          Your personal paperwork, <span className="italic text-amber-200 font-normal">made clear</span> in your language.
        </h2>

        <p className="text-sm text-teal-100/90 leading-relaxed max-w-sm">
          Organize essential PDFs and scans privately, verify extracted deadlines, and understand
          every clause in English, Marathi, or Hindi.
        </p>
      </div>

      {/* Miniature paper preview motif */}
      <div className="relative space-y-5 pt-8">
        <div className="rounded-2xl bg-teal-950/45 border border-teal-700/60 p-5 space-y-3 backdrop-blur-xs">
          <div className="flex items-center justify-between text-[10.5px] uppercase tracking-wider text-teal-200/80 font-semibold">
            <span>Plain Language Preview</span>
            <span className="text-amber-200">मराठी</span>
          </div>
          <p className="font-editorial italic text-sm text-white/95 leading-relaxed">
            “दिलेल्या अतिरिक्त वेळेत तुम्ही विम्याचा हप्ता न भरल्यास, तुमचे विमा लाभ बंद होऊ शकतात.”
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-teal-100/85 border-t border-teal-700/60 pt-5">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
            Private vault
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Languages className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
            3 languages
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
            Verified dates
          </span>
        </div>
      </div>
    </div>

    {/* Right Ivory Form Column */}
    <div className="lg:col-span-7 xl:col-span-7 flex items-center justify-center px-5 sm:px-10 py-12 lg:py-16 bg-slate-50">
      <div className={`w-full ${wide ? 'max-w-lg' : 'max-w-md'} space-y-7`}>
        {/* Compact mobile editorial accent */}
        <div className="lg:hidden inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
          <span className="h-px w-5 bg-amber-700/60" aria-hidden="true" />
          <span>LifeEase Document Intelligence</span>
        </div>

        <div className="space-y-2 pb-5 border-b border-slate-200/90">
          <h1 className="font-editorial text-3xl sm:text-[2.15rem] font-semibold text-slate-900 leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-slate-600 leading-relaxed">{subtitle}</p>
          )}
        </div>

        {children}
      </div>
    </div>
  </div>
);
