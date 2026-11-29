import { useState } from 'react';
import { RotateCcw, Cloud, Check, Home, Menu, X } from 'lucide-react';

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
  const [mobileOpen, setMobileOpen] = useState(false);

  const copyCode = () => {
    if (!syncCode) return;
    navigator.clipboard?.writeText(syncCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleNavClick = (target) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  const isDashboardFamily = activeView === 'dashboard' || activeView === 'consistency';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => handleNavClick('landing')}
          className="cursor-pointer text-left focus:outline-none shrink-0"
        >
          <PathloomLogo />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleNavClick('landing')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
              activeView === 'landing'
                ? 'bg-brand-accent text-white shadow-sm'
                : 'text-brand-ink hover:bg-indigo-50 hover:text-brand-accent'
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </button>

          {hasProfile &&
            NAV_TABS.map((tab) => {
              const isUnlocked = unlockedTabs.includes(tab.id);
              const isActive =
                activeView === tab.id || (tab.id === 'dashboard' && isDashboardFamily);
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => handleNavClick(tab.id)}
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

          {hasProfile && syncCode && (
            <button
              type="button"
              onClick={copyCode}
              title="Click to copy your Cloud Sync Code"
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Cloud className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied!' : syncStatus === 'saving' ? 'Saving...' : syncCode}</span>
            </button>
          )}

          {hasProfile && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onReset();
              }}
              title="Start over"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </nav>

        {/* Mobile Quick Controls */}
        <div className="flex lg:hidden items-center gap-2">
          {hasProfile && syncCode && (
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-[11px] font-bold text-emerald-800 cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3" /> : <Cloud className="h-3 w-3" />}
              <span>{copied ? 'Copied' : syncCode}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNavClick('landing')}
            aria-label="Home"
            className={`rounded-lg border p-2 cursor-pointer ${
              activeView === 'landing'
                ? 'border-brand-accent bg-brand-accent text-white'
                : 'border-slate-200 text-brand-dark hover:bg-slate-50'
            }`}
          >
            <Home className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded-lg border border-slate-200 p-2 text-brand-dark hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          <button
            type="button"
            onClick={() => handleNavClick('landing')}
            className={`flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold cursor-pointer ${
              activeView === 'landing'
                ? 'bg-brand-accent text-white'
                : 'text-brand-dark hover:bg-slate-50'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </button>

          {hasProfile ? (
            <>
              {NAV_TABS.map((tab) => {
                const isUnlocked = unlockedTabs.includes(tab.id);
                const isActive =
                  activeView === tab.id || (tab.id === 'dashboard' && isDashboardFamily);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => handleNavClick(tab.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-brand-accent text-white'
                        : isUnlocked
                          ? 'text-brand-dark hover:bg-slate-50 cursor-pointer'
                          : 'text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                );
              })}

              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onReset();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset Journey</span>
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleNavClick('onboarding')}
              className="flex w-full items-center justify-center rounded-xl bg-brand-accent px-3.5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Start Your Assessment
            </button>
          )}
        </div>
      )}
    </header>
  );
}