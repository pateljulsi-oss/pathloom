import { useState } from 'react';
import {
  Settings,
  HelpCircle,
  Cloud,
  Copy,
  Check,
  RotateCcw,
  Award,
  ExternalLink,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';

export function SettingsView({
  profile,
  syncCode,
  onUpdateProfile,
  onRetakeQuiz,
  onReset,
}) {
  const [name, setName] = useState(profile?.name || '');
  const [educationLevel, setEducationLevel] = useState(
    profile?.educationLevel || 'Undergraduate Student'
  );
  const [experienceLevel, setExperienceLevel] = useState(profile?.experienceLevel || 'Beginner');
  const [hours, setHours] = useState(profile?.availableHoursPerWeek || 12);
  const [savedMsg, setSavedMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onUpdateProfile({
      ...profile,
      name: name.trim(),
      educationLevel,
      experienceLevel,
      availableHoursPerWeek: Number(hours),
    });
    setSavedMsg('Profile preferences updated and synced!');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const copyCode = () => {
    if (!syncCode) return;
    navigator.clipboard?.writeText(syncCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">Preferences</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-brand-dark flex items-center gap-2.5">
          <Settings className="h-6 w-6 text-brand-accent" />
          Workspace Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Update your profile details, manage your Cloud Sync Code, or retake your technical check.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-2xs"
      >
        <h2 className="text-base font-bold text-brand-dark">Student Profile</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Education Level
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              <option>High School Student</option>
              <option>Undergraduate Student</option>
              <option>Postgraduate Student</option>
              <option>Recent Graduate</option>
              <option>Career Switcher / Self-Taught</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Programming Experience
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Weekly Study Hours ({hours} hrs/wk)
            </label>
            <input
              type="range"
              min="4"
              max="40"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full accent-brand-accent mt-2 cursor-pointer"
            />
          </div>
        </div>

        {savedMsg && <p className="text-xs font-semibold text-emerald-700">{savedMsg}</p>}

        <button
          type="submit"
          className="rounded-xl bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-accent-hover transition cursor-pointer"
        >
          Save Profile Changes
        </button>
      </form>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-brand-emerald" />
            <h3 className="text-base font-bold text-brand-dark">Cloud Sync Code</h3>
          </div>
          <p className="text-xs text-slate-600">
            Use this code on the Pathloom Homepage from any device to restore your saved profile,
            roadmap, consistency logs, and launchpad items.
          </p>
          {syncCode ? (
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5">
              <span className="font-mono text-sm font-bold text-emerald-900">{syncCode}</span>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Syncing your code...</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h3 className="text-base font-bold text-brand-dark">Assessment &amp; Session Reset</h3>
          <p className="text-xs text-slate-600">
            Retake your 10-question check to update Readiness Insights, or clear this browser session.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={onRetakeQuiz}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-dark px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Award className="h-3.5 w-3.5" />
              Retake Skill Assessment
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Journey
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HelpAndSupportView({ onNavigateToFaq }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">Documentation</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-brand-dark flex items-center gap-2.5">
          <HelpCircle className="h-6 w-6 text-brand-accent" />
          Help &amp; Support
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Quick guidance on how Pathloom works, data privacy, and where to view source docs.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-emerald" />
            <h2 className="text-base font-bold text-brand-dark">Personalisation &amp; Honesty</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Pathloom recommends careers and roadmaps using your actual profile and technical
            assessment scores. Guidance never claims guaranteed jobs, and Resume Studio never
            invents experience or qualifications.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-accent" />
            <h2 className="text-base font-bold text-brand-dark">Verified Learning Links</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            All roadmap resources are filtered on our backend against official documentation and
            trusted free platforms (MDN, Python Docs, React Docs, freeCodeCamp, Kaggle Learn,
            SQLBolt, PortSwigger).
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-brand-dark">Need quick answers?</h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Browse our Homepage FAQ or inspect the open-source repository on GitHub.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onNavigateToFaq}
            className="rounded-xl bg-brand-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
          >
            View Homepage FAQ
          </button>
          <a
            href="https://github.com/pateljulsi-oss/pathloom"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-brand-dark hover:bg-slate-50"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}