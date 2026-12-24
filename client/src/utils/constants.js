export const DOCUMENT_CATEGORIES = [
  'Educational',
  'Financial',
  'Government',
  'Personal',
  'Vehicle',
  'Property',
  'Others',
];

export const LANGUAGES = [
  { value: 'english', label: 'English', nativeLabel: 'English', speechCode: 'en-IN' },
  { value: 'marathi', label: 'Marathi', nativeLabel: 'मराठी', speechCode: 'mr-IN' },
  { value: 'hindi', label: 'Hindi', nativeLabel: 'हिन्दी', speechCode: 'hi-IN' },
];

export const EXPLANATION_STYLES = [
  {
    value: 'simple',
    label: 'Simple explanation',
    description: 'Easy everyday words with jargon removed.',
  },
  {
    value: 'short',
    label: 'Short explanation',
    description: 'Brief bullet points and key takeaways only.',
  },
  {
    value: 'detailed',
    label: 'Detailed explanation',
    description: 'Complete breakdown of rules, dates, and conditions.',
  },
];

export const CATEGORY_COLORS = {
  Educational: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', hex: '#3a4580' },
  Financial: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', hex: '#1f6b45' },
  Government: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', hex: '#9f580a' },
  Personal: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', hex: '#24607d' },
  Vehicle: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', hex: '#11574b' },
  Property: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', hex: '#963227' },
  Others: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200', hex: '#6d6357' },
};

export const FONT_SIZE_OPTIONS = [
  { value: 'normal', label: 'Normal', preview: 'A' },
  { value: 'large', label: 'Large', preview: 'A+' },
  { value: 'xlarge', label: 'Extra Large', preview: 'A++' },
];
