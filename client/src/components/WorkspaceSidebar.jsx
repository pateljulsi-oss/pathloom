import { useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  Layers,
  Map,
  TrendingUp,
  CalendarCheck,
  FolderGit2,
  FileText,
  MessageSquare,
  Briefcase,
  Award,
  Settings,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Home,
  Cloud,
  Check,
  ArrowRight,
} from 'lucide-react';

const GROUPS = [
  {
    title: 'WORKSPACE',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, target: 'dashboard', unlockKey: 'dashboard' },
      { id: 'careers', label: 'Career Discovery', icon: Compass, target: 'careers', unlockKey: 'careers' },
      { id: 'skill-gap', label: 'Skill Gap Analysis', icon: Layers, target: 'skill-gap', unlockKey: 'skill-gap' },
      { id: 'roadmap', label: 'My Roadmap', icon: Map, target: 'roadmap', unlockKey: 'roadmap' },
      { id: 'progress', label: 'My Progress', icon: TrendingUp, target: 'progress', unlockKey: 'dashboard' },
      { id: 'consistency', label: 'Learning Consistency Tracker', icon: CalendarCheck, target: 'consistency', unlockKey: 'dashboard' },
    ],
  },
  {
    title: 'CAREER TOOLS',
    items: [
      { id: 'prep', label: 'Projects & Career Prep', icon: FolderGit2, target: 'prep', unlockKey: 'prep' },
      { id: 'launchpad-resume', label: 'Resume Studio', icon: FileText, target: { view: 'launchpad', subTab: 'resume' }, unlockKey: 'launchpad' },
      { id: 'launchpad-interview', label: 'Interview Arena', icon: MessageSquare, target: { view: 'launchpad', subTab: 'interview' }, unlockKey: 'launchpad' },
      { id: 'launchpad-tracker', label: 'Opportunity Tracker', icon: Briefcase, target: { view: 'launchpad', subTab: 'tracker' }, unlockKey: 'launchpad' },
      { id: 'launchpad-insights', label: 'Career Readiness Insights', icon: Award, target: { view: 'launchpad', subTab: 'insights' }, unlockKey: 'launchpad' },
    ],
  },
  {
    title: 'OTHER',
    items: [
      { id: 'settings', label: 'Settings', icon: Settings, target: 'settings', unlockKey: 'profile' },
      { id: 'help', label: 'Help & Support', icon: HelpCircle, target: 'help', unlockKey: 'always' },
    ],
  },
];

export default function WorkspaceSidebar({
  activeView,
  activeSubTab,
  unlockedTabs,
  profile,
  selectedCareer,
  syncCode,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onNavigate,
}) {
  const [copied, setCopied] = useState(false);

  const isItemActive = (id) => {
    if (activeView === 'launchpad') {
      return id === `launchpad-${activeSubTab || 'resume'}`;
    }
    return activeView === id;
  };

  const handleSelect = (target) => {
    onCloseMobile();
    onNavigate(target);
  };

  const copySyncCode = () => {
    if (!syncCode) return;
    navigator.clipboard?.writeText(syncCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const initials = (profile?.name || 'G')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarBody = (isCollapsedView) => (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-200 select-none">
      {/* Top Brand + Collapse Control */}
      <div
        className={`flex items-center border-b border-white/10 px-3.5 py-3.5 ${
          isCollapsedView ? 'justify-center' : 'justify-between'
        }`}
      >
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          title="Pathloom Home"
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent rounded-lg cursor-pointer"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0"
          >
            <rect width="36" height="36" rx="10" fill="#1E293B" />
            <path
              d="M9 25C12 18 15 11 18 11C21 11 23 19 27 12"
              stroke="#10B981"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M9 19C13 24 18 24 27 17"
              stroke="#6366F1"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle cx="27" cy="12" r="2.5" fill="#FFFFFF" />
          </svg>
          {!isCollapsedView && (
            <div>
              <span className="font-display text-base font-bold tracking-tight text-white block leading-none">
                Pathloom
              </span>
              <span className="text-[10px] text-slate-400">Career Platform</span>
            </div>
          )}
        </button>

        {!mobileOpen && !isCollapsedView && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden md:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}

        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="md:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {isCollapsedView && !mobileOpen && (
        <div className="hidden md:flex justify-center pt-2.5">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav aria-label="Workspace sidebar" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        <div>
          <button
            type="button"
            onClick={() => handleSelect('landing')}
            title={isCollapsedView ? 'Homepage' : undefined}
            aria-current={activeView === 'landing' ? 'page' : undefined}
            className={`group relative flex w-full items-center rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer ${
              isCollapsedView ? 'justify-center' : 'gap-2.5'
            } ${
              activeView === 'landing'
                ? 'bg-[#4F46E5] text-white shadow-sm'
                : 'text-slate-300 hover:bg-white/8 hover:text-white'
            }`}
          >
            <Home
              className={`h-4 w-4 shrink-0 ${
                activeView === 'landing' ? 'text-white' : 'text-slate-400 group-hover:text-white'
              }`}
            />
            {!isCollapsedView && <span>Homepage</span>}
            {isCollapsedView && (
              <span className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                Homepage
              </span>
            )}
          </button>
        </div>

        {GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            {!isCollapsedView && (
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">
                {group.title}
              </p>
            )}
            {isCollapsedView && <div className="mx-3 my-1 border-t border-white/10" />}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isUnlocked =
                item.unlockKey === 'always' ||
                (item.unlockKey === 'profile' && Boolean(profile)) ||
                unlockedTabs.includes(item.unlockKey);
              const active = isItemActive(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => handleSelect(item.target)}
                  title={isCollapsedView ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative flex w-full items-center rounded-xl px-3 py-2 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent ${
                    isCollapsedView ? 'justify-center' : 'gap-2.5'
                  } ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-sm'
                      : isUnlocked
                        ? 'text-slate-300 hover:bg-white/8 hover:text-white cursor-pointer'
                        : 'text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? 'text-white'
                        : isUnlocked
                          ? 'text-slate-400 group-hover:text-white'
                          : 'text-slate-600'
                    }`}
                  />
                  {!isCollapsedView && <span className="truncate">{item.label}</span>}

                  {isCollapsedView && (
                    <span className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                      {item.label}
                      {!isUnlocked ? ' (Complete assessment first)' : ''}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom User Profile & Sync Area */}
      <div className="border-t border-white/10 p-3 space-y-2.5">
        {!profile ? (
          !isCollapsedView && (
            <button
              type="button"
              onClick={() => handleSelect('onboarding')}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#4338CA] transition cursor-pointer"
            >
              <span>Start Assessment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )
        ) : (
          syncCode &&
          !isCollapsedView && (
            <button
              type="button"
              onClick={copySyncCode}
              title="Copy Cloud Sync Code"
              className="flex w-full items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Cloud className="h-3.5 w-3.5" />}
                <span>{copied ? 'Sync Code Copied!' : `Sync: ${syncCode}`}</span>
              </span>
            </button>
          )
        )}

        <div
          className={`flex items-center rounded-xl bg-white/5 p-2 ${
            isCollapsedView ? 'justify-center' : 'gap-2.5'
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4F46E5] text-xs font-bold text-white">
            {initials}
          </div>
          {!isCollapsedView && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {profile?.name || 'Guest Visitor'}
              </p>
              <p className="truncate text-[10px] text-slate-400">
                {selectedCareer || (profile ? 'Discovering Career' : 'Start or restore below')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden md:block shrink-0 sticky top-0 h-screen transition-all duration-200 z-30 border-r border-slate-800 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebarBody(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarBody(false)}
          </aside>
        </div>
      )}
    </>
  );
}