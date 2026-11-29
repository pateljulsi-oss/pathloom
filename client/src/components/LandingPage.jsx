import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Layers,
  Target,
  CheckCircle2,
  ShieldCheck,
  CloudDownload,
  UserCheck,
  Map,
  LayoutDashboard,
  FolderGit2,
  Rocket,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
  BookOpen,
  TrendingUp,
  Award,
  Clock,
} from 'lucide-react';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Discover Yourself',
    desc: 'Share your education, weekly schedule, and interests—then take a multi-difficulty skill check to verify your real starting baseline.',
    icon: UserCheck,
  },
  {
    step: '02',
    title: 'Identify Skill Gaps',
    desc: 'Compare your verified strengths against industry role expectations, prioritized clearly into High, Medium, and Low urgency.',
    icon: Layers,
  },
  {
    step: '03',
    title: 'Build Your Roadmap',
    desc: 'Receive an hours-balanced weekly plan with verified free resources and mini-projects that adapts whenever your schedule changes.',
    icon: Map,
  },
  {
    step: '04',
    title: 'Track Your Growth',
    desc: 'Log real study sessions, build portfolio projects, practice interview answers, and measure score improvements over time.',
    icon: TrendingUp,
  },
];

const FEATURE_MODULES = [
  {
    id: 'careers',
    title: 'Core Career Discovery',
    desc: 'Evidence-based tech career recommendations explaining why each path matches your interests, existing skills, and next steps.',
    icon: Compass,
    accent: 'bg-indigo-50 text-brand-accent',
  },
  {
    id: 'skill-gap',
    title: 'Skill-Gap Analysis',
    desc: 'Side-by-side comparison of your strengths and missing skills with readiness estimates and prioritized focus areas.',
    icon: Layers,
    accent: 'bg-amber-50 text-amber-600',
  },
  {
    id: 'roadmap',
    title: 'Adaptive Learning Roadmap',
    desc: 'Dynamic week-by-week plans fitted to your weekly hours budget, verified free docs, and preserved milestone progress.',
    icon: Map,
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    id: 'dashboard',
    title: 'Progress Dashboard',
    desc: 'Visual completion ring, domain-wise skill breakdown bars, planned roadmap hours, and your next scheduled milestone.',
    icon: LayoutDashboard,
    accent: 'bg-indigo-50 text-brand-accent',
  },
  {
    id: 'prep',
    title: 'Projects & Career Preparation',
    desc: 'Hands-on portfolio project ideas aligned to your gaps, interactive portfolio checklists, and internship readiness plans.',
    icon: FolderGit2,
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    id: 'launchpad',
    title: 'Opportunity Launchpad',
    desc: 'Honest Resume Studio, interactive Interview Arena with structured feedback, Opportunity Tracker, and Readiness Insights.',
    icon: Rocket,
    accent: 'bg-indigo-50 text-brand-accent',
  },
  {
    id: 'consistency',
    title: 'Learning Consistency Tracker',
    desc: 'Weekly study calendar, session logger, customizable weekly hour targets, analytics charts, and milestone schedule alignment.',
    icon: CalendarCheck,
    accent: 'bg-amber-50 text-amber-600',
  },
];

const JOURNEY_STAGES = [
  { label: 'Initial Assessment', detail: '10-question Beginner–Advanced diagnostic', icon: Award },
  { label: 'Career Matches', detail: 'Explainable role fit & reasoning', icon: Compass },
  { label: 'Skill-Gap Map', detail: 'Strengths vs. prioritized gaps', icon: Layers },
  { label: 'Weekly Roadmap', detail: 'Time-balanced learning plan', icon: Map },
  { label: 'Practical Projects', detail: 'Portfolio builders & deliverables', icon: FolderGit2 },
  { label: 'Activity Tracking', detail: 'Calendar, goals & study analytics', icon: CalendarCheck },
  { label: 'Career Preparation', detail: 'Resume Studio, Interviews & Tracker', icon: Rocket },
];

const WHY_BENEFITS = [
  {
    title: 'Personalized Career Direction',
    desc: 'Tailored guidance built around your actual background and interests instead of generic one-size-fits-all advice.',
  },
  {
    title: 'Skill-Verified Recommendations',
    desc: 'Combines self-selected skills with an interactive technical assessment so your starting point is realistic.',
  },
  {
    title: 'Structured, Hours-Balanced Plans',
    desc: 'Every weekly roadmap scales topics realistically to match the hours per week you can actually commit.',
  },
  {
    title: 'Practical Project Guidance',
    desc: 'Targeted mini-projects and portfolio deliverables chosen specifically to close your missing skill gaps.',
  },
  {
    title: 'Honest Progress Monitoring',
    desc: 'Separates planned roadmap milestones from actual logged study sessions so your consistency metrics stay truthful.',
  },
  {
    title: 'End-to-End Career Support',
    desc: 'Moves smoothly from learning fundamentals to drafting honest resume bullets, mock interviews, and application tracking.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'What is PATHLOOM?',
    a: 'Pathloom ("Your future, woven around you.") is a personalised student career development platform that takes you from career uncertainty to a structured, skill-verified learning roadmap, study consistency tracker, and career preparation workspace.',
  },
  {
    q: 'How does the career assessment work?',
    a: 'Onboarding combines 3 profile steps (education, experience, skills, interests, weekly study hours, and learning preferences) with a 10-question technical quiz spanning Beginner, Intermediate, and Advanced difficulty across 5 core domains.',
  },
  {
    q: 'How are career recommendations generated?',
    a: 'Pathloom sends your profile and domain-level assessment scores to our backend reasoning engine powered by Google Gemini, which returns structured JSON explaining why each career fits, which skills apply, and what to strengthen next.',
  },
  {
    q: 'Can I customize my learning roadmap?',
    a: 'Yes. On the Roadmap page you can update your weekly study hours, target duration, or experience level—or retake the skill assessment—and regenerate your plan while preserving completed milestones.',
  },
  {
    q: 'How is my learning progress saved?',
    a: 'Your progress auto-saves locally in your browser (localStorage) for instant offline-friendly access and syncs to our Supabase PostgreSQL database so nothing is lost on refresh.',
  },
  {
    q: 'What is a Cloud Sync Code?',
    a: 'Once your session saves to the cloud, Pathloom generates a unique Sync Code (such as PL-PC24LB) shown in the navbar. You can enter that code on the Landing Page from any browser or device to restore your profile, roadmap, tracker logs, and launchpad items.',
  },
  {
    q: 'What does Opportunity Launchpad provide?',
    a: 'Opportunity Launchpad includes four integrated tools: Resume Studio (grounded strictly in your real skills and built projects), Interview Arena (practice questions with Gemini feedback), Opportunity Tracker (manual job/internship status log), and Readiness Insights (score progression between initial and latest assessments).',
  },
];

export default function LandingPage({
  onStart,
  hasSavedSession,
  onResume,
  onRestoreByCode,
  restoreError,
  restoring,
  unlockedTabs = [],
  onExploreModule,
}) {
  const [codeInput, setCodeInput] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const handleRestoreSubmit = (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    onRestoreByCode(codeInput.trim());
  };

  return (
    <div>
      {/* SECTION 1 – HERO */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20 animate-fade-up">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-brand-accent">
              <span className="h-2 w-2 rounded-full bg-brand-emerald" />
              Personalised Student Career &amp; Learning Platform
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-[-0.03em] text-brand-dark leading-[1.1]">
              Turn career confusion into a{' '}
              <span className="text-brand-accent">clear, woven pathway</span>.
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
                className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-brand-accent-hover transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
              >
                Start Your Assessment
                <ArrowRight className="h-4 w-4" />
              </button>

              {hasSavedSession && (
                <button
                  type="button"
                  onClick={onResume}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm sm:text-base font-semibold text-brand-dark hover:bg-slate-50 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
                >
                  Continue Saved Journey
                </button>
              )}
            </div>

            <form onSubmit={handleRestoreSubmit} className="max-w-md pt-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                Already have a Pathloom Cloud Sync Code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Enter code (e.g., PL-PC24LB)"
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-brand-dark uppercase focus:border-brand-accent focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={restoring}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                >
                  <CloudDownload className="h-3.5 w-3.5 text-brand-accent" />
                  {restoring ? 'Loading...' : 'Restore'}
                </button>
              </div>
              {restoreError && (
                <p className="mt-1.5 text-xs font-medium text-amber-700">{restoreError}</p>
              )}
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
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-accent">
                    Sample Pathway Preview
                  </p>
                  <h2 className="text-lg font-bold text-brand-dark">Full Stack Developer</h2>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                  Adaptive Plan
                </span>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                    <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3 text-brand-accent" />
                      Weekly Pace
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-brand-dark">Custom Hours / Wk</p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 p-3 border border-amber-100">
                    <p className="text-[11px] font-medium text-amber-800">Priority Focus</p>
                    <p className="mt-0.5 text-sm font-bold text-amber-700">Skill-Gap Driven</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-brand-dark">1. Technical Assessment</span>
                    <span className="text-emerald-700 font-bold">5 Domains</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-brand-dark">2. Verified Free Docs</span>
                    <span className="text-brand-accent font-bold">Official Links</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-brand-dark">3. Consistency Calendar</span>
                    <span className="text-slate-600 font-bold">Cloud Synced</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-brand-dark p-4 text-white">
                <p className="text-xs font-semibold text-emerald-400">Built Around Your Schedule</p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-slate-200">
                  Your roadmap, skill gaps, study logs, and resume preparation stay connected in one
                  workspace.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 – HOW PATHLOOM WORKS */}
      <section id="how-it-works" className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
              How Pathloom Works
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-brand-dark">
              Four structured steps from curiosity to career readiness
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200 bg-brand-bg/50 p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="inline-flex rounded-xl bg-indigo-50 p-2.5 text-brand-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-extrabold text-slate-400">STEP {item.step}</span>
                  </div>
                  <h3 className="text-base font-bold text-brand-dark">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3 – EXPLORE PATHLOOM FEATURES (ALL 7 MODULES) */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
              Explore Pathloom Features
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-brand-dark">
              Seven connected modules built for real student progress
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
            Every card below opens the live module directly once you complete or restore your
            assessment.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_MODULES.map((mod) => {
            const Icon = mod.icon;
            const unlockKey = mod.id === 'consistency' ? 'dashboard' : mod.id;
            const isUnlocked = unlockedTabs.includes(unlockKey);
            return (
              <div
                key={mod.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:border-indigo-200 hover:shadow-md transition"
              >
                <div className="space-y-3">
                  <div className={`inline-flex rounded-xl p-2.5 ${mod.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-brand-dark">{mod.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{mod.desc}</p>
                </div>

                <div className="pt-5">
                  <button
                    type="button"
                    onClick={() => onExploreModule(mod.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent hover:text-brand-accent-hover cursor-pointer"
                  >
                    <span>{isUnlocked ? 'Open Module' : 'Start Assessment to Explore'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 4 – PERSONALIZED LEARNING JOURNEY */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-emerald">
              Connected Learning Loop
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-brand-dark">
              Your personalized journey from assessment to opportunity
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Each stage feeds real data into the next—nothing lives in isolation.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
              {JOURNEY_STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                return (
                  <div
                    key={stage.label}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-brand-bg/60 p-4"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-dark text-xs font-bold text-white">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-brand-dark flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5 text-brand-accent" />
                        {stage.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{stage.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-brand-dark p-6 text-white space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  How Data Flows Through Pathloom
                </span>
                <BookOpen className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-white">1. Verified Baseline:</strong> Your quiz scores and
                  self-selected skills shape career recommendations and readiness scores.
                </p>
                <p>
                  <strong className="text-white">2. Dynamic Roadmapping:</strong> Missing skills
                  populate weekly objectives balanced strictly to your available study hours.
                </p>
                <p>
                  <strong className="text-white">3. Evidence-Backed Launchpad:</strong> Completed
                  milestones, logged study hours, and built projects feed honestly into your Resume
                  Studio and Readiness Insights.
                </p>
              </div>
              <button
                type="button"
                onClick={onStart}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-brand-accent-hover transition cursor-pointer"
              >
                Begin Your Journey
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 – WHY PATHLOOM? */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            Why Pathloom?
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-brand-dark">
            Built for clarity, honesty, and steady execution
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_BENEFITS.map((b) => (
            <div
              key={b.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2"
            >
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-brand-emerald shrink-0" />
                <h3 className="text-sm sm:text-base font-bold text-brand-dark">{b.title}</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6 – FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="border-t border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">FAQ</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-dark">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-brand-bg/40 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-bold text-brand-dark hover:bg-slate-50 transition cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-brand-accent" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200/70 bg-white px-5 py-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7 – FINAL CALL TO ACTION */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="rounded-3xl bg-brand-dark px-6 py-12 sm:px-12 text-center text-white space-y-5 shadow-lg">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Your Future, Woven Around You
          </p>
          <h2 className="mx-auto max-w-2xl text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to build a career roadmap that actually fits your life?
          </h2>
          <p className="mx-auto max-w-xl text-xs sm:text-base text-slate-300">
            Start with a quick profile and 10-question technical check—no account password needed,
            and your progress saves automatically.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-accent-hover transition cursor-pointer"
            >
              Start Your Assessment
              <ArrowRight className="h-4 w-4" />
            </button>
            {hasSavedSession && (
              <button
                type="button"
                onClick={onResume}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition cursor-pointer"
              >
                Continue Saved Journey
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}