import {
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  ArrowRight,
  Calendar,
  BookOpen,
} from 'lucide-react';
import LearningConsistencyTracker from './LearningConsistencyTracker';

export default function DashboardView({
  profile,
  assessment,
  selectedCareer,
  skillGap,
  roadmap,
  completedWeeks,
  studySessions = [],
  weeklyStudyGoal,
  roadmapStartDate,
  consistencySyncStatus,
  consistencySyncError,
  onSaveStudySession,
  onDeleteStudySession,
  onUpdateGoalAndStartDate,
  onRetryConsistencySync,
  onToggleWeek,
  onGoToRoadmap,
  onGoToPrep,
}) {
  const weeks = roadmap?.weeks || [];
  const totalWeeks = weeks.length;
  const doneWeeks = weeks.filter((w) => completedWeeks.includes(w.weekNumber));
  const upcomingWeeks = weeks.filter((w) => !completedWeeks.includes(w.weekNumber));

  const roadmapPercent = totalWeeks > 0 ? Math.round((doneWeeks.length / totalWeeks) * 100) : 0;
  const totalPlannedHours = weeks.reduce((sum, w) => sum + (Number(w.totalHours) || 0), 0);
  const completedPlannedHours = doneWeeks.reduce((sum, w) => sum + (Number(w.totalHours) || 0), 0);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (roadmapPercent / 100) * circumference;

  const acquiredSkills = Array.from(
    new Set([...(profile.currentSkills || []), ...doneWeeks.map((w) => w.theme)])
  );
  const nextWeek = upcomingWeeks[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            Student Progress Hub
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-brand-dark">
            {profile.name}&rsquo;s Learning Dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Active Goal: <span className="font-bold text-brand-dark">{selectedCareer}</span> ·{' '}
            {profile.availableHoursPerWeek} hrs/week roadmap pace
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onGoToRoadmap}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
          >
            View Full Roadmap
          </button>
          <button
            type="button"
            onClick={onGoToPrep}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2 text-xs font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
          >
            Projects &amp; Career Prep
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Target Career</span>
            <Compass className="h-4 w-4 text-brand-accent" />
          </div>
          <p className="mt-2 text-base font-extrabold text-brand-dark truncate">{selectedCareer}</p>
          <p className="mt-1 text-xs text-emerald-600 font-semibold">
            Readiness: {skillGap?.readinessPercent ?? '--'}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Milestones Done</span>
            <CheckCircle2 className="h-4 w-4 text-brand-emerald" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-brand-dark">
            {doneWeeks.length}{' '}
            <span className="text-sm font-medium text-slate-400">/ {totalWeeks}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{roadmapPercent}% roadmap completed</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Planned Roadmap Hours</span>
            <Clock className="h-4 w-4 text-brand-accent" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-brand-dark">
            {Math.round(completedPlannedHours)}{' '}
            <span className="text-sm font-medium text-slate-400">
              / {Math.round(totalPlannedHours)}h
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">From completed roadmap weeks</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Quiz Baseline</span>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-brand-dark">
            {assessment?.overallScorePercent ?? 0}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {assessment?.totalCorrect}/{assessment?.totalQuestions} technical checks passed
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-brand-dark">Overall Roadmap Progress</h2>
            <p className="text-xs text-slate-500">Check off weekly milestones as you learn</p>
          </div>

          <div className="my-6 flex items-center gap-6">
            <div className="relative h-28 w-28 shrink-0">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={radius} stroke="#E2E8F0" strokeWidth="10" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke="#4F46E5"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-extrabold text-brand-dark">{roadmapPercent}%</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
                <span className="text-slate-700">
                  <strong>{doneWeeks.length}</strong> weeks completed
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                <span className="text-slate-700">
                  <strong>{upcomingWeeks.length}</strong> weeks remaining
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                <span className="text-slate-700">
                  {doneWeeks.length > 0 ? 'Great momentum!' : 'Complete Week 1 to start'}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-bold text-brand-dark mb-2">Skills &amp; Topics Covered</p>
            <div className="flex flex-wrap gap-1.5">
              {acquiredSkills.slice(0, 8).map((s) => (
                <span
                  key={s}
                  className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-brand-dark">Technical Assessment Profile</h2>
            <p className="text-xs text-slate-500">
              Domain-level breakdown used to tailor your roadmap
            </p>
          </div>

          <div className="space-y-3.5 pt-1">
            {(assessment?.skillBreakdown || []).map((item) => (
              <div key={item.domain}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-brand-dark">{item.domain}</span>
                  <span className="text-slate-600">
                    {item.scorePercent}% ({item.correct}/{item.total})
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100">
                  <div
                    className={`h-2.5 rounded-full transition-all ${
                      item.scorePercent >= 80
                        ? 'bg-brand-emerald'
                        : item.scorePercent >= 50
                          ? 'bg-brand-accent'
                          : 'bg-amber-500'
                    }`}
                    style={{ width: `${item.scorePercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-brand-accent" />
            <h2 className="text-base font-bold text-brand-dark">Up Next on Your Schedule</h2>
          </div>

          {nextWeek ? (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-brand-accent px-2.5 py-1 text-xs font-bold text-white">
                  Week {nextWeek.weekNumber}
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  {nextWeek.totalHours} hours
                </span>
              </div>
              <h3 className="text-base font-extrabold text-brand-dark">{nextWeek.theme}</h3>
              <p className="text-xs text-slate-600">
                <strong>Mini Project:</strong> {nextWeek.miniProject}
              </p>
              <button
                type="button"
                onClick={() => onToggleWeek(nextWeek.weekNumber)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-emerald px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark Week {nextWeek.weekNumber} Complete
              </button>
            </div>
          ) : (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-sm font-semibold text-emerald-900">
              Congratulations! You have completed every week on your current roadmap. Explore
              Projects &amp; Career Prep next!
            </div>
          )}

          {upcomingWeeks.length > 1 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase">Following Weeks</p>
              {upcomingWeeks.slice(1, 4).map((w) => (
                <div
                  key={w.weekNumber}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-brand-dark">
                    Week {w.weekNumber}: {w.theme}
                  </span>
                  <span className="text-slate-500">{w.totalHours}h</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-emerald" />
            <h2 className="text-base font-bold text-brand-dark">Completed Milestones</h2>
          </div>

          {doneWeeks.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-xs sm:text-sm text-slate-500">
              No milestones completed yet. Mark your first week complete in the Roadmap or click the
              green button on the left!
            </p>
          ) : (
            <div className="space-y-2.5">
              {doneWeeks.map((w) => (
                <div
                  key={w.weekNumber}
                  className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-emerald-800">
                      Week {w.weekNumber} · {w.theme}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{w.milestone}</p>
                  </div>
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div id="consistency-tracker">
        <LearningConsistencyTracker
          profile={profile}
          roadmap={roadmap}
          completedWeeks={completedWeeks}
          studySessions={studySessions}
          weeklyStudyGoal={weeklyStudyGoal}
          roadmapStartDate={roadmapStartDate}
          consistencySyncStatus={consistencySyncStatus}
          consistencySyncError={consistencySyncError}
          onSaveSession={onSaveStudySession}
          onDeleteSession={onDeleteStudySession}
          onUpdateGoalAndStartDate={onUpdateGoalAndStartDate}
          onRetrySync={onRetryConsistencySync}
        />
      </div>
    </div>
  );
}