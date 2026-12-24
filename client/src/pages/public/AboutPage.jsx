import { Link } from 'react-router-dom';
import { Globe2, Shield, Languages, Accessibility, ArrowRight } from 'lucide-react';
import { Button, Card } from '../../components/ui';

export const AboutPage = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
    <div className="space-y-4">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
        <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
        About LifeEase
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
        Everyone deserves to understand the documents that affect their life.
      </h1>
      <p className="text-lg text-slate-600 leading-relaxed max-w-3xl">
        LifeEase is an AI-powered personal document intelligence and accessibility platform created
        to help individuals organize, understand, and act on critical educational, financial,
        vehicle, property, and government paperwork.
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <Card className="space-y-2.5">
        <Languages className="h-6 w-6 text-teal-700" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-slate-900">Bridging Language Gaps</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Users can read summaries, legal terms, and AI answers in English, Marathi (मराठी), or
          Hindi (हिन्दी) — matching their comfort level.
        </p>
      </Card>
      <Card className="space-y-2.5">
        <Accessibility className="h-6 w-6 text-teal-700" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-slate-900">Accessible by Design</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Adjustable font scaling, high-contrast mode, keyboard navigation, voice input, and
          read-aloud synthesis lower barriers for low digital literacy and visual fatigue.
        </p>
      </Card>
      <Card className="space-y-2.5">
        <Shield className="h-6 w-6 text-teal-700" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-slate-900">Privacy &amp; Accuracy First</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Every document is privately scoped to its owner. AI-extracted fields and deadlines are
          clearly marked for user verification before reminders are scheduled.
        </p>
      </Card>
    </div>

    <Card padding="p-8" className="bg-teal-50 border-teal-200 space-y-3">
      <h2 className="text-2xl font-bold text-teal-950">Alignment with UN SDG 10 – Reduced Inequalities</h2>
      <p className="text-teal-900 leading-relaxed">
        Complex administrative language disproportionately disadvantages first-generation students,
        migrant workers, rural families, and older adults. By translating bureaucratic documents
        into plain, actionable guidance with deadline protection, LifeEase promotes equitable access
        to education scholarships, legal rights, insurance benefits, and civic services.
      </p>
      <div className="pt-2">
        <Link to="/register">
          <Button>
            Get Started with LifeEase
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </Card>
  </div>
);
