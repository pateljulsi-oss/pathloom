import { ExternalLink } from 'lucide-react';
import { PathloomLogo } from './Navbar';

const MODULE_LINKS = [
  { label: 'Career Discovery', view: 'careers' },
  { label: 'Skill-Gap Analysis', view: 'skill-gap' },
  { label: 'Adaptive Roadmap', view: 'roadmap' },
  { label: 'Progress Dashboard', view: 'dashboard' },
  { label: 'Projects & Career Prep', view: 'prep' },
  { label: 'Opportunity Launchpad', view: 'launchpad' },
  { label: 'Consistency Tracker', view: 'consistency' },
];

export default function Footer({ onNavigate, onExploreModule, onNavigateToSection }) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent rounded-lg"
            >
              <PathloomLogo />
            </button>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xs">
              A personalised student career development platform uniting skill assessments,
              explainable career paths, adaptive roadmaps, and study consistency tracking.
            </p>
            <a
              href="https://github.com/pateljulsi-oss/pathloom"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand-dark hover:bg-slate-50 transition"
            >
              <span>View Source on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 text-brand-accent" />
            </a>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark">
              Navigation
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('landing')}
                  className="hover:text-brand-accent transition cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('onboarding')}
                  className="hover:text-brand-accent transition cursor-pointer"
                >
                  Start Assessment
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToSection('how-it-works')}
                  className="hover:text-brand-accent transition cursor-pointer"
                >
                  How Pathloom Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToSection('features')}
                  className="hover:text-brand-accent transition cursor-pointer"
                >
                  Explore Features
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToSection('faq')}
                  className="hover:text-brand-accent transition cursor-pointer"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark">
              Platform Modules
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
              {MODULE_LINKS.map((item) => (
                <li key={item.view}>
                  <button
                    type="button"
                    onClick={() => onExploreModule(item.view)}
                    className="hover:text-brand-accent transition cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark">
              Technology
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Built with React, Tailwind CSS, Node.js, Express, Google Gemini API &amp; Supabase
              PostgreSQL.
            </p>
            <p className="text-[11px] text-slate-500">
              Guidance is evidence-based and personalised, never claiming guaranteed job outcomes.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Pathloom. Your future, woven around you.</p>
          <p>Open Source under the MIT License</p>
        </div>
      </div>
    </footer>
  );
}