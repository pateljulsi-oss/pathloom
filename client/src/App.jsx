import { useEffect, useState } from 'react';
import { Menu, Home } from 'lucide-react';
import Navbar from './components/Navbar';
import WorkspaceSidebar from './components/WorkspaceSidebar';
import PageNavigationStrip from './components/PageNavigationStrip';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import OnboardingFlow from './components/OnboardingFlow';
import CareerExplorer from './components/CareerExplorer';
import SkillGapView from './components/SkillGapView';
import RoadmapView from './components/RoadmapView';
import DashboardView from './components/DashboardView';
import ProjectsAndPrepView from './components/ProjectsAndPrepView';
import OpportunityLaunchpad from './components/OpportunityLaunchpad';
import { SettingsView, HelpAndSupportView } from './components/WorkspaceUtilitiesView';

const STORAGE_KEY = 'pathloom_student_state_v1';

const ROUTE_MAP = {
  '/': { view: 'landing', subTab: 'resume' },
  '/onboarding': { view: 'onboarding', subTab: 'resume' },
  '/careers': { view: 'careers', subTab: 'resume' },
  '/skill-gap': { view: 'skill-gap', subTab: 'resume' },
  '/roadmap': { view: 'roadmap', subTab: 'resume' },
  '/dashboard': { view: 'dashboard', subTab: 'resume' },
  '/progress': { view: 'progress', subTab: 'resume' },
  '/consistency': { view: 'consistency', subTab: 'resume' },
  '/prep': { view: 'prep', subTab: 'resume' },
  '/launchpad': { view: 'launchpad', subTab: 'resume' },
  '/launchpad/resume': { view: 'launchpad', subTab: 'resume' },
  '/launchpad/interview': { view: 'launchpad', subTab: 'interview' },
  '/launchpad/tracker': { view: 'launchpad', subTab: 'tracker' },
  '/launchpad/insights': { view: 'launchpad', subTab: 'insights' },
  '/settings': { view: 'settings', subTab: 'resume' },
  '/help': { view: 'help', subTab: 'resume' },
};

const LAUNCHPAD_SUBTAB_LABELS = {
  resume: 'Resume Studio',
  interview: 'Interview Arena',
  tracker: 'Opportunity Tracker',
  insights: 'Career Readiness Insights',
};

function getRouteStateFromPath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  return ROUTE_MAP[clean] || { view: 'not-found', subTab: 'resume' };
}

function getPathFromRouteState(view, subTab = 'resume') {
  if (view === 'launchpad') {
    if (subTab === 'interview') return '/launchpad/interview';
    if (subTab === 'tracker') return '/launchpad/tracker';
    if (subTab === 'insights') return '/launchpad/insights';
    return '/launchpad';
  }
  const match = Object.entries(ROUTE_MAP).find(
    ([, val]) => val.view === view && val.subTab === 'resume'
  );
  return match ? match[0] : '/';
}

function readSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function createSessionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `ss-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [initialCache] = useState(() => readSavedState());
  const initialRoute = getRouteStateFromPath(window.location.pathname);

  const [view, setView] = useState(initialRoute.view);
  const [launchpadSubTab, setLaunchpadSubTab] = useState(initialRoute.subTab);
  const [onboardingStartStep, setOnboardingStartStep] = useState(1);

  // Responsive sidebar states (compact on tablet < 1024px, expanded on desktop)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [syncCode, setSyncCode] = useState(initialCache.syncCode || '');
  const [syncStatus, setSyncStatus] = useState('idle');
  const [restoreError, setRestoreError] = useState('');
  const [restoring, setRestoring] = useState(false);

  const [profile, setProfile] = useState(initialCache.profile || null);
  const [initialAssessment, setInitialAssessment] = useState(
    initialCache.initialAssessment || initialCache.assessment || null
  );
  const [assessment, setAssessment] = useState(initialCache.assessment || null);
  const [careersData, setCareersData] = useState(initialCache.careersData || null);
  const [selectedCareer, setSelectedCareer] = useState(initialCache.selectedCareer || '');
  const [skillGap, setSkillGap] = useState(initialCache.skillGap || null);
  const [roadmap, setRoadmap] = useState(initialCache.roadmap || null);
  const [completedWeeks, setCompletedWeeks] = useState(
    Array.isArray(initialCache.completedWeeks) ? initialCache.completedWeeks : []
  );
  const [projectsData, setProjectsData] = useState(initialCache.projectsData || null);
  const [prepData, setPrepData] = useState(initialCache.prepData || null);

  const [builtProjects, setBuiltProjects] = useState(
    Array.isArray(initialCache.builtProjects) ? initialCache.builtProjects : []
  );
  const [checkedChecklist, setCheckedChecklist] = useState(
    Array.isArray(initialCache.checkedChecklist) ? initialCache.checkedChecklist : []
  );
  const [opportunities, setOpportunities] = useState(
    Array.isArray(initialCache.opportunities) ? initialCache.opportunities : []
  );
  const [resumeData, setResumeData] = useState(initialCache.resumeData || null);
  const [interviewData, setInterviewData] = useState(initialCache.interviewData || null);

  const [studySessions, setStudySessions] = useState(
    Array.isArray(initialCache.studySessions) ? initialCache.studySessions : []
  );
  const [weeklyStudyGoal, setWeeklyStudyGoal] = useState(
    initialCache.weeklyStudyGoal !== undefined ? initialCache.weeklyStudyGoal : null
  );
  const [roadmapStartDate, setRoadmapStartDate] = useState(
    initialCache.roadmapStartDate !== undefined ? initialCache.roadmapStartDate : null
  );
  const [consistencySyncStatus, setConsistencySyncStatus] = useState('idle');
  const [consistencySyncError, setConsistencySyncError] = useState('');

  const [loading, setLoading] = useState({
    careers: false,
    skillGap: false,
    roadmap: false,
    projects: false,
    prep: false,
  });
  const [errors, setErrors] = useState({
    careers: '',
    skillGap: '',
    roadmap: '',
    projects: '',
    prep: '',
  });

  useEffect(() => {
    if (!window.history.state || typeof window.history.state.appDepth !== 'number') {
      window.history.replaceState(
        { view: initialRoute.view, subTab: initialRoute.subTab, appDepth: 0 },
        '',
        window.location.pathname
      );
    }

    const handlePopState = () => {
      const next = getRouteStateFromPath(window.location.pathname);
      setView(next.view);
      setLaunchpadSubTab(next.subTab);
      setMobileSidebarOpen(false);
      if (next.view !== 'consistency') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (view === 'consistency') {
      const timer = setTimeout(() => {
        document.getElementById('consistency-tracker')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [view]);

  useEffect(() => {
    if (view === 'prep' && profile && selectedCareer) {
      if (!projectsData && !loading.projects) fetchProjects(profile, selectedCareer, skillGap);
      if (!prepData && !loading.prep) fetchPrep(profile, selectedCareer, skillGap);
    }
  }, [view]);

  const navigateTo = (target, options = {}) => {
    const targetView = typeof target === 'string' ? target : target.view;
    const targetSubTab =
      typeof target === 'string' ? 'resume' : target.subTab || 'resume';

    const targetPath = getPathFromRouteState(targetView, targetSubTab);
    const currentDepth =
      typeof window.history.state?.appDepth === 'number' ? window.history.state.appDepth : 0;

    setView(targetView);
    setLaunchpadSubTab(targetSubTab);
    setMobileSidebarOpen(false);

    if (targetView !== 'consistency') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (options.replace) {
      window.history.replaceState(
        { view: targetView, subTab: targetSubTab, appDepth: 0 },
        '',
        targetPath
      );
    } else if (window.location.pathname !== targetPath) {
      window.history.pushState(
        { view: targetView, subTab: targetSubTab, appDepth: currentDepth + 1 },
        '',
        targetPath
      );
    }

    if (targetView === 'prep' && profile && selectedCareer) {
      if (!projectsData && !loading.projects) fetchProjects(profile, selectedCareer, skillGap);
      if (!prepData && !loading.prep) fetchPrep(profile, selectedCareer, skillGap);
    }
  };

  const navigateToHomeSection = (sectionId) => {
    if (view !== 'landing') {
      navigateTo('landing');
    }
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleExploreModule = (moduleId) => {
    const unlockKey = moduleId === 'consistency' || moduleId === 'progress' ? 'dashboard' : moduleId;
    if (unlockedTabs.includes(unlockKey)) {
      navigateTo(moduleId);
    } else if (!profile) {
      setOnboardingStartStep(1);
      navigateTo('onboarding');
    } else if (!selectedCareer) {
      navigateTo('careers');
    } else if (
      !roadmap &&
      ['roadmap', 'dashboard', 'progress', 'consistency'].includes(moduleId)
    ) {
      navigateTo('skill-gap');
    } else {
      navigateTo(moduleId);
    }
  };

  const getFallbackParent = (currentView) => {
    switch (currentView) {
      case 'onboarding':
        return careersData ? 'careers' : 'landing';
      case 'careers':
        return 'landing';
      case 'skill-gap':
        return careersData ? 'careers' : 'landing';
      case 'roadmap':
        return skillGap ? 'skill-gap' : 'landing';
      case 'dashboard':
      case 'progress':
        return roadmap ? 'roadmap' : 'landing';
      case 'consistency':
        return 'dashboard';
      case 'prep':
        return roadmap ? 'dashboard' : skillGap ? 'skill-gap' : 'landing';
      case 'launchpad':
        return roadmap ? 'dashboard' : skillGap ? 'prep' : 'landing';
      case 'settings':
      case 'help':
        return roadmap ? 'dashboard' : careersData ? 'careers' : 'landing';
      default:
        return profile && roadmap ? 'dashboard' : 'landing';
    }
  };

  const handleBackNavigation = () => {
    const depth =
      typeof window.history.state?.appDepth === 'number' ? window.history.state.appDepth : 0;
    if (depth > 0) {
      window.history.back();
    } else {
      navigateTo(getFallbackParent(view));
    }
  };

  const getBreadcrumbs = () => {
    switch (view) {
      case 'onboarding':
        return [{ label: 'Home', target: 'landing' }, { label: 'Onboarding & Skill Assessment' }];
      case 'careers':
        return [{ label: 'Home', target: 'landing' }, { label: 'Career Discovery' }];
      case 'skill-gap':
        return [
          { label: 'Home', target: 'landing' },
          { label: 'Career Discovery', target: 'careers' },
          { label: 'Skill-Gap Analysis' },
        ];
      case 'roadmap':
        return [
          { label: 'Home', target: 'landing' },
          { label: 'Career Discovery', target: 'careers' },
          { label: 'Learning Roadmap' },
        ];
      case 'dashboard':
        return [{ label: 'Home', target: 'landing' }, { label: 'Progress Dashboard' }];
      case 'progress':
        return [
          { label: 'Home', target: 'landing' },
          { label: 'Progress Dashboard', target: 'dashboard' },
          { label: 'My Progress' },
        ];
      case 'consistency':
        return [
          { label: 'Home', target: 'landing' },
          { label: 'Progress Dashboard', target: 'dashboard' },
          { label: 'Learning Consistency Tracker' },
        ];
      case 'prep':
        return [
          { label: 'Home', target: 'landing' },
          ...(roadmap ? [{ label: 'Progress Dashboard', target: 'dashboard' }] : []),
          { label: 'Projects & Career Prep' },
        ];
      case 'launchpad':
        return [
          { label: 'Home', target: 'landing' },
          {
            label: 'Opportunity Launchpad',
            target: { view: 'launchpad', subTab: 'resume' },
          },
          { label: LAUNCHPAD_SUBTAB_LABELS[launchpadSubTab] || 'Resume Studio' },
        ];
      case 'settings':
        return [{ label: 'Home', target: 'landing' }, { label: 'Settings' }];
      case 'help':
        return [{ label: 'Home', target: 'landing' }, { label: 'Help & Support' }];
      case 'not-found':
        return [{ label: 'Home', target: 'landing' }, { label: 'Page Not Found' }];
      default:
        return [{ label: 'Home' }];
    }
  };

  const buildStatePayload = (overrideCode = syncCode) => ({
    syncCode: overrideCode,
    profile,
    initialAssessment: initialAssessment || assessment,
    assessment,
    careersData,
    selectedCareer,
    skillGap,
    roadmap,
    completedWeeks,
    projectsData,
    prepData,
    builtProjects,
    checkedChecklist,
    opportunities,
    resumeData,
    interviewData,
    studySessions,
    weeklyStudyGoal,
    roadmapStartDate,
  });

  useEffect(() => {
    if (!profile) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }

    const payload = buildStatePayload();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));

    const timer = setTimeout(async () => {
      try {
        setSyncStatus('saving');
        const res = await fetch('/api/session/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionCode: syncCode || undefined,
            studentName: profile.name,
            weeklyStudyGoal,
            roadmapStartDate,
            data: payload,
          }),
        });
        if (res.ok) {
          const result = await res.json();
          if (result.sessionCode && result.sessionCode !== syncCode) {
            setSyncCode(result.sessionCode);
          }
          setSyncStatus('saved');
        } else {
          setSyncStatus('idle');
        }
      } catch {
        setSyncStatus('idle');
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [
    syncCode,
    profile,
    initialAssessment,
    assessment,
    careersData,
    selectedCareer,
    skillGap,
    roadmap,
    completedWeeks,
    projectsData,
    prepData,
    builtProjects,
    checkedChecklist,
    opportunities,
    resumeData,
    interviewData,
    studySessions,
    weeklyStudyGoal,
    roadmapStartDate,
  ]);

  async function ensureParentSessionCode() {
    if (syncCode) return syncCode;
    const payload = buildStatePayload('');
    const res = await fetch('/api/session/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: profile?.name || 'Student',
        weeklyStudyGoal,
        roadmapStartDate,
        data: payload,
      }),
    });
    const result = await res.json();
    if (!res.ok || !result.sessionCode) {
      throw new Error(result.error || 'Could not initialize cloud session.');
    }
    setSyncCode(result.sessionCode);
    return result.sessionCode;
  }

  async function syncPendingStudySessions(targetCode, sessionsList) {
    const pending = sessionsList.filter((s) => s.pendingSync);
    if (pending.length === 0) return;

    setConsistencySyncStatus('saving');
    setConsistencySyncError('');
    try {
      for (const s of pending) {
        const res = await fetch('/api/consistency/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...s, sessionCode: targetCode }),
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || 'Failed to sync offline study session.');
        }
      }
      const listRes = await fetch(`/api/consistency/${encodeURIComponent(targetCode)}`);
      if (listRes.ok) {
        const fresh = await listRes.json();
        setStudySessions(fresh.studySessions || []);
        if (fresh.weeklyStudyGoal !== null && fresh.weeklyStudyGoal !== undefined) {
          setWeeklyStudyGoal(fresh.weeklyStudyGoal);
        }
        if (fresh.roadmapStartDate !== undefined) {
          setRoadmapStartDate(fresh.roadmapStartDate);
        }
      }
      setConsistencySyncStatus('saved');
    } catch (err) {
      setConsistencySyncStatus('error');
      setConsistencySyncError(err.message);
    }
  }

  useEffect(() => {
    if (!syncCode) return;
    const hasPending = studySessions.some((s) => s.pendingSync);
    if (hasPending) {
      syncPendingStudySessions(syncCode, studySessions);
    }
  }, [syncCode]);

  const handleSaveStudySession = async (sessionInput, isEdit) => {
    const id = sessionInput.id || createSessionId();
    const optimisticRecord = {
      id,
      sessionCode: syncCode || 'LOCAL',
      studyDate: sessionInput.studyDate,
      topic: sessionInput.topic,
      durationMinutes: sessionInput.durationMinutes,
      notes: sessionInput.notes || '',
      linkedWeek: sessionInput.linkedWeek ?? null,
      pendingSync: true,
    };

    setStudySessions((prev) => {
      const exists = prev.some((item) => item.id === id);
      const next = exists
        ? prev.map((item) => (item.id === id ? optimisticRecord : item))
        : [optimisticRecord, ...prev];
      return next.sort((a, b) => b.studyDate.localeCompare(a.studyDate));
    });

    setConsistencySyncStatus('saving');
    setConsistencySyncError('');

    try {
      const activeCode = await ensureParentSessionCode();
      const url = isEdit
        ? `/api/consistency/session/${encodeURIComponent(id)}`
        : '/api/consistency/session';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sessionInput,
          id,
          sessionCode: activeCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cloud save failed.');

      setStudySessions((prev) =>
        prev
          .map((item) => (item.id === id ? { ...data.session, pendingSync: false } : item))
          .sort((a, b) => b.studyDate.localeCompare(a.studyDate))
      );
      setConsistencySyncStatus('saved');
      return { ok: true };
    } catch (err) {
      setConsistencySyncStatus('error');
      setConsistencySyncError(
        `Saved in browser backup, but cloud sync failed: ${err.message}`
      );
      return { ok: true };
    }
  };

  const handleDeleteStudySession = async (id) => {
    const previous = studySessions;
    setStudySessions((prev) => prev.filter((s) => s.id !== id));
    setConsistencySyncStatus('saving');
    setConsistencySyncError('');

    if (!syncCode) {
      setConsistencySyncStatus('idle');
      return;
    }

    try {
      const res = await fetch(
        `/api/consistency/session/${encodeURIComponent(id)}?sessionCode=${encodeURIComponent(syncCode)}`,
        { method: 'DELETE' }
      );
      if (res.status === 404) {
        setConsistencySyncStatus('saved');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not delete from cloud.');
      }
      setConsistencySyncStatus('saved');
    } catch (err) {
      setStudySessions(previous);
      setConsistencySyncStatus('error');
      setConsistencySyncError(`Delete failed: ${err.message}`);
    }
  };

  const handleUpdateGoalAndStartDate = async (newGoal, newStartDate) => {
    setWeeklyStudyGoal(newGoal);
    setRoadmapStartDate(newStartDate);
    setConsistencySyncStatus('saving');
    setConsistencySyncError('');

    try {
      const activeCode = await ensureParentSessionCode();
      const res = await fetch('/api/consistency/goal', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionCode: activeCode,
          weeklyStudyGoal: newGoal,
          roadmapStartDate: newStartDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update weekly goal.');
      setConsistencySyncStatus('saved');
      return { ok: true };
    } catch (err) {
      setConsistencySyncStatus('error');
      setConsistencySyncError(`Goal saved locally, cloud sync error: ${err.message}`);
      return { ok: true };
    }
  };

  const unlockedTabs = [
    ...(careersData ? ['careers'] : []),
    ...(skillGap || loading.skillGap ? ['skill-gap'] : []),
    ...(roadmap || loading.roadmap ? ['roadmap', 'dashboard'] : []),
    ...(skillGap ? ['prep', 'launchpad'] : []),
  ];

  async function fetchCareers(prof, assess) {
    setLoading((l) => ({ ...l, careers: true }));
    setErrors((e) => ({ ...e, careers: '' }));
    try {
      const res = await fetch('/api/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: prof, assessment: assess }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setCareersData(data);
    } catch (err) {
      setErrors((e) => ({ ...e, careers: err.message }));
    } finally {
      setLoading((l) => ({ ...l, careers: false }));
    }
  }

  async function fetchSkillGap(prof, assess, careerTitle) {
    setLoading((l) => ({ ...l, skillGap: true }));
    setErrors((e) => ({ ...e, skillGap: '' }));
    try {
      const res = await fetch('/api/skill-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: prof, assessment: assess, selectedCareer: careerTitle }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setSkillGap(data);
    } catch (err) {
      setErrors((e) => ({ ...e, skillGap: err.message }));
    } finally {
      setLoading((l) => ({ ...l, skillGap: false }));
    }
  }

  async function fetchRoadmap(prof, assess, careerTitle, gapData, completedList) {
    setLoading((l) => ({ ...l, roadmap: true }));
    setErrors((e) => ({ ...e, roadmap: '' }));
    try {
      const res = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: prof,
          assessment: assess,
          selectedCareer: careerTitle,
          skillGap: gapData,
          completedWeekNumbers: completedList,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setRoadmap(data);
    } catch (err) {
      setErrors((e) => ({ ...e, roadmap: err.message }));
    } finally {
      setLoading((l) => ({ ...l, roadmap: false }));
    }
  }

  async function fetchProjects(prof, careerTitle, gapData) {
    setLoading((l) => ({ ...l, projects: true }));
    setErrors((e) => ({ ...e, projects: '' }));
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: prof, selectedCareer: careerTitle, skillGap: gapData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setProjectsData(data);
    } catch (err) {
      setErrors((e) => ({ ...e, projects: err.message }));
    } finally {
      setLoading((l) => ({ ...l, projects: false }));
    }
  }

  async function fetchPrep(prof, careerTitle, gapData) {
    setLoading((l) => ({ ...l, prep: true }));
    setErrors((e) => ({ ...e, prep: '' }));
    try {
      const res = await fetch('/api/career-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: prof, selectedCareer: careerTitle, skillGap: gapData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setPrepData(data);
    } catch (err) {
      setErrors((e) => ({ ...e, prep: err.message }));
    } finally {
      setLoading((l) => ({ ...l, prep: false }));
    }
  }

  const handleRestoreByCode = async (code) => {
    setRestoring(true);
    setRestoreError('');
    try {
      const res = await fetch(`/api/session/${encodeURIComponent(code)}`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Could not restore journey.');
      const d = result.data || {};
      setSyncCode(result.sessionCode);
      setProfile(d.profile || null);
      setAssessment(d.assessment || null);
      setInitialAssessment(d.initialAssessment || d.assessment || null);
      setCareersData(d.careersData || null);
      setSelectedCareer(d.selectedCareer || '');
      setSkillGap(d.skillGap || null);
      setRoadmap(d.roadmap || null);
      setCompletedWeeks(Array.isArray(d.completedWeeks) ? d.completedWeeks : []);
      setProjectsData(d.projectsData || null);
      setPrepData(d.prepData || null);
      setBuiltProjects(Array.isArray(d.builtProjects) ? d.builtProjects : []);
      setCheckedChecklist(Array.isArray(d.checkedChecklist) ? d.checkedChecklist : []);
      setOpportunities(Array.isArray(d.opportunities) ? d.opportunities : []);
      setResumeData(d.resumeData || null);
      setInterviewData(d.interviewData || null);

      const restoredSessions = Array.isArray(result.studySessions)
        ? result.studySessions
        : Array.isArray(d.studySessions)
          ? d.studySessions
          : [];
      setStudySessions(restoredSessions);
      setWeeklyStudyGoal(result.weeklyStudyGoal ?? d.weeklyStudyGoal ?? null);
      setRoadmapStartDate(result.roadmapStartDate ?? d.roadmapStartDate ?? null);
      setConsistencySyncStatus('saved');
      setConsistencySyncError('');

      if (d.roadmap) navigateTo('dashboard');
      else if (d.skillGap) navigateTo('skill-gap');
      else if (d.careersData) navigateTo('careers');
      else navigateTo('onboarding');
    } catch (err) {
      setRestoreError(err.message);
    } finally {
      setRestoring(false);
    }
  };

  const handleOnboardingComplete = (completedProfile, completedAssessment) => {
    setProfile(completedProfile);
    if (!initialAssessment) {
      setInitialAssessment(completedAssessment);
    }
    setAssessment(completedAssessment);
    setSelectedCareer('');
    setSkillGap(null);
    setRoadmap(null);
    setCompletedWeeks([]);
    setProjectsData(null);
    setPrepData(null);
    setResumeData(null);
    navigateTo('careers');
    fetchCareers(completedProfile, completedAssessment);
  };

  const handleSelectCareer = (careerTitle) => {
    const isSame = careerTitle === selectedCareer && skillGap;
    setSelectedCareer(careerTitle);
    navigateTo('skill-gap');
    if (!isSame) {
      setRoadmap(null);
      setCompletedWeeks([]);
      setProjectsData(null);
      setPrepData(null);
      setResumeData(null);
      setInterviewData(null);
      fetchSkillGap(profile, assessment, careerTitle);
    }
  };

  const handleGenerateRoadmap = () => {
    navigateTo('roadmap');
    if (!roadmap) {
      fetchRoadmap(profile, assessment, selectedCareer, skillGap, completedWeeks);
    }
  };

  const handleAdaptRoadmap = (newHours, newWeeks, newExp) => {
    const updatedProfile = {
      ...profile,
      availableHoursPerWeek: newHours,
      targetWeeks: newWeeks,
      experienceLevel: newExp,
    };
    setProfile(updatedProfile);
    const preserved = completedWeeks.filter((w) => w <= newWeeks);
    setCompletedWeeks(preserved);
    fetchRoadmap(updatedProfile, assessment, selectedCareer, skillGap, preserved);
  };

  const handleToggleWeek = (weekNum) => {
    setCompletedWeeks((prev) =>
      prev.includes(weekNum) ? prev.filter((w) => w !== weekNum) : [...prev, weekNum]
    );
  };

  const handleToggleProject = (title) => {
    setBuiltProjects((prev) =>
      prev.includes(title) ? prev.filter((p) => p !== title) : [...prev, title]
    );
  };

  const handleToggleChecklist = (item) => {
    setCheckedChecklist((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleRetakeQuizOnly = () => {
    setOnboardingStartStep(4);
    navigateTo('onboarding');
  };

  const handleResume = () => {
    if (roadmap) navigateTo('dashboard');
    else if (skillGap) navigateTo('skill-gap');
    else if (careersData) navigateTo('careers');
    else navigateTo('onboarding');
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSyncCode('');
    setProfile(null);
    setInitialAssessment(null);
    setAssessment(null);
    setCareersData(null);
    setSelectedCareer('');
    setSkillGap(null);
    setRoadmap(null);
    setCompletedWeeks([]);
    setProjectsData(null);
    setPrepData(null);
    setBuiltProjects([]);
    setCheckedChecklist([]);
    setOpportunities([]);
    setResumeData(null);
    setInterviewData(null);
    setStudySessions([]);
    setWeeklyStudyGoal(null);
    setRoadmapStartDate(null);
    setConsistencySyncStatus('idle');
    setConsistencySyncError('');
    setOnboardingStartStep(1);
    navigateTo('landing', { replace: true });
  };

  const needsProfileGuard =
    [
      'careers',
      'skill-gap',
      'roadmap',
      'dashboard',
      'progress',
      'consistency',
      'prep',
      'launchpad',
      'settings',
    ].includes(view) && !profile;

  const needsCareerGuard =
    profile &&
    ['skill-gap', 'roadmap', 'dashboard', 'progress', 'consistency', 'prep', 'launchpad'].includes(
      view
    ) &&
    !selectedCareer;

  // Show the sidebar only inside the student workspace
  const showWorkspaceSidebar = view !== 'landing';

  return (
    <div className="min-h-screen flex bg-brand-bg text-brand-ink">
      {showWorkspaceSidebar && (
        <WorkspaceSidebar
          activeView={view}
          activeSubTab={launchpadSubTab}
          unlockedTabs={unlockedTabs}
          profile={profile}
          selectedCareer={selectedCareer}
          syncCode={syncCode}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onNavigate={navigateTo}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Original Public Navbar - Homepage Only */}
          {view === 'landing' && (
          <Navbar
    activeView={view}
    onNavigate={navigateTo}
    onNavigateToSection={navigateToHomeSection}
    hasProfile={Boolean(profile)}
    unlockedTabs={unlockedTabs}
    syncCode={syncCode}
    syncStatus={syncStatus}
    onReset={handleReset}
  />
)}
        {/* Mobile Workspace Bar */}
        {showWorkspaceSidebar && (
          <div className="sticky top-0 z-30 flex md:hidden items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-brand-dark transition hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </button>

            <span className="font-display text-sm font-bold tracking-tight text-brand-dark">
              PATHLOOM
            </span>

            <button
              type="button"
              onClick={() => navigateTo('landing')}
              aria-label="Go Home"
              className="rounded-xl border border-slate-200 p-1.5 text-brand-dark transition hover:bg-slate-50 cursor-pointer"
            >
              <Home className="h-4 w-4" />
            </button>
          </div>
        )}


        {view !== 'landing' && (
          <PageNavigationStrip
            breadcrumbs={getBreadcrumbs()}
            onBack={handleBackNavigation}
            onNavigate={navigateTo}
          />
        )}

        <main className="flex-1">
          {view === 'landing' && (
            <LandingPage
              onStart={() => {
                setOnboardingStartStep(1);
                navigateTo('onboarding');
              }}
              hasSavedSession={Boolean(profile && assessment)}
              onResume={handleResume}
              onRestoreByCode={handleRestoreByCode}
              restoreError={restoreError}
              restoring={restoring}
              unlockedTabs={unlockedTabs}
              onExploreModule={handleExploreModule}
            />
          )}

          {view === 'onboarding' && (
            <OnboardingFlow
              key={onboardingStartStep}
              initialProfile={profile}
              initialAssessment={null}
              initialStep={onboardingStartStep}
              onComplete={handleOnboardingComplete}
            />
          )}

          {needsProfileGuard && (
            <div className="mx-auto max-w-xl px-4 py-14 text-center">
              <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-4">
                <h2 className="text-xl font-bold text-brand-dark">
                  Start or Restore Your Journey
                </h2>
                <p className="text-sm text-slate-600">
                  Complete the quick student onboarding &amp; skill assessment—or restore an
                  existing Sync Code from Home—to view this page.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigateTo('landing')}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
                  >
                    Go Home
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOnboardingStartStep(1);
                      navigateTo('onboarding');
                    }}
                    className="rounded-xl bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
                  >
                    Start Assessment
                  </button>
                </div>
              </div>
            </div>
          )}

          {needsCareerGuard && (
            <div className="mx-auto max-w-xl px-4 py-14 text-center">
              <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-4">
                <h2 className="text-xl font-bold text-brand-dark">
                  Select a Target Career First
                </h2>
                <p className="text-sm text-slate-600">
                  Choose one of your recommended career paths in Career Discovery to unlock
                  skill-gap analysis, roadmaps, and career preparation.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('careers')}
                  className="rounded-xl bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
                >
                  Open Career Discovery
                </button>
              </div>
            </div>
          )}

          {view === 'not-found' && (
            <div className="mx-auto max-w-xl px-4 py-14 text-center">
              <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                  404 · Route Not Found
                </p>
                <h2 className="text-2xl font-bold text-brand-dark">
                  This pathway doesn&rsquo;t exist
                </h2>
                <p className="text-sm text-slate-600">
                  Your saved session and progress are completely safe. Jump back Home or straight to
                  your Dashboard.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigateTo('landing')}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
                  >
                    Go Home
                  </button>
                  {profile && roadmap && (
                    <button
                      type="button"
                      onClick={() => navigateTo('dashboard')}
                      className="rounded-xl bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer"
                    >
                      Open Dashboard
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {view === 'careers' && profile && assessment && (
            <CareerExplorer
              profile={profile}
              assessment={assessment}
              careersData={careersData}
              loading={loading.careers}
              error={errors.careers}
              selectedCareer={selectedCareer}
              onRetry={() => fetchCareers(profile, assessment)}
              onEditOnboarding={() => {
                setOnboardingStartStep(1);
                navigateTo('onboarding');
              }}
              onSelectCareer={handleSelectCareer}
            />
          )}

          {view === 'skill-gap' && profile && selectedCareer && (
            <SkillGapView
              selectedCareer={selectedCareer}
              skillGap={skillGap}
              loading={loading.skillGap}
              error={errors.skillGap}
              onRetry={() => fetchSkillGap(profile, assessment, selectedCareer)}
              onChangeCareer={() => navigateTo('careers')}
              onGenerateRoadmap={handleGenerateRoadmap}
            />
          )}

          {view === 'roadmap' && profile && selectedCareer && (
            <RoadmapView
              profile={profile}
              selectedCareer={selectedCareer}
              roadmap={roadmap}
              completedWeeks={completedWeeks}
              loading={loading.roadmap}
              error={errors.roadmap}
              onToggleWeek={handleToggleWeek}
              onAdaptRoadmap={handleAdaptRoadmap}
              onRetakeQuiz={handleRetakeQuizOnly}
              onGoToDashboard={() => navigateTo('dashboard')}
            />
          )}

          {(view === 'dashboard' || view === 'progress' || view === 'consistency') &&
            profile &&
            selectedCareer && (
              <DashboardView
                profile={profile}
                assessment={assessment}
                selectedCareer={selectedCareer}
                skillGap={skillGap}
                roadmap={roadmap}
                completedWeeks={completedWeeks}
                studySessions={studySessions}
                weeklyStudyGoal={weeklyStudyGoal}
                roadmapStartDate={roadmapStartDate}
                consistencySyncStatus={consistencySyncStatus}
                consistencySyncError={consistencySyncError}
                onSaveStudySession={handleSaveStudySession}
                onDeleteStudySession={handleDeleteStudySession}
                onUpdateGoalAndStartDate={handleUpdateGoalAndStartDate}
                onRetryConsistencySync={() =>
                  syncCode ? syncPendingStudySessions(syncCode, studySessions) : null
                }
                onToggleWeek={handleToggleWeek}
                onGoToRoadmap={() => navigateTo('roadmap')}
                onGoToPrep={() => navigateTo('prep')}
              />
            )}

          {view === 'prep' && profile && selectedCareer && (
            <ProjectsAndPrepView
              selectedCareer={selectedCareer}
              projectsData={projectsData}
              prepData={prepData}
              builtProjects={builtProjects}
              onToggleProject={handleToggleProject}
              checkedChecklist={checkedChecklist}
              onToggleChecklist={handleToggleChecklist}
              loadingProjects={loading.projects}
              loadingPrep={loading.prep}
              errorProjects={errors.projects}
              errorPrep={errors.prep}
              onRetryProjects={() => fetchProjects(profile, selectedCareer, skillGap)}
              onRetryPrep={() => fetchPrep(profile, selectedCareer, skillGap)}
              onOpenLaunchpad={() => navigateTo({ view: 'launchpad', subTab: 'resume' })}
            />
          )}

          {view === 'launchpad' && profile && selectedCareer && (
            <OpportunityLaunchpad
              profile={profile}
              initialAssessment={initialAssessment || assessment}
              latestAssessment={assessment}
              selectedCareer={selectedCareer}
              skillGap={skillGap}
              roadmap={roadmap}
              completedWeeks={completedWeeks}
              builtProjects={builtProjects}
              checkedChecklist={checkedChecklist}
              resumeData={resumeData}
              onSaveResumeData={setResumeData}
              interviewData={interviewData}
              onSaveInterviewData={setInterviewData}
              opportunities={opportunities}
              onSaveOpportunities={setOpportunities}
              onRetakeQuiz={handleRetakeQuizOnly}
              activeSubTab={launchpadSubTab}
              onChangeSubTab={(tab) => navigateTo({ view: 'launchpad', subTab: tab })}
            />
          )}

          {view === 'settings' && profile && (
            <SettingsView
              profile={profile}
              syncCode={syncCode}
              onUpdateProfile={setProfile}
              onRetakeQuiz={handleRetakeQuizOnly}
              onReset={handleReset}
            />
          )}

          {view === 'help' && (
            <HelpAndSupportView onNavigateToFaq={() => navigateToHomeSection('faq')} />
          )}
        </main>

        <Footer
          onNavigate={(target) => {
            if (target === 'onboarding') setOnboardingStartStep(1);
            navigateTo(target);
          }}
          onExploreModule={handleExploreModule}
          onNavigateToSection={navigateToHomeSection}
        />
      </div>
    </div>
  );
}