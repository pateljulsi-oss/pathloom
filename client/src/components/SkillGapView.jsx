import { ArrowRight, CheckCircle2, AlertTriangle, RefreshCw, Layers } from 'lucide-react';

export default function SkillGapView({
  selectedCareer,
  skillGap,
  loading,
  error,
  onRetry,
  onChangeCareer,
  onGenerateRoadmap,
}) {
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-brand-accent" />
        <h2 className="text-xl font-bold text-brand-dark">
          Analyzing skill gaps for {selectedCareer}...
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Comparing your assessment performance and existing skills against industry expectations.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center space-y-4">
          <h3 className="text-lg font-bold text-brand-dark">Skill-Gap Analysis Error</h3>
          <p className="text-sm text-slate-700">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Analysis
          </button>
        </div>
      </div>
    );
  }

  if (!skillGap) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            Stage 2 · Skill-Gap Analysis
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-brand-dark">
            Readiness for {skillGap.targetCareer}
          </h1>
        </div>
        <button
          type="button"
          onClick={onChangeCareer}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
        >
          Switch Target Career
        </button>
      </div>

      {/* Readiness Summary Card */}
      <div className="rounded-2xl bg-brand-dark p-6 text-white shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Current Career Readiness Estimate
            </p>
            <p className="mt-1 text-3xl font-extrabold">{skillGap.readinessPercent}%</p>
          </div>
          <button
            type="button"
            onClick={onGenerateRoadmap}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-3 text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
          >
            Build My Personalised Roadmap
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="h-3 w-full rounded-full bg-white/15">
          <div
            className="h-3 rounded-full bg-gradient-to-r from-brand-accent to-brand-emerald transition-all"
            style={{ width: `${skillGap.readinessPercent}%` }}
          />
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {skillGap.explanation}
        </p>
      </div>

      {/* Strengths vs Missing Skills */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Existing Strengths */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-brand-emerald" />
            <h2 className="text-lg font-bold text-brand-dark">Your Existing Strengths</h2>
          </div>

          <div className="space-y-3">
            {(skillGap.existingStrengths || []).map((item) => (
              <div
                key={item.skill}
                className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-brand-dark">{item.skill}</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    {item.currentLevel}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{item.evidence}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-bold text-brand-dark">Priority Skill Gaps to Close</h2>
          </div>

          <div className="space-y-3">
            {(skillGap.missingSkills || []).map((item) => (
              <div
                key={item.skill}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-brand-dark">{item.skill}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500">Target: {item.requiredLevel}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.priority === 'High'
                          ? 'bg-amber-100 text-amber-800'
                          : item.priority === 'Medium'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.priority} Priority
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{item.gapReason}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommended Focus Areas */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="h-5 w-5 text-brand-accent" />
          <h3 className="text-base font-bold text-brand-dark">Recommended Learning Areas</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {(skillGap.recommendedLearningAreas || []).map((area) => (
            <span
              key={area}
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-brand-accent"
            >
              {area}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}