import { ArrowRight, CheckCircle2, AlertCircle, Compass, RefreshCw, Info, Pencil } from 'lucide-react';

export default function CareerExplorer({
  profile,
  assessment,
  careersData,
  loading,
  error,
  selectedCareer,
  onRetry,
  onEditOnboarding,
  onSelectCareer,
}) {
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-brand-accent" />
        <h2 className="text-xl font-bold text-brand-dark">Weaving your career matches...</h2>
        <p className="mt-2 text-sm text-slate-600">
          Comparing your interests, {profile.currentSkills.length} listed skills, and{' '}
          {assessment.overallScorePercent}% assessment score against real tech roles.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center space-y-4">
          <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
          <h3 className="text-lg font-bold text-brand-dark">Could not load career matches</h3>
          <p className="text-sm text-slate-700">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const recommendations = careersData?.recommendations || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header & Transparency Banner */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            Stage 1 · Career Exploration
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-brand-dark">
            Recommended Pathways for {profile.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={onEditOnboarding}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
        >
          <Pencil className="h-3.5 w-3.5" />
          Update Profile / Retake Quiz
        </button>
      </div>

      {/* AI Transparency Panel */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-brand-accent shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs sm:text-sm text-slate-700">
            <p className="font-bold text-brand-dark">
              Personalisation Transparency — How these matches were generated
            </p>
            <p>
              Powered by our underlying Gemini reasoning engine using your real inputs:{' '}
              <span className="font-semibold">{profile.educationLevel}</span> ·{' '}
              <span className="font-semibold">{profile.experienceLevel}</span> · Interests:{' '}
              <span className="font-semibold">{profile.interests.join(', ')}</span> · Technical
              Quiz Score: <span className="font-semibold">{assessment.overallScorePercent}%</span>.
            </p>
            <p className="text-xs text-slate-500">
              {careersData?.transparencyNote ||
                'Note: These matches represent evidence-based career guidance, not guaranteed job outcomes.'}
            </p>
          </div>
        </div>
      </div>

      {/* Career Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {recommendations.map((career) => {
          const isSelected = selectedCareer === career.title;
          return (
            <div
              key={career.title}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-xs transition ${
                isSelected ? 'border-brand-accent ring-2 ring-brand-accent/20' : 'border-slate-200'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-xl bg-indigo-50 p-2.5 text-brand-accent">
                      <Compass className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-extrabold text-brand-dark">{career.title}</h2>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                    {career.matchScore}% Match
                  </span>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{career.summary}</p>

                <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                  <span className="font-bold text-brand-dark block mb-1">
                    Why it aligns with your interests:
                  </span>
                  {career.interestAlignment}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold text-emerald-700 mb-1.5 flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Relevant Skills You Have
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {career.relevantSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-amber-700 mb-1.5 flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Skills to Strengthen
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {career.skillsToImprove.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span className="font-bold text-brand-dark">Recommended Next Step: </span>
                  {career.nextSteps}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectCareer(career.title)}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 py-3 text-sm font-semibold text-white hover:bg-brand-accent-hover transition cursor-pointer"
              >
                {isSelected ? 'View Skill-Gap Analysis' : 'Select Career & Analyze Skill Gaps'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}