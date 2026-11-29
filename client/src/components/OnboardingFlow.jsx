import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, Clock, Award } from 'lucide-react';
import { ASSESSMENT_QUESTIONS, scoreAssessment } from '../data/assessmentBank';

const SKILL_OPTIONS = [
  'Python',
  'JavaScript',
  'HTML & CSS',
  'React',
  'Node.js',
  'SQL / Databases',
  'Git & GitHub',
  'Data Analysis',
  'Basic Mathematics',
  'Linux / Networking',
  'Cloud Basics',
  'Cybersecurity Basics',
];

const INTEREST_OPTIONS = [
  'Building Web Apps',
  'Machine Learning & Data',
  'Cybersecurity & Ethical Hacking',
  'Cloud & DevOps',
  'UI/UX & Frontend Design',
  'Backend Systems & APIs',
  'Data Visualization & Analytics',
  'Mobile Apps',
];

const CAREER_OPTIONS = [
  'Help me discover the best fit',
  'AI/ML Engineer',
  'Full Stack Developer',
  'Data Scientist',
  'Data Analyst',
  'Cybersecurity Analyst',
  'Cloud Engineer',
];

const PREFERENCE_OPTIONS = [
  'Hands-on coding & mini projects',
  'Official documentation & reading',
  'Interactive exercises & labs',
  'Structured weekly checklists',
];

export default function OnboardingFlow({
  initialProfile,
  initialAssessment,
  initialStep = 1,
  onComplete,
}) {
  const [step, setStep] = useState(initialStep);
  const [error, setError] = useState('');

  const [profile, setProfile] = useState(
    initialProfile || {
      name: '',
      educationLevel: 'Undergraduate Student',
      experienceLevel: 'Beginner',
      currentSkills: ['HTML & CSS', 'Basic Mathematics'],
      interests: ['Building Web Apps'],
      dreamCareer: 'Help me discover the best fit',
      availableHoursPerWeek: 12,
      targetWeeks: 8,
      learningPreferences: ['Hands-on coding & mini projects', 'Interactive exercises & labs'],
    }
  );

  const [customSkill, setCustomSkill] = useState('');
  const [answers, setAnswers] = useState({});
  const [assessmentResult, setAssessmentResult] = useState(initialAssessment || null);

  const toggleItem = (field, value) => {
    setProfile((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((item) => item !== value) : [...prev[field], value],
      };
    });
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!profile.currentSkills.includes(trimmed)) {
      setProfile((prev) => ({
        ...prev,
        currentSkills: [...prev.currentSkills, trimmed],
      }));
    }
    setCustomSkill('');
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!profile.name.trim()) {
        setError('Please enter your name so we can personalise your pathway.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (profile.interests.length === 0) {
        setError('Please select at least one area of interest.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (profile.availableHoursPerWeek < 2 || profile.targetWeeks < 2) {
        setError('Please choose realistic weekly hours and target duration.');
        return;
      }
      setStep(4);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === ASSESSMENT_QUESTIONS.length;

  const handleSubmitAssessment = () => {
    if (!allAnswered) {
      setError(`Please answer all ${ASSESSMENT_QUESTIONS.length} questions (${answeredCount} answered).`);
      return;
    }
    setError('');
    const result = scoreAssessment(answers);
    setAssessmentResult(result);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Progress Header */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
              Step {step} of 4
            </p>
            <h2 className="text-xl font-bold text-brand-dark">
              {step === 1 && 'Tell Us About Yourself'}
              {step === 2 && 'Your Skills & Career Interests'}
              {step === 3 && 'Your Weekly Schedule & Style'}
              {step === 4 && 'Technical Skill Assessment'}
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {Math.round((step / 4) * 100)}% Complete
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-brand-accent to-brand-emerald transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="e.g., Aarav Sharma"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-brand-ink focus:border-brand-accent focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-2">
                Current Education Level
              </label>
              <select
                value={profile.educationLevel}
                onChange={(e) => setProfile({ ...profile, educationLevel: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-brand-ink focus:border-brand-accent focus:outline-none"
              >
                <option>High School Student</option>
                <option>Undergraduate Student</option>
                <option>Postgraduate Student</option>
                <option>Recent Graduate</option>
                <option>Career Switcher / Self-Taught</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-2">
                Programming Experience
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { level: 'Beginner', desc: 'New to coding or learning basics' },
                  { level: 'Intermediate', desc: 'Built small apps or scripts' },
                  { level: 'Advanced', desc: 'Comfortable building full projects' },
                ].map((opt) => (
                  <button
                    key={opt.level}
                    type="button"
                    onClick={() => setProfile({ ...profile, experienceLevel: opt.level })}
                    className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                      profile.experienceLevel === opt.level
                        ? 'border-brand-accent bg-brand-accent text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50/60 text-brand-ink hover:border-indigo-300'
                    }`}
                  >
                    <p className="font-bold text-sm">{opt.level}</p>
                    <p
                      className={`mt-1 text-xs ${
                        profile.experienceLevel === opt.level ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-2">
                Current Technical Skills (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...SKILL_OPTIONS, ...profile.currentSkills])).map((skill) => {
                  const selected = profile.currentSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleItem('currentSkills', skill)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        selected
                          ? 'bg-brand-accent text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-accent'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5 text-emerald-300" />}
                      {skill}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
                  placeholder="Add another skill (e.g., Java, Figma, C++)"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-brand-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="rounded-xl bg-indigo-50 px-4 py-2 text-xs font-semibold text-brand-accent hover:bg-indigo-100 cursor-pointer"
                >
                  Add Skill
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-2">
                Areas of Interest *
              </label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {INTEREST_OPTIONS.map((interest) => {
                  const selected = profile.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleItem('interests', interest)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs sm:text-sm font-medium transition cursor-pointer ${
                        selected
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{interest}</span>
                      {selected && <Check className="h-4 w-4 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-2">
                Dream Technology Career
              </label>
              <select
                value={profile.dreamCareer}
                onChange={(e) => setProfile({ ...profile, dreamCareer: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-brand-ink focus:border-brand-accent focus:outline-none"
              >
                {CAREER_OPTIONS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-brand-dark">
                  Available Learning Time per Week
                </label>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-brand-accent">
                  <Clock className="h-3.5 w-3.5" />
                  {profile.availableHoursPerWeek} hours / week
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="40"
                step="1"
                value={profile.availableHoursPerWeek}
                onChange={(e) =>
                  setProfile({ ...profile, availableHoursPerWeek: Number(e.target.value) })
                }
                className="w-full accent-brand-accent cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>4 hrs (Light pace)</span>
                <span>15 hrs (Balanced)</span>
                <span>40 hrs (Intensive)</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-brand-dark">
                  Target Roadmap Duration
                </label>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {profile.targetWeeks} weeks
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="16"
                step="1"
                value={profile.targetWeeks}
                onChange={(e) =>
                  setProfile({ ...profile, targetWeeks: Number(e.target.value) })
                }
                className="w-full accent-brand-emerald cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>4 weeks (Sprint)</span>
                <span>8 weeks (Standard)</span>
                <span>16 weeks (Deep Dive)</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-2">
                How Do You Learn Best?
              </label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {PREFERENCE_OPTIONS.map((pref) => {
                  const selected = profile.learningPreferences.includes(pref);
                  return (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => toggleItem('learningPreferences', pref)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs sm:text-sm font-medium transition cursor-pointer ${
                        selected
                          ? 'border-brand-accent bg-indigo-50 text-brand-dark font-semibold'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <span>{pref}</span>
                      {selected && <Check className="h-4 w-4 text-brand-accent" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: TECHNICAL SKILL ASSESSMENT */}
        {step === 4 && !assessmentResult && (
          <div className="space-y-6">
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs sm:text-sm text-slate-700">
              <strong className="text-brand-dark">Why this quick check matters:</strong> Instead of
              relying only on self-selected skills, these {ASSESSMENT_QUESTIONS.length} questions
              (Beginner to Advanced) verify your starting point and pinpoint exact topics to focus on.
            </div>

            <div className="space-y-5">
              {ASSESSMENT_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-brand-dark">
                      Question {idx + 1} · {q.domain}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        q.difficulty === 'Beginner'
                          ? 'bg-emerald-100 text-emerald-800'
                          : q.difficulty === 'Intermediate'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {q.difficulty}
                    </span>
                  </div>
                  <p className="mb-3 text-sm font-semibold text-brand-ink">{q.question}</p>
                  <div className="grid gap-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = answers[q.id] === oIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm transition cursor-pointer ${
                            chosen
                              ? 'border-brand-accent bg-brand-accent text-white font-medium'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <span className="text-xs font-semibold text-slate-500">
                Answered {answeredCount} of {ASSESSMENT_QUESTIONS.length}
              </span>
              <button
                type="button"
                onClick={handleSubmitAssessment}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-6 py-3 text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
              >
                <Award className="h-4 w-4" />
                Score My Assessment
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: ASSESSMENT SUMMARY */}
        {step === 4 && assessmentResult && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-dark p-6 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Assessment Complete
                </p>
                <h3 className="mt-1 text-2xl font-extrabold">
                  Overall Score: {assessmentResult.overallScorePercent}%
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-300">
                  {assessmentResult.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAssessmentResult(null);
                  setAnswers({});
                }}
                className="rounded-xl border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                Retake Quiz
              </button>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold text-brand-dark">Skill-Wise Breakdown</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {assessmentResult.skillBreakdown.map((item) => (
                  <div
                    key={item.domain}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-brand-dark">{item.domain}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.status === 'Strong'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'Developing'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.scorePercent}% · {item.status}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white">
                      <div
                        className={`h-2 rounded-full ${
                          item.status === 'Needs Focus' ? 'bg-amber-500' : 'bg-brand-emerald'
                        }`}
                        style={{ width: `${item.scorePercent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => onComplete(profile, assessmentResult)}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-accent-hover cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Generate Personalised Career Matches
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {step < 4 && (
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep(step - 1) : null)}
              disabled={step === 1}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold ${
                step === 1
                  ? 'text-slate-300 cursor-not-allowed'
                  : 'text-brand-dark hover:bg-slate-100 cursor-pointer'
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}