import { useEffect, useState } from 'react';
import {
  FileText,
  MessageSquare,
  Briefcase,
  TrendingUp,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  Send,
  RotateCcw,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Award,
} from 'lucide-react';

const LAUNCHPAD_TABS = [
  { id: 'resume', label: 'Resume Studio', icon: FileText },
  { id: 'interview', label: 'Interview Arena', icon: MessageSquare },
  { id: 'tracker', label: 'Opportunity Tracker', icon: Briefcase },
  { id: 'insights', label: 'Readiness Insights', icon: TrendingUp },
];

const STATUS_OPTIONS = ['Interested', 'Applied', 'Interview', 'Selected', 'Rejected'];

const STATUS_STYLES = {
  Interested: 'bg-slate-100 text-slate-700',
  Applied: 'bg-indigo-100 text-brand-accent',
  Interview: 'bg-amber-100 text-amber-800',
  Selected: 'bg-emerald-100 text-emerald-800',
  Rejected: 'bg-rose-100 text-rose-700',
};

export default function OpportunityLaunchpad({
  profile,
  initialAssessment,
  latestAssessment,
  selectedCareer,
  skillGap,
  roadmap,
  completedWeeks,
  builtProjects,
  checkedChecklist,
  resumeData,
  onSaveResumeData,
  interviewData,
  onSaveInterviewData,
  opportunities,
  onSaveOpportunities,
  onRetakeQuiz,
  activeSubTab = 'resume',
  onChangeSubTab,
}) {
  const [localSubTab, setLocalSubTab] = useState(activeSubTab);
  const subTab = onChangeSubTab ? activeSubTab : localSubTab;
  const setSubTab = (tabId) => {
    if (onChangeSubTab) onChangeSubTab(tabId);
    else setLocalSubTab(tabId);
  };

  // Resume Studio state
  const [loadingResume, setLoadingResume] = useState(false);
  const [resumeError, setResumeError] = useState('');
  const [editableBullets, setEditableBullets] = useState(resumeData?.resumeBullets || []);
  const [editableProjects, setEditableProjects] = useState(resumeData?.projectDescriptions || []);
  const [copiedKey, setCopiedKey] = useState('');

  // Interview Arena state
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState('');
  const [selectedQIndex, setSelectedQIndex] = useState(0);
  const [answerDraft, setAnswerDraft] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState('');
  const [evaluations, setEvaluations] = useState({});

  // Opportunity Tracker state
  const [filterStatus, setFilterStatus] = useState('All');
  const [editingId, setEditingId] = useState('');
  const [oppForm, setOppForm] = useState({
    company: '',
    role: '',
    url: '',
    deadline: '',
    status: 'Interested',
    notes: '',
  });
  const [oppError, setOppError] = useState('');

  useEffect(() => {
    if (resumeData?.resumeBullets) setEditableBullets(resumeData.resumeBullets);
    if (resumeData?.projectDescriptions) setEditableProjects(resumeData.projectDescriptions);
  }, [resumeData]);

  const copyText = (key, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  // 1. RESUME STUDIO HANDLERS
  async function handleGenerateResume() {
    setLoadingResume(true);
    setResumeError('');
    try {
      const res = await fetch('/api/launchpad/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          assessment: latestAssessment,
          selectedCareer,
          skillGap,
          builtProjects,
          completedWeekNumbers: completedWeeks,
          roadmap,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate resume content.');
      setEditableBullets(data.resumeBullets || []);
      setEditableProjects(data.projectDescriptions || []);
      onSaveResumeData(data);
    } catch (err) {
      setResumeError(err.message);
    } finally {
      setLoadingResume(false);
    }
  }

  const updateBullet = (idx, value) => {
    const next = [...editableBullets];
    next[idx] = value;
    setEditableBullets(next);
    if (resumeData) onSaveResumeData({ ...resumeData, resumeBullets: next });
  };

  const updateProjectDesc = (idx, value) => {
    const next = editableProjects.map((p, i) => (i === idx ? { ...p, description: value } : p));
    setEditableProjects(next);
    if (resumeData) onSaveResumeData({ ...resumeData, projectDescriptions: next });
  };

  // 2. INTERVIEW ARENA HANDLERS
  async function handleGenerateQuestions() {
    setLoadingQuestions(true);
    setQuestionsError('');
    try {
      const res = await fetch('/api/launchpad/interview-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, selectedCareer, skillGap }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate interview questions.');
      onSaveInterviewData(data);
      setSelectedQIndex(0);
      setAnswerDraft('');
      setEvaluations({});
    } catch (err) {
      setQuestionsError(err.message);
    } finally {
      setLoadingQuestions(false);
    }
  }

  const questions = interviewData?.questions || [];
  const activeQuestion = questions[selectedQIndex];
  const activeEval = activeQuestion ? evaluations[activeQuestion.id] : null;

  async function handleEvaluateAnswer(e) {
    e.preventDefault();
    if (!activeQuestion) return;
    if (answerDraft.trim().length < 10) {
      setEvalError('Please write at least a few sentences (10+ characters) before submitting.');
      return;
    }
    setEvaluating(true);
    setEvalError('');
    try {
      const res = await fetch('/api/launchpad/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          selectedCareer,
          questionObj: activeQuestion,
          studentAnswer: answerDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed.');
      setEvaluations((prev) => ({ ...prev, [activeQuestion.id]: data }));
    } catch (err) {
      setEvalError(err.message);
    } finally {
      setEvaluating(false);
    }
  }

  // 3. OPPORTUNITY TRACKER HANDLERS
  const handleSaveOpportunity = (e) => {
    e.preventDefault();
    setOppError('');
    if (!oppForm.company.trim() || !oppForm.role.trim()) {
      setOppError('Please enter both the company name and role title.');
      return;
    }
    if (oppForm.url.trim()) {
      try {
        const u = new URL(oppForm.url.trim());
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          setOppError('Application URL must start with https:// or http://');
          return;
        }
      } catch {
        setOppError('Please enter a valid application URL (starting with https://) or leave it blank.');
        return;
      }
    }

    if (editingId) {
      const updated = opportunities.map((o) =>
        o.id === editingId ? { ...oppForm, id: editingId, updatedAt: new Date().toISOString() } : o
      );
      onSaveOpportunities(updated);
      setEditingId('');
    } else {
      const entry = {
        ...oppForm,
        id: `opp-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      };
      onSaveOpportunities([entry, ...opportunities]);
    }
    setOppForm({ company: '', role: '', url: '', deadline: '', status: 'Interested', notes: '' });
  };

  const handleEditOpportunity = (opp) => {
    setEditingId(opp.id);
    setOppForm({
      company: opp.company,
      role: opp.role,
      url: opp.url || '',
      deadline: opp.deadline || '',
      status: opp.status,
      notes: opp.notes || '',
    });
    setOppError('');
  };

  const handleDeleteOpportunity = (id) => {
    onSaveOpportunities(opportunities.filter((o) => o.id !== id));
    if (editingId === id) {
      setEditingId('');
      setOppForm({ company: '', role: '', url: '', deadline: '', status: 'Interested', notes: '' });
    }
  };

  const handleQuickStatusChange = (id, newStatus) => {
    onSaveOpportunities(
      opportunities.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
    );
  };

  const filteredOpps =
    filterStatus === 'All'
      ? opportunities
      : opportunities.filter((o) => o.status === filterStatus);

  // 4. READINESS INSIGHTS CALCULATIONS (100% Evidence-Based)
  const baseline = initialAssessment || latestAssessment;
  const latest = latestAssessment;
  const hasRetaken =
    baseline?.completedAt && latest?.completedAt && baseline.completedAt !== latest.completedAt;
  const overallDelta =
    baseline && latest ? latest.overallScorePercent - baseline.overallScorePercent : 0;

  const domainComparisons = (latest?.skillBreakdown || []).map((latestDomain) => {
    const initialDomain = (baseline?.skillBreakdown || []).find(
      (d) => d.domain === latestDomain.domain
    );
    const initialScore = initialDomain ? initialDomain.scorePercent : latestDomain.scorePercent;
    const delta = latestDomain.scorePercent - initialScore;
    return {
      domain: latestDomain.domain,
      initialScore,
      latestScore: latestDomain.scorePercent,
      delta,
      status: latestDomain.status,
    };
  });

  const improvedDomains = domainComparisons.filter((d) => d.delta > 0 || d.latestScore >= 80);
  const remainingDomainGaps = domainComparisons.filter((d) => d.latestScore < 70);
  const totalWeeks = roadmap?.weeks?.length || 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
          Opportunity Launchpad
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-brand-dark">
          Turn Learning Into Real Opportunities
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          Target Role: <span className="font-bold text-brand-dark">{selectedCareer}</span> ·{' '}
          All outputs strictly grounded in your verified skills, completed milestones, and built projects.
        </p>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {LAUNCHPAD_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'bg-brand-accent text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-brand-dark hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ===================== 1. RESUME STUDIO ===================== */}
      {subTab === 'resume' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">
            <div className="space-y-1 text-xs sm:text-sm text-slate-700">
              <p className="font-bold text-brand-dark flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-accent" />
                Evidence-Only Resume Studio
              </p>
              <p>
                Using your real profile ({profile.currentSkills.length} skills,{' '}
                {builtProjects.length} built projects, {completedWeeks.length} completed roadmap
                weeks). Pathloom never invents degrees, jobs, or metrics.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateResume}
              disabled={loadingResume}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loadingResume ? 'animate-spin' : ''}`} />
              {resumeData ? 'Regenerate Resume Content' : 'Generate Resume Content'}
            </button>
          </div>

          {resumeError && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              {resumeError}
            </div>
          )}

          {!resumeData && !loadingResume && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
              <FileText className="mx-auto h-10 w-10 text-brand-accent/60" />
              <h2 className="text-lg font-bold text-brand-dark">Your Resume Studio is Ready</h2>
              <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-600">
                Click <strong>Generate Resume Content</strong> above to craft tailored resume
                bullets, honest project descriptions, and identify missing resume sections.
              </p>
            </div>
          )}

          {loadingResume && (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-brand-accent" />
              <p className="text-sm font-semibold text-brand-dark">
                Drafting honest, tailored resume bullets...
              </p>
            </div>
          )}

          {resumeData && !loadingResume && (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                <strong className="text-brand-dark">Honesty Check: </strong>
                {resumeData.honestyNotice}
              </div>

              {/* Editable Bullets */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-brand-dark">
                    Editable Career Resume Bullets
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      copyText('all-bullets', editableBullets.map((b) => `• ${b}`).join('\n'))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedKey === 'all-bullets' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied All!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy All Bullets
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-3">
                  {editableBullets.map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <textarea
                        rows={2}
                        value={bullet}
                        onChange={(e) => updateBullet(idx, e.target.value)}
                        className="flex-1 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs sm:text-sm text-brand-ink focus:border-brand-accent focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => copyText(`b-${idx}`, bullet)}
                        className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                        title="Copy bullet"
                      >
                        {copiedKey === `b-${idx}` ? (
                          <Check className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Project Descriptions & Missing Sections */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="text-base font-bold text-brand-dark">
                    Editable Project Descriptions
                  </h2>
                  {editableProjects.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 p-4 text-xs sm:text-sm text-slate-600">
                      No built projects or completed weekly milestones yet. Mark a project as built
                      in <strong>Projects &amp; Prep</strong> or complete a week in{' '}
                      <strong>Roadmap</strong>, then regenerate to get verified project summaries!
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {editableProjects.map((proj, idx) => (
                        <div key={proj.projectTitle} className="rounded-xl bg-slate-50 p-4 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-brand-dark">{proj.projectTitle}</p>
                            <button
                              type="button"
                              onClick={() =>
                                copyText(`p-${idx}`, `${proj.projectTitle}: ${proj.description}`)
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-accent cursor-pointer"
                            >
                              {copiedKey === `p-${idx}` ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                          <textarea
                            rows={3}
                            value={proj.description}
                            onChange={(e) => updateProjectDesc(idx, e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-700 focus:border-brand-accent focus:outline-none"
                          />
                          <p className="text-[11px] text-emerald-700">
                            Evidence: {proj.sourceEvidence}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="text-base font-bold text-brand-dark">
                    Missing Resume Sections to Add
                  </h2>
                  <div className="space-y-3">
                    {(resumeData.missingSections || []).map((item) => (
                      <div
                        key={item.section}
                        className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-1"
                      >
                        <p className="text-xs font-bold text-amber-900">{item.section}</p>
                        <p className="text-xs text-slate-600">{item.whyItMatters}</p>
                        <p className="text-xs font-semibold text-brand-dark">
                          Next Action: {item.actionToTake}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== 2. INTERVIEW ARENA ===================== */}
      {subTab === 'interview' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div>
              <h2 className="text-base font-bold text-brand-dark">
                Interactive Mock Interview Practice
              </h2>
              <p className="text-xs text-slate-600">
                Tailored for {profile.experienceLevel}-level {selectedCareer} interviews with live
                feedback.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateQuestions}
              disabled={loadingQuestions}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loadingQuestions ? 'animate-spin' : ''}`} />
              {questions.length > 0 ? 'Generate New Question Set' : 'Start Interview Practice'}
            </button>
          </div>

          {questionsError && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              {questionsError}
            </div>
          )}

          {loadingQuestions && (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-brand-accent" />
              <p className="text-sm font-semibold text-brand-dark">
                Preparing technical &amp; behavioural questions...
              </p>
            </div>
          )}

          {!loadingQuestions && questions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
              <MessageSquare className="mx-auto h-10 w-10 text-brand-accent/60" />
              <h3 className="text-lg font-bold text-brand-dark">Practice Real Interview Answers</h3>
              <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-600">
                Click <strong>Start Interview Practice</strong> to get 5 career-specific questions,
                write your answer, and receive criteria-based feedback.
              </p>
            </div>
          )}

          {!loadingQuestions && questions.length > 0 && activeQuestion && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Question List */}
              <div className="lg:col-span-4 space-y-2.5">
                {questions.map((q, idx) => {
                  const isDone = Boolean(evaluations[q.id]);
                  const isActive = idx === selectedQIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setSelectedQIndex(idx);
                        setAnswerDraft('');
                        setEvalError('');
                      }}
                      className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        isActive
                          ? 'border-brand-accent bg-indigo-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            q.type === 'Technical'
                              ? 'bg-indigo-100 text-brand-accent'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {q.type}
                        </span>
                        {isDone && (
                          <span className="text-[11px] font-bold text-emerald-600">Evaluated</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-brand-dark line-clamp-2">{q.topic}</p>
                    </button>
                  );
                })}
              </div>

              {/* Active Question & Answer Box */}
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                    Question {selectedQIndex + 1} · {activeQuestion.type} · {activeQuestion.topic}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-brand-dark">
                    {activeQuestion.question}
                  </h3>
                </div>

                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                    Evaluation Criteria
                  </p>
                  <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                    {(activeQuestion.evaluationCriteria || []).map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>

                {!activeEval ? (
                  <form onSubmit={handleEvaluateAnswer} className="space-y-3">
                    <textarea
                      rows={5}
                      value={answerDraft}
                      onChange={(e) => setAnswerDraft(e.target.value)}
                      placeholder="Type your response here clearly—imagine explaining it to an interviewer..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm text-brand-ink focus:border-brand-accent focus:bg-white focus:outline-none"
                    />
                    {evalError && <p className="text-xs font-medium text-amber-700">{evalError}</p>}
                    <button
                      type="submit"
                      disabled={evaluating}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {evaluating ? 'Evaluating Answer...' : 'Submit for Feedback'}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          activeEval.rating === 'Strong'
                            ? 'bg-emerald-100 text-emerald-800'
                            : activeEval.rating === 'Developing'
                              ? 'bg-indigo-100 text-brand-accent'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        Rating: {activeEval.rating}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEvaluations((prev) => {
                            const copy = { ...prev };
                            delete copy[activeQuestion.id];
                            return copy;
                          });
                          setAnswerDraft('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Practise Again
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {activeEval.feedback}
                    </p>

                    {activeEval.criteriaMet?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-emerald-700 mb-1">Criteria Met</p>
                        <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
                          {activeEval.criteriaMet.map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {activeEval.missingConcepts?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-amber-700 mb-1.5">Missing Concepts</p>
                        <div className="flex flex-wrap gap-1.5">
                          {activeEval.missingConcepts.map((m) => (
                            <span
                              key={m}
                              className="rounded-md bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-900"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="rounded-xl bg-white p-3.5 border border-slate-200 text-xs text-slate-700">
                      <strong className="text-brand-dark">Suggested Improvement: </strong>
                      {activeEval.suggestedImprovement}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== 3. OPPORTUNITY TRACKER ===================== */}
      {subTab === 'tracker' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Add / Edit Form */}
          <form
            onSubmit={handleSaveOpportunity}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 h-fit"
          >
            <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <Plus className="h-4 w-4 text-brand-accent" />
              {editingId ? 'Edit Application Entry' : 'Add Real Opportunity'}
            </h2>

            {oppError && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                {oppError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                value={oppForm.company}
                onChange={(e) => setOppForm({ ...oppForm, company: e.target.value })}
                placeholder="e.g., Razorpay, Infosys, Local Startup"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-brand-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role Title *</label>
              <input
                type="text"
                value={oppForm.role}
                onChange={(e) => setOppForm({ ...oppForm, role: e.target.value })}
                placeholder="e.g., Frontend Engineering Intern"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-brand-accent focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={oppForm.status}
                  onChange={(e) => setOppForm({ ...oppForm, status: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deadline</label>
                <input
                  type="date"
                  value={oppForm.deadline}
                  onChange={(e) => setOppForm({ ...oppForm, deadline: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Application URL (optional)
              </label>
              <input
                type="text"
                value={oppForm.url}
                onChange={(e) => setOppForm({ ...oppForm, url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-brand-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
              <textarea
                rows={2}
                value={oppForm.notes}
                onChange={(e) => setOppForm({ ...oppForm, notes: e.target.value })}
                placeholder="Referral contact, required skills, interview date..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-brand-accent focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-brand-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
              >
                {editingId ? 'Save Changes' : 'Save Opportunity'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId('');
                    setOppForm({
                      company: '',
                      role: '',
                      url: '',
                      deadline: '',
                      status: 'Interested',
                      notes: '',
                    });
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Tracker List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...STATUS_OPTIONS].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    filterStatus === st
                      ? 'bg-brand-dark text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {filteredOpps.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
                <Briefcase className="mx-auto h-9 w-9 text-slate-400" />
                <p className="text-sm font-bold text-brand-dark">No opportunities tracked yet</p>
                <p className="text-xs text-slate-500">
                  Add real internships or jobs you discover—Pathloom never shows fake listings. Your
                  tracker auto-saves to Supabase!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOpps.map((opp) => (
                  <div
                    key={opp.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-extrabold text-brand-dark">{opp.role}</h3>
                        <p className="text-xs font-semibold text-slate-600">{opp.company}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={opp.status}
                          onChange={(e) => handleQuickStatusChange(opp.id, e.target.value)}
                          className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                            STATUS_STYLES[opp.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleEditOpportunity(opp)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOpportunity(opp.id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {opp.notes && <p className="text-xs text-slate-600">{opp.notes}</p>}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      {opp.deadline && <span>Deadline: {opp.deadline}</span>}
                      {opp.url && (
                        <a
                          href={opp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-brand-accent hover:underline"
                        >
                          Open Posting <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== 4. CAREER READINESS INSIGHTS ===================== */}
      {subTab === 'insights' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-dark p-6 text-white">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Evidence-Backed Growth Tracking
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold">
                Initial Baseline: {baseline?.overallScorePercent ?? 0}% → Latest Score:{' '}
                {latest?.overallScorePercent ?? 0}%
                {hasRetaken && (
                  <span className="ml-2 text-sm font-bold text-emerald-400">
                    ({overallDelta >= 0 ? `+${overallDelta}%` : `${overallDelta}%`})
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-300">
                {hasRetaken
                  ? 'Comparing your initial skill check against your most recent assessment attempt.'
                  : 'Initial baseline recorded. Study your roadmap and retake the skill check anytime to track real score growth!'}
              </p>
            </div>
            <button
              type="button"
              onClick={onRetakeQuiz}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
            >
              <Award className="h-4 w-4" />
              Retake Skill Assessment
            </button>
          </div>

          {/* Evidence Counters */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500 font-semibold">Assessment Checks Passed</p>
              <p className="mt-1 text-2xl font-extrabold text-brand-dark">
                {latest?.totalCorrect ?? 0} / {latest?.totalQuestions ?? 10}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500 font-semibold">Roadmap Milestones</p>
              <p className="mt-1 text-2xl font-extrabold text-brand-dark">
                {completedWeeks.length} / {totalWeeks}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500 font-semibold">Practical Projects Built</p>
              <p className="mt-1 text-2xl font-extrabold text-brand-dark">{builtProjects.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500 font-semibold">Portfolio Checklist Items</p>
              <p className="mt-1 text-2xl font-extrabold text-brand-dark">
                {checkedChecklist.length}
              </p>
            </div>
          </div>

          {/* Assessment Progression Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-brand-dark">
              Skill Assessment Changes by Domain
            </h3>
            <div className="space-y-3">
              {domainComparisons.map((item) => (
                <div
                  key={item.domain}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-brand-dark">{item.domain}</p>
                    <p className="text-xs text-slate-500">
                      Initial: {item.initialScore}% · Latest: {item.latestScore}%
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.delta > 0 && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        +{item.delta}% Improved
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        item.status === 'Strong'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'Developing'
                            ? 'bg-indigo-100 text-brand-accent'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Improved Skills vs Remaining Gaps */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="text-base font-bold text-brand-dark">
                Verified Strengths &amp; Improved Skills
              </h3>
              {improvedDomains.length === 0 && builtProjects.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Complete milestones, mark built projects, or improve quiz scores to build verified
                  evidence here.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {improvedDomains.map((d) => (
                    <span
                      key={d.domain}
                      className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800"
                    >
                      {d.domain} ({d.latestScore}%)
                    </span>
                  ))}
                  {builtProjects.map((p) => (
                    <span
                      key={p}
                      className="rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-brand-accent"
                    >
                      Project: {p}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="text-base font-bold text-brand-dark">Remaining Skill Gaps</h3>
              <div className="space-y-2">
                {remainingDomainGaps.map((d) => (
                  <div
                    key={d.domain}
                    className="flex items-center justify-between rounded-xl bg-amber-50 px-3.5 py-2 text-xs"
                  >
                    <span className="font-semibold text-amber-900">
                      Assessment Gap: {d.domain}
                    </span>
                    <span className="font-bold text-amber-700">{d.latestScore}%</span>
                  </div>
                ))}
                {(skillGap?.missingSkills || []).slice(0, 4).map((m) => (
                  <div
                    key={m.skill}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 text-xs"
                  >
                    <span className="font-semibold text-brand-dark">{m.skill}</span>
                    <span className="text-slate-500">{m.priority} Priority</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}