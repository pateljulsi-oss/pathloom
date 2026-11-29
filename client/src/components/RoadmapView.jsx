import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  RefreshCw,
  Sliders,
  BookOpen,
  Code2,
  Flag,
  ArrowRight,
} from 'lucide-react';

export default function RoadmapView({
  profile,
  selectedCareer,
  roadmap,
  completedWeeks,
  loading,
  error,
  onToggleWeek,
  onAdaptRoadmap,
  onRetakeQuiz,
  onGoToDashboard,
}) {
  const [hours, setHours] = useState(profile.availableHoursPerWeek);
  const [weeksCount, setWeeksCount] = useState(profile.targetWeeks);
  const [expLevel, setExpLevel] = useState(profile.experienceLevel);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-brand-accent" />
        <h2 className="text-xl font-bold text-brand-dark">
          Building your {weeksCount}-week adaptive roadmap...
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Balancing weekly study topics to fit {hours} hrs/week and matching verified free learning
          resources.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center space-y-4">
          <h3 className="text-lg font-bold text-brand-dark">Roadmap Generation Error</h3>
          <p className="text-sm text-slate-700">{error}</p>
          <button
            type="button"
            onClick={() => onAdaptRoadmap(hours, weeksCount, expLevel)}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Roadmap
          </button>
        </div>
      </div>
    );
  }

  if (!roadmap) return null;

  const totalWeeks = roadmap.weeks?.length || 0;
  const doneCount = completedWeeks.filter((w) => w <= totalWeeks).length;
  const progressPct = totalWeeks > 0 ? Math.round((doneCount / totalWeeks) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            Stage 3 · Personalised Learning Roadmap
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-brand-dark">
            {roadmap.careerGoal || selectedCareer} Pathway
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {roadmap.adaptationNote}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToDashboard}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-dark px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          Open Progress Dashboard
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Live Adaptability Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-brand-accent" />
            <h2 className="text-sm font-bold text-brand-dark">
              Adapt Your Plan Anytime (Preserves Completed Milestones)
            </h2>
          </div>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
            {doneCount} / {totalWeeks} Weeks Completed ({progressPct}%)
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Hours / Week ({hours} hrs)
            </label>
            <input
              type="range"
              min="4"
              max="40"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full accent-brand-accent cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Duration ({weeksCount} weeks)
            </label>
            <input
              type="range"
              min="4"
              max="16"
              value={weeksCount}
              onChange={(e) => setWeeksCount(Number(e.target.value))}
              className="w-full accent-brand-emerald cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Current Skill Level
            </label>
            <select
              value={expLevel}
              onChange={(e) => setExpLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-brand-dark"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onAdaptRoadmap(hours, weeksCount, expLevel)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-accent px-3 py-2 text-xs font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Adapt Plan
            </button>
            <button
              type="button"
              onClick={onRetakeQuiz}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Retake Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Weekly Timeline */}
      <div className="space-y-5">
        {(roadmap.weeks || []).map((week) => {
          const isDone = completedWeeks.includes(week.weekNumber);
          return (
            <div
              key={week.weekNumber}
              className={`rounded-2xl border bg-white p-6 transition ${
                isDone
                  ? 'border-emerald-300 bg-emerald-50/20'
                  : 'border-slate-200 shadow-xs'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-brand-dark px-2.5 py-1 text-xs font-bold text-white">
                      Week {week.weekNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-brand-accent">
                      <Clock className="h-3.5 w-3.5" />
                      {week.totalHours} hrs total
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-brand-dark pt-1">{week.theme}</h3>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleWeek(week.weekNumber)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-accent'
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Milestone Completed
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4" />
                      Mark Week Complete
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 grid gap-6 lg:grid-cols-3">
                {/* Objectives & Topics */}
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Learning Objectives
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                      {(week.learningObjectives || []).map((obj) => (
                        <li key={obj}>{obj}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Time-Balanced Topics
                    </p>
                    <div className="space-y-1.5">
                      {(week.topicsToStudy || []).map((t) => (
                        <div
                          key={t.topic}
                          className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                        >
                          <span className="font-medium text-brand-dark">{t.topic}</span>
                          <span className="font-bold text-brand-accent">{t.hours}h</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Practical Exercises & Resources */}
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                      <Code2 className="h-3.5 w-3.5 text-brand-accent" />
                      Practical Exercises
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                      {(week.practicalExercises || []).map((ex) => (
                        <li key={ex}>{ex}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-brand-emerald" />
                      Verified Free Resources
                    </p>
                    <div className="space-y-2">
                      {(week.learningResources || []).map((res) => (
                        <a
                          key={res.url + res.title}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs hover:border-brand-accent hover:bg-indigo-50/40 transition"
                        >
                          <div>
                            <p className="font-semibold text-brand-dark">{res.title}</p>
                            <p className="text-[11px] text-slate-500">{res.type} · Free</p>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mini Project & Milestone */}
                <div className="space-y-3">
                  <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-4">
                    <p className="text-xs font-bold text-brand-accent mb-1">Mini Project</p>
                    <p className="text-xs sm:text-sm text-brand-dark leading-relaxed">
                      {week.miniProject}
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                    <p className="text-xs font-bold text-emerald-700 mb-1 flex items-center gap-1">
                      <Flag className="h-3.5 w-3.5" />
                      Week Milestone
                    </p>
                    <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                      {week.milestone}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}