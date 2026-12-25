import { Link } from 'react-router-dom';
import {
  UserCheck,
  FolderOpen,
  FileSearch,
  Languages,
  MessageSquareText,
  ListChecks,
  BellRing,
  Volume2,
  LayoutDashboard,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../../components/ui';

const FEATURES = [
  {
    icon: FolderOpen,
    title: 'Safe Document Storage',
    desc: 'Keep all your bills, certificates, policies, and IDs neatly sorted into folders — only you can open them.',
    tag: 'Private',
    tone: 'bg-teal-50 border-teal-200 text-teal-700',
    sample: 'PDF • JPG • PNG',
  },
  {
    icon: FileSearch,
    title: 'Instant Summary',
    desc: 'Upload any paper or photo and immediately see a clear description, key names, numbers, and dates.',
    tag: 'Automatic',
    tone: 'bg-amber-50 border-amber-200 text-amber-800',
    sample: 'Works on photos too',
  },
  {
    icon: Languages,
    title: 'Marathi, Hindi & English',
    desc: 'Switch any summary or hard paragraph into your preferred everyday language in one click.',
    tag: '3 Languages',
    tone: 'bg-indigo-50 border-indigo-200 text-indigo-700',
    sample: 'English • मराठी • हिन्दी',
  },
  {
    icon: MessageSquareText,
    title: 'Ask Your Papers',
    desc: 'Have a doubt? Ask a question like "When does this expire?" and get a clear answer from your own files.',
    tag: 'Q&A Helper',
    tone: 'bg-teal-50 border-teal-200 text-teal-700',
    sample: 'Shows the exact page',
  },
  {
    icon: ListChecks,
    title: 'Easy Action Checklists',
    desc: 'Turn long notices into a short to-do list so you know what papers to gather and tick them off as you go.',
    tag: 'Organize',
    tone: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    sample: 'Track your progress',
  },
  {
    icon: BellRing,
    title: 'Timely Reminders',
    desc: 'Never pay a late fee or miss a renewal. Get notified before any due date or expiry date arrives.',
    tag: 'On Time',
    tone: 'bg-rose-50 border-rose-200 text-rose-700',
    sample: '1 month • 1 week • 1 day',
  },
  {
    icon: Volume2,
    title: 'Listen & Speak',
    desc: 'Hear summaries read aloud or speak your question into the mic instead of typing.',
    tag: 'Voice Ready',
    tone: 'bg-amber-50 border-amber-200 text-amber-800',
    sample: 'Easy on the eyes',
  },
  {
    icon: LayoutDashboard,
    title: 'Clear Home Overview',
    desc: 'See all your saved papers, upcoming due dates, and pending tasks on one clean screen.',
    tag: 'Dashboard',
    tone: 'bg-indigo-50 border-indigo-200 text-indigo-700',
    sample: 'Updated live',
  },
  {
    icon: UserCheck,
    title: 'Personal Settings',
    desc: 'Pick your preferred language, choose Day or Night mode, and control which alerts you receive.',
    tag: 'Your Way',
    tone: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    sample: 'Light & Dark mode',
  },
];

export const FeaturesPage = () => (
  <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 space-y-12">
    {/* Visual Full-Width Header */}
    <div className="rounded-3xl bg-teal-900 text-white p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center shadow-lg">
      <div className="lg:col-span-8 space-y-4">
        <span className="inline-block px-3 py-1 rounded-full bg-amber-200/20 border border-amber-200/40 text-amber-200 text-xs font-semibold uppercase tracking-wide">
          All Features
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-tight">
          Everything you need to handle paperwork without stress
        </h1>
        <p className="text-teal-100/90 text-base sm:text-lg max-w-2xl leading-relaxed">
          Built to feel calm and straightforward — upload once, understand clearly, and stay ahead
          of every deadline.
        </p>
      </div>
      <div className="lg:col-span-4 grid grid-cols-2 gap-3 text-center">
        {[
          { num: '9', label: 'Helpful Tools' },
          { num: '3', label: 'Languages' },
          { num: '7', label: 'Smart Folders' },
          { num: '24/7', label: 'Private Access' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-teal-950/45 border border-teal-700/60 p-4"
          >
            <p className="font-editorial text-3xl font-semibold text-amber-200">{item.num}</p>
            <p className="text-xs text-teal-100/90 mt-1">{item.label}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Visual Feature Card Grid */}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {FEATURES.map(({ icon: Icon, title, desc, tag, tone, sample }) => (
        <div
          key={title}
          className="group bg-[#fffefc] border border-slate-200 rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-teal-300 transition-all flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className={`h-12 w-12 rounded-2xl border flex items-center justify-center ${tone}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {tag}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
          </div>
          <div className="pt-3 border-t border-dashed border-slate-200 flex items-center gap-2 text-xs font-medium text-teal-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{sample}</span>
          </div>
        </div>
      ))}
    </div>

    {/* Bottom CTA */}
    <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
      <Link to="/register">
        <Button size="lg">
          Start Free Now
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </Link>
      <Link to="/login">
        <Button variant="secondary" size="lg">
          I already have an account
        </Button>
      </Link>
    </div>
  </div>
);
