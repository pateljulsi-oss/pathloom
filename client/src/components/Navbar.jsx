import { useState } from 'react';
import { RotateCcw, Cloud, Check } from 'lucide-react';

export function PathloomLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Pathloom logo mark"
      >
        <defs>
          <linearGradient id="pathloomGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4F46E5" />
            <stop offset="1" stopColor="#0F172A" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="10" fill="url(#pathloomGrad)" />
        <path
          d="M9 25C12 18 15 11 18 11C21 11 23 19 27 12"
          stroke="#10B981"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M9 19C13 24 18 24 27 17"
          stroke="#A5B4FC"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="27" cy="12" r="2.5" fill="#FFFFFF" />
      </svg>
      <div>
        <span className="text-lg font-extrabold tracking-tight text-brand-dark">Pathloom</span>
        <span className="hidden sm:block text-[11px] font-medium text-slate-500 -mt-1">
          Your future, woven around you.
        </span>
      </div>
    </div>
  );
}

const NAV_TABS = [
  { id: 'careers', label: 'Careers' },
  { id: 'skill-gap', label: 'Skill Gaps' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'prep', label: 'Projects & Prep' },
  { id: 'launchpad', label: 'Launchpad' },
];

export default function Navbar({
  activeView,
  onNavigate,
  hasProfile,
  unlockedTabs,
  syncCode,
  syncStatus,
  onReset,
}) {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    if (!syncCode) return;
    navigator.clipboard?.writeText(syncCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="cursor-pointer text-left focus:outline-none"
        >
          <PathloomLogo />
        </button>

        {hasProfile && (
          <nav className="flex flex-wrap items-center gap-1.5">
            {NAV_TABS.map((tab) => {
              const isUnlocked = unlockedTabs.includes(tab.id);
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => onNavigate(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-accent text-white shadow-sm'
                      : isUnlocked
                        ? 'text-brand-ink hover:bg-indigo-50 hover:text-brand-accent cursor-pointer'
                        : 'text-slate-300 cursor-not-allowed'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            {syncCode && (
              <button
                type="button"
                onClick={copyCode}
                title="Click to copy your Cloud Sync Code"
                className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Cloud className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : `${syncStatus === 'saving' ? 'Saving...' : syncCode}`}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              title="Start over"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}