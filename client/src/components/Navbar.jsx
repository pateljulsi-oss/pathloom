import { useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  Cloud,
  Check,
  Home,
  Menu,
  X,
  Compass,
  Map,
  LayoutDashboard,
  ChevronDown,
  Layers,
  FolderGit2,
  Rocket,
  CalendarCheck,
  ArrowRight,
} from 'lucide-react';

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
        <rect width="36" height="36" rx="10" fill="#0F172A" />
        <path
          d="M9 25C12 18 15 11 18 11C21 11 23 19 27 12"
          stroke="#10B981"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M9 19C13 24 18 24 27 17"
          stroke="#4F46E5"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="27" cy="12" r="2.5" fill="#FFFFFF" />
      </svg>
      <div>
        <span className="font-display text-lg font-bold tracking-tight text-brand-dark">Pathloom</span>
        <span className="hidden sm:block text-[11px] font-medium text-slate-500 -mt-1">
          Your future, woven around you.
        </span>
      </div>
    </div>
  );
}

const PRIMARY_LINKS = [
  { id: 'careers', label: 'Careers', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

const WORKSPACE_ITEMS = [
  {
    id: 'skill-gap',
    label: 'Skill-Gap Analysis',
    desc: 'Strengths vs. target role gaps',
    icon: Layers,
    unlockKey: 'skill-gap',
  },
  {
    id: 'consistency',
    label: 'Consistency Tracker',
    desc: 'Study calendar, goals & charts',
    icon: CalendarCheck,
    unlockKey: 'dashboard',
  },
  {
    id: 'prep',
    label: 'Projects & Career Prep',
    desc: 'Portfolio builders & checklists',
    icon: FolderGit2,
    unlockKey: 'prep',
  },
  {
    id: 'launchpad',
    label: 'Opportunity Launchpad',
    desc: 'Resume Studio, Interviews & Tracker',
    icon: Rocket,
    unlockKey: 'launchpad',
  },
];

const PUBLIC_SECTIONS = [
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Features' },
  { id: 'faq', label: 'FAQ' },
];

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2';

export default function Navbar({
  activeView,
  onNavigate,
  onNavigateToSection,
  hasProfile,
  unlockedTabs,
  syncCode,
  syncStatus,
  onReset,
}) {
  const [copied, setCopied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const copyCode = () => {
    if (!syncCode) return;
    navigator.clipboard?.writeText(syncCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleNavClick = (target) => {
    setMobileOpen(false);
    setDropdownOpen(false);
    onNavigate(target);
  };

  const handleSectionClick = (sectionId) => {
    setMobileOpen(false);
    setDropdownOpen(false);
    if (onNavigateToSection) onNavigateToSection(sectionId);
  };

  const isWorkspaceActive = ['skill-gap', 'consistency', 'prep', 'launchpad'].includes(activeView);
  const hasAnyWorkspaceUnlocked = WORKSPACE_ITEMS.some((item) =>
    unlockedTabs.includes(item.unlockKey)
  );

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-all duration-200 backdrop-blur ${
        scrolled
          ? 'border-slate-200 bg-white shadow-md shadow-slate-900/5'
          : 'border-slate-200/70 bg-white/95 shadow-none'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('landing')}
          className={`rounded-xl px-1 py-0.5 text-left transition cursor-pointer shrink-0 ${FOCUS_RING}`}
        >
          <PathloomLogo />
        </button>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleNavClick('landing')}
            aria-current={activeView === 'landing' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${FOCUS_RING} ${
              activeView === 'landing'
                ? 'bg-brand-accent text-white shadow-xs'
                : 'text-brand-ink hover:bg-slate-100 hover:text-brand-dark'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </button>

          {hasProfile ? (
            <>
              {PRIMARY_LINKS.map((link) => {
                const Icon = link.icon;
                const isUnlocked = unlockedTabs.includes(link.id);
                const isActive = activeView === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => handleNavClick(link.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${FOCUS_RING} ${
                      isActive
                        ? 'bg-brand-accent text-white shadow-xs'
                        : isUnlocked
                          ? 'text-brand-ink hover:bg-slate-100 hover:text-brand-dark cursor-pointer'
                          : 'text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{link.label}</span>
                  </button>
                );
              })}

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  disabled={!hasAnyWorkspaceUnlocked}
                  aria-haspopup="true"
                  aria-expanded={dropdownOpen}
                  onClick={() => setDropdownOpen((o) => !o)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${FOCUS_RING} ${
                    isWorkspaceActive
                      ? 'bg-indigo-50 text-brand-accent border border-indigo-200'
                      : hasAnyWorkspaceUnlocked
                        ? 'text-brand-ink hover:bg-slate-100 hover:text-brand-dark cursor-pointer'
                        : 'text-slate-300 cursor-not-allowed'
                  }`}
                >
                  <span>Workspace</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-150 ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10"
                  >
                    {WORKSPACE_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const isUnlocked = unlockedTabs.includes(item.unlockKey);
                      const isActive = activeView === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          disabled={!isUnlocked}
                          onClick={() => handleNavClick(item.id)}
                          className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${FOCUS_RING} ${
                            isActive
                              ? 'bg-indigo-50 text-brand-accent'
                              : isUnlocked
                                ? 'text-brand-dark hover:bg-slate-50 cursor-pointer'
                                : 'text-slate-300 cursor-not-allowed'
                          }`}
                        >
                          <div
                            className={`mt-0.5 rounded-lg p-1.5 ${
                              isActive
                                ? 'bg-brand-accent text-white'
                                : isUnlocked
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-slate-50 text-slate-300'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs font-bold leading-tight">{item.label}</p>
                            <p
                              className={`mt-0.5 text-[11px] ${
                                isUnlocked ? 'text-slate-500' : 'text-slate-300'
                              }`}
                            >
                              {item.desc}
                            </p>
                          </div>
                          {isActive && (
                            <span className="mt-1.5 h-2 w-2 rounded-full bg-brand-emerald" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="ml-2 flex items-center gap-1.5 border-l border-slate-200 pl-3">
                {syncCode && (
                  <button
                    type="button"
                    onClick={copyCode}
                    title="Copy your Cloud Sync Code"
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer ${FOCUS_RING}`}
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Cloud className="h-3.5 w-3.5" />}
                    <span>
                      {copied ? 'Copied!' : syncStatus === 'saving' ? 'Saving...' : syncCode}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    setMobileOpen(false);
                    onReset();
                  }}
                  title="Reset journey"
                  className={`inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-brand-dark transition cursor-pointer ${FOCUS_RING}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {PUBLIC_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSectionClick(sec.id)}
                  className={`rounded-xl px-3 py-2 text-sm font-medium text-brand-ink hover:bg-slate-100 hover:text-brand-dark transition cursor-pointer ${FOCUS_RING}`}
                >
                  {sec.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick('onboarding')}
                className={`ml-2 inline-flex items-center gap-1.5 rounded-xl bg-brand-dark px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition cursor-pointer ${FOCUS_RING}`}
              >
                <span>Start Assessment</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </nav>

        {/* Mobile Quick Controls */}
        <div className="flex lg:hidden items-center gap-2">
          {hasProfile && syncCode && (
            <button
              type="button"
              onClick={copyCode}
              className={`inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-[11px] font-bold text-emerald-800 cursor-pointer ${FOCUS_RING}`}
            >
              {copied ? <Check className="h-3 w-3" /> : <Cloud className="h-3 w-3" />}
              <span>{copied ? 'Copied' : syncCode}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNavClick('landing')}
            aria-label="Go to Home"
            className={`rounded-xl border p-2 transition cursor-pointer ${FOCUS_RING} ${
              activeView === 'landing'
                ? 'border-brand-accent bg-brand-accent text-white'
                : 'border-slate-200 text-brand-dark hover:bg-slate-50'
            }`}
          >
            <Home className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((o) => !o)}
            className={`rounded-xl border border-slate-200 p-2 text-brand-dark hover:bg-slate-50 transition cursor-pointer ${FOCUS_RING}`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 shadow-lg">
          <div className="space-y-1">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {hasProfile ? 'Core Pathway' : 'Explore Pathloom'}
            </p>
            <button
              type="button"
              onClick={() => handleNavClick('landing')}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer ${FOCUS_RING} ${
                activeView === 'landing'
                  ? 'bg-brand-accent text-white'
                  : 'text-brand-dark hover:bg-slate-50'
              }`}
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </button>

            {!hasProfile &&
              PUBLIC_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSectionClick(sec.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-brand-dark hover:bg-slate-50 transition cursor-pointer ${FOCUS_RING}`}
                >
                  <span>{sec.label}</span>
                </button>
              ))}

            {hasProfile &&
              [
                { id: 'careers', label: 'Career Discovery', icon: Compass, unlockKey: 'careers' },
                { id: 'skill-gap', label: 'Skill-Gap Analysis', icon: Layers, unlockKey: 'skill-gap' },
                { id: 'roadmap', label: 'Learning Roadmap', icon: Map, unlockKey: 'roadmap' },
              ].map((item) => {
                const Icon = item.icon;
                const isUnlocked = unlockedTabs.includes(item.unlockKey);
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${FOCUS_RING} ${
                      isActive
                        ? 'bg-brand-accent text-white'
                        : isUnlocked
                          ? 'text-brand-dark hover:bg-slate-50 cursor-pointer'
                          : 'text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
          </div>

          {hasProfile ? (
            <>
              <div className="space-y-1 border-t border-slate-100 pt-3">
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Progress &amp; Launch
                </p>
                {[
                  { id: 'dashboard', label: 'Progress Dashboard', icon: LayoutDashboard, unlockKey: 'dashboard' },
                  { id: 'consistency', label: 'Learning Consistency Tracker', icon: CalendarCheck, unlockKey: 'dashboard' },
                  { id: 'prep', label: 'Projects & Career Prep', icon: FolderGit2, unlockKey: 'prep' },
                  { id: 'launchpad', label: 'Opportunity Launchpad', icon: Rocket, unlockKey: 'launchpad' },
                ].map((item) => {
                  const Icon = item.icon;
                  const isUnlocked = unlockedTabs.includes(item.unlockKey);
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => handleNavClick(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${FOCUS_RING} ${
                        isActive
                          ? 'bg-brand-accent text-white'
                          : isUnlocked
                            ? 'text-brand-dark hover:bg-slate-50 cursor-pointer'
                            : 'text-slate-300 cursor-not-allowed'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onReset();
                  }}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer ${FOCUS_RING}`}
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
              className={`flex w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 py-3 text-sm font-semibold text-white cursor-pointer ${FOCUS_RING}`}
            >
              <span>Start Your Assessment</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </header>
  );
}