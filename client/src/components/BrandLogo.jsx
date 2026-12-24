import { ShieldCheck } from 'lucide-react';

export const BrandLogo = ({ compact = false, tone = 'dark' }) => {
  const light = tone === 'light';
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
          light
            ? 'bg-amber-200/15 text-amber-200 ring-1 ring-amber-200/35'
            : 'bg-teal-700 text-white shadow-sm ring-1 ring-teal-900/15'
        }`}
      >
        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`font-editorial font-semibold text-[1.22rem] tracking-tight block ${
              light ? 'text-white' : 'text-slate-900'
            }`}
          >
            Life<span className={`italic ${light ? 'text-amber-200' : 'text-teal-700'}`}>Ease</span>
          </span>
          <span
            className={`text-[10px] font-medium uppercase tracking-[0.09em] block -mt-0.5 ${
              light ? 'text-teal-200/80' : 'text-slate-500'
            }`}
          >
            Document Intelligence
          </span>
        </div>
      )}
    </div>
  );
};
