import { useState } from 'react';
import {
  Briefcase,
  CheckSquare,
  Square,
  Clock,
  FolderGit2,
  FileText,
  MessageSquare,
  RefreshCw,
  Rocket,
  ChevronDown,
  ChevronUp,
  ArrowRight,
} from 'lucide-react';

export default function ProjectsAndPrepView({
  selectedCareer,
  projectsData,
  prepData,
  builtProjects = [],
  onToggleProject,
  checkedChecklist = [],
  onToggleChecklist,
  loadingProjects,
  loadingPrep,
  errorProjects,
  errorPrep,
  onRetryProjects,
  onRetryPrep,
  onOpenLaunchpad,
}) {
  const [openQuestionIdx, setOpenQuestionIdx] = useState(0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-10">
      {/* Launchpad Bridge Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-dark p-5 text-white">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Next Step After Building Projects
          </p>
          <p className="mt-1 text-sm sm:text-base font-bold">
            Open Opportunity Launchpad for editable Resume Studio, Interview Arena &amp; Job Tracker
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenLaunchpad}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
        >
          Open Opportunity Launchpad
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* SECTION 1: PRACTICAL PROJECTS */}
      <section className="space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            Hands-On Portfolio Builders
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-brand-dark">
            Recommended Projects for {selectedCareer}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Mark projects as built—they save to your cloud profile and feed directly into your Resume Studio!
          </p>
        </div>

        {loadingProjects && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-brand-accent" />
            <p className="text-sm font-semibold text-brand-dark">Curating practical projects...</p>
          </div>
        )}

        {errorProjects && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center space-y-3">
            <p className="text-sm text-slate-700">{errorProjects}</p>
            <button
              type="button"
              onClick={onRetryProjects}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Projects
            </button>
          </div>
        )}

        {!loadingProjects && projectsData?.projects && (
          <div className="grid gap-6 md:grid-cols-2">
            {projectsData.projects.map((proj) => {
              const isBuilt = builtProjects.includes(proj.title);
              return (
                <div
                  key={proj.title}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition ${
                    isBuilt ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200 shadow-xs'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FolderGit2 className="h-5 w-5 text-brand-accent shrink-0" />
                        <h2 className="text-base font-extrabold text-brand-dark">{proj.title}</h2>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          proj.difficulty === 'Beginner'
                            ? 'bg-emerald-100 text-emerald-800'
                            : proj.difficulty === 'Intermediate'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {proj.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-brand-dark">
                        <Clock className="h-3.5 w-3.5 text-brand-accent" />~{proj.estimatedHours} hrs
                      </span>
                      <span>· Closes Gap: {proj.gapAddressed}</span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {proj.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {(proj.skillsPracticed || []).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs font-bold text-brand-dark mb-1.5">Key Deliverables</p>
                      <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                        {(proj.deliverables || []).map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleProject(proj.title)}
                    className={`mt-5 w-full rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                      isBuilt
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-brand-dark hover:border-brand-accent'
                    }`}
                  >
                    {isBuilt ? 'Marked as Built in Portfolio' : 'Mark Project as Built'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: CAREER PREPARATION */}
      <section className="space-y-5 border-t border-slate-200 pt-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-emerald">
            Job &amp; Internship Readiness
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-brand-dark">
            Career Preparation Playbook
          </h2>
        </div>

        {loadingPrep && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-brand-emerald" />
            <p className="text-sm font-semibold text-brand-dark">
              Preparing resume, portfolio &amp; interview tips...
            </p>
          </div>
        )}

        {errorPrep && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center space-y-3">
            <p className="text-sm text-slate-700">{errorPrep}</p>
            <button
              type="button"
              onClick={onRetryPrep}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Career Prep
            </button>
          </div>
        )}

        {!loadingPrep && prepData && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-brand-accent" />
                <h3 className="text-base font-bold text-brand-dark">Resume Preparation</h3>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                {(prepData.resumeTips || []).map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-brand-emerald" />
                <h3 className="text-base font-bold text-brand-dark">Portfolio Checklist</h3>
              </div>
              <div className="space-y-2">
                {(prepData.portfolioChecklist || []).map((item) => {
                  const checked = checkedChecklist.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => onToggleChecklist(item)}
                      className="flex w-full items-start gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5 text-left text-xs sm:text-sm text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      {checked ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                      )}
                      <span className={checked ? 'line-through text-slate-400' : ''}>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-brand-accent" />
                <h3 className="text-base font-bold text-brand-dark">Interview Practice Topics</h3>
              </div>
              <div className="space-y-2.5">
                {(prepData.interviewTopics || []).map((item, idx) => {
                  const isOpen = openQuestionIdx === idx;
                  return (
                    <div
                      key={item.topic}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenQuestionIdx(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-xs sm:text-sm font-bold text-brand-dark cursor-pointer"
                      >
                        <span>{item.topic}</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-slate-500" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-500" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-200 bg-white px-4 py-3 text-xs space-y-2 text-slate-600">
                          <p>
                            <strong className="text-brand-dark">Sample Question: </strong>
                            {item.sampleQuestion}
                          </p>
                          <p>
                            <strong className="text-emerald-700">How to Prepare: </strong>
                            {item.howToPrepare}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Rocket className="h-5 w-5 text-amber-500" />
                <h3 className="text-base font-bold text-brand-dark">Internship Readiness Plan</h3>
              </div>
              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 list-decimal pl-4">
                {(prepData.internshipReadinessSteps || []).map((stepText) => (
                  <li key={stepText}>{stepText}</li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}