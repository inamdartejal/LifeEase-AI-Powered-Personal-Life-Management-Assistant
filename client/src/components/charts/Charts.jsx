import { CATEGORY_COLORS } from '../../utils/constants';

export const CategoryDonutChart = ({ data = [] }) => {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-xl bg-slate-50/75 border border-dashed border-slate-300/90">
        <div
          aria-hidden="true"
          className="h-16 w-16 rounded-full border-[6px] border-slate-200 border-t-teal-700/60 flex items-center justify-center mb-3"
        >
          <span className="font-editorial text-xl font-semibold text-slate-400">0</span>
        </div>
        <p className="text-sm font-medium text-slate-700">No categories yet</p>
        <p className="text-xs text-slate-500 mt-0.5 max-w-[220px]">
          Upload documents to see category distribution.
        </p>
      </div>
    );
  }

  const size = 160;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Document distribution across ${data.length} categories, ${total} total documents`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#eee8dc"
            strokeWidth={strokeWidth}
          />
          {data.map((item) => {
            const fraction = item.count / total;
            const dashLength = fraction * circumference;
            const dashOffset = -accumulated * circumference;
            accumulated += fraction;
            const color = CATEGORY_COLORS[item.category]?.hex || '#6d6357';
            return (
              <circle
                key={item.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              >
                <title>{`${item.category}: ${item.count}`}</title>
              </circle>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-editorial text-3xl font-semibold text-slate-900 tabular-nums leading-none">{total}</span>
          <span className="text-[11px] uppercase tracking-wider font-medium text-slate-500 mt-1">Docs</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5 text-sm">
        {data.map((item) => {
          const color = CATEGORY_COLORS[item.category]?.hex || '#6d6357';
          const pct = Math.round((item.count / total) * 100);
          return (
            <li key={item.category} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-3 w-3 rounded-sm shrink-0"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                <span className="text-slate-700 truncate">{item.category}</span>
              </div>
              <span className="text-slate-900 font-medium tabular-nums">
                {item.count} <span className="text-slate-500 font-normal">({pct}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export const ProgressBar = ({ completed = 0, total = 0, label = 'Completion progress' }) => {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
        <span>{label}</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {completed}/{total} ({pct}%)
        </span>
      </div>
      <div
        className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className="h-full bg-gradient-to-r from-teal-800 to-teal-600 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
