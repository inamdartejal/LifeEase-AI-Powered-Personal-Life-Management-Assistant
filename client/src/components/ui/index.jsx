import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) => {
  const variants = {
    primary: 'bg-teal-700 text-white hover:bg-teal-800 border border-transparent shadow-xs',
    secondary: 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50',
    subtle: 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100',
    danger: 'bg-rose-700 text-white hover:bg-rose-800 border border-transparent',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 border border-transparent',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm rounded-lg gap-1.5',
    md: 'px-4 py-2 text-sm rounded-lg gap-2',
    lg: 'px-5 py-2.5 text-base rounded-xl gap-2',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
};

export const Card = ({ children, className = '', padding = 'p-5', ...props }) => (
  <div
    className={`bg-white border border-slate-200 rounded-xl shadow-xs ${padding} ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const Badge = ({ children, tone = 'neutral', className = '' }) => {
  const tones = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    teal: 'bg-teal-50 text-teal-800 border-teal-200',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-rose-50 text-rose-800 border-rose-200',
    indigo: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
};

export const Spinner = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-600" role="status">
    <Loader2 className="h-7 w-7 animate-spin text-teal-700 mb-2" aria-hidden="true" />
    <span className="text-sm">{label}</span>
  </div>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-white border border-dashed border-slate-300 rounded-xl">
    {Icon && (
      <div className="h-12 w-12 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
    )}
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    {description && <p className="text-sm text-slate-600 mt-1 max-w-md">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Input = ({ label, id, error, helper, className = '', ...props }) => (
  <div className="w-full">
    {label && (
      <label htmlFor={id} className="block text-sm font-medium text-slate-800 mb-1.5">
        {label}
      </label>
    )}
    <input
      id={id}
      className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none ${
        error ? 'border-rose-500' : 'border-slate-300'
      } ${className}`}
      {...props}
    />
    {helper && !error && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
    {error && (
      <p className="mt-1 text-xs text-rose-700" role="alert">
        {error}
      </p>
    )}
  </div>
);

export const Select = ({ label, id, error, children, className = '', ...props }) => (
  <div className="w-full">
    {label && (
      <label htmlFor={id} className="block text-sm font-medium text-slate-800 mb-1.5">
        {label}
      </label>
    )}
    <select
      id={id}
      className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none ${
        error ? 'border-rose-500' : 'border-slate-300'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
    {error && (
      <p className="mt-1 text-xs text-rose-700" role="alert">
        {error}
      </p>
    )}
  </div>
);
