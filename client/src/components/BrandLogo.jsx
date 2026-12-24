import { ShieldCheck } from 'lucide-react';

export const BrandLogo = ({ compact = false }) => (
  <div className="inline-flex items-center gap-2.5 select-none">
    <div className="h-9 w-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-xs shrink-0">
      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
    </div>
    {!compact && (
      <div className="leading-tight">
        <span className="font-display font-bold text-lg tracking-tight text-slate-900 block">
          Life<span className="text-teal-700">Ease</span>
        </span>
        <span className="text-[11px] font-medium text-slate-500 block -mt-0.5">
          Document Intelligence
        </span>
      </div>
    )}
  </div>
);
