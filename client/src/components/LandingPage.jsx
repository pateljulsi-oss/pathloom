import { useState } from 'react';
import { ArrowRight, Compass, Layers, Target, CheckCircle2, ShieldCheck, CloudDownload } from 'lucide-react';

export default function LandingPage({
  onStart,
  hasSavedSession,
  onResume,
  onRestoreByCode,
  restoreError,
  restoring,
}) {
  const [codeInput, setCodeInput] = useState('');

  const handleRestoreSubmit = (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    onRestoreByCode(codeInput.trim());
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-brand-accent">
            <span className="h-2 w-2 rounded-full bg-brand-emerald" />
            Personalised Student Career &amp; Learning Platform
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-brand-dark sm:text-5xl leading-[1.12]">
            Turn career confusion into a{' '}
            <span className="bg-gradient-to-r from-brand-accent to-brand-emerald bg-clip-text text-transparent">
              clear, woven pathway
            </span>
            .
          </h1>

          <p className="max-w-xl text-base sm:text-lg text-slate-600 leading-relaxed">
            Pathloom combines your interests, weekly schedule, and an interactive skill
            assessment to map realistic tech careers, surface exact skill gaps, and build an
            adaptive weekly roadmap tailored around you.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-brand-accent-hover transition cursor-pointer"
            >
              Start Your Assessment
              <ArrowRight className="h-4 w-4" />
            </button>

            {hasSavedSession && (
              <button
                type="button"
                onClick={onResume}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm sm:text-base font-semibold text-brand-dark hover:bg-slate-50 transition cursor-pointer"
              >
                Continue Saved Journey
              </button>
            )}
          </div>

          {/* Restore from Cloud Sync Code */}
          <form onSubmit={handleRestoreSubmit} className="max-w-md pt-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              Already have a Pathloom Cloud Sync Code?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Enter code (e.g., PL-A1B2C3)"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-brand-dark uppercase focus:border-brand-accent focus:outline-none"
              />
              <button
                type="submit"
                disabled={restoring}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                <CloudDownload className="h-3.5 w-3.5 text-brand-accent" />
                {restoring ? 'Loading...' : 'Restore'}
              </button>
            </div>
            {restoreError && <p className="mt-1.5 text-xs font-medium text-amber-700">{restoreError}</p>}
          </form>

          <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-emerald" />
              Skill-verified onboarding
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-emerald" />
              Hours-balanced weekly plans
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-emerald" />
              Cloud-synced progress
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-indigo-950/5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-accent">
                  Live Pathway Preview
                </p>
                <h2 className="text-lg font-bold text-brand-dark">Full Stack Developer</h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                88% Profile Fit
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>Current Readiness</span>
                  <span>62%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100">
                  <div className="h-2.5 w-[62%] rounded-full bg-gradient-to-r from-brand-accent to-brand-emerald" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <p className="text-[11px] font-medium text-slate-500">Weekly Pace</p>
                  <p className="text-base font-bold text-brand-dark">12 hrs / week</p>
                </div>
                <div className="rounded-xl bg-amber-50/70 p-3 border border-amber-100">
                  <p className="text-[11px] font-medium text-amber-800">Top Priority Gap</p>
                  <p className="text-base font-bold text-amber-700">REST APIs &amp; SQL</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-brand-dark p-4 text-white">
              <p className="text-xs font-semibold text-emerald-400">Week 1 Milestone</p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                Build a responsive React component library &amp; deploy your first Express endpoint.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="mb-4 inline-flex rounded-xl bg-indigo-50 p-3 text-brand-accent">
            <Compass className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-brand-dark">1. Explainable Discovery</h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Pair your goals with a multi-level technical check so career matches show exact reasons,
            strengths, and next steps—never vague guesses.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="mb-4 inline-flex rounded-xl bg-amber-50 p-3 text-amber-600">
            <Layers className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-brand-dark">2. Precision Skill-Gap Map</h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Compare where you stand today against real industry role requirements, prioritized by
            High, Medium, and Low urgency.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="mb-4 inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Target className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-brand-dark">3. Adaptive Roadmap &amp; Prep</h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Get a week-by-week schedule fitted to your real study hours, verified free resources,
            hands-on projects, and progress tracking.
          </p>
        </div>
      </div>
    </div>
  );
}