import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import OnboardingFlow from './components/OnboardingFlow';
import CareerExplorer from './components/CareerExplorer';
import SkillGapView from './components/SkillGapView';
import RoadmapView from './components/RoadmapView';
import DashboardView from './components/DashboardView';
import ProjectsAndPrepView from './components/ProjectsAndPrepView';

const STORAGE_KEY = 'pathloom_student_state_v1';

export default function App() {
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [view, setView] = useState('landing');

  const [syncCode, setSyncCode] = useState('');
  const [syncStatus, setSyncStatus] = useState('idle');
  const [restoreError, setRestoreError] = useState('');
  const [restoring, setRestoring] = useState(false);

  const [profile, setProfile] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [careersData, setCareersData] = useState(null);
  const [selectedCareer, setSelectedCareer] = useState('');
  const [skillGap, setSkillGap] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [completedWeeks, setCompletedWeeks] = useState([]);
  const [projectsData, setProjectsData] = useState(null);
  const [prepData, setPrepData] = useState(null);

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
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.syncCode) setSyncCode(parsed.syncCode);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.assessment) setAssessment(parsed.assessment);
        if (parsed.careersData) setCareersData(parsed.careersData);
        if (parsed.selectedCareer) setSelectedCareer(parsed.selectedCareer);
        if (parsed.skillGap) setSkillGap(parsed.skillGap);
        if (parsed.roadmap) setRoadmap(parsed.roadmap);
        if (Array.isArray(parsed.completedWeeks)) setCompletedWeeks(parsed.completedWeeks);
        if (parsed.projectsData) setProjectsData(parsed.projectsData);
        if (parsed.prepData) setPrepData(parsed.prepData);
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setSavedLoaded(true);
    }
  }, []);

  // Save locally + sync to Supabase cloud
  useEffect(() => {
    if (!savedLoaded) return;
    if (!profile) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }

    const payload = {
      syncCode,
      profile,
      assessment,
      careersData,
      selectedCareer,
      skillGap,
      roadmap,
      completedWeeks,
      projectsData,
      prepData,
    };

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
    savedLoaded,
    syncCode,
    profile,
    assessment,
    careersData,
    selectedCareer,
    skillGap,
    roadmap,
    completedWeeks,
    projectsData,
    prepData,
  ]);

  const unlockedTabs = [
    ...(careersData ? ['careers'] : []),
    ...(skillGap || loading.skillGap ? ['skill-gap'] : []),
    ...(roadmap || loading.roadmap ? ['roadmap', 'dashboard'] : []),
    ...(skillGap ? ['prep'] : []),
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
      setCareersData(d.careersData || null);
      setSelectedCareer(d.selectedCareer || '');
      setSkillGap(d.skillGap || null);
      setRoadmap(d.roadmap || null);
      setCompletedWeeks(Array.isArray(d.completedWeeks) ? d.completedWeeks : []);
      setProjectsData(d.projectsData || null);
      setPrepData(d.prepData || null);

      if (d.roadmap) setView('dashboard');
      else if (d.skillGap) setView('skill-gap');
      else if (d.careersData) setView('careers');
      else setView('onboarding');
    } catch (err) {
      setRestoreError(err.message);
    } finally {
      setRestoring(false);
    }
  };

  const handleNavigate = (targetView) => {
    setView(targetView);
    if (targetView === 'prep') {
      if (!projectsData && !loading.projects) fetchProjects(profile, selectedCareer, skillGap);
      if (!prepData && !loading.prep) fetchPrep(profile, selectedCareer, skillGap);
    }
  };

  const handleOnboardingComplete = (completedProfile, completedAssessment) => {
    setProfile(completedProfile);
    setAssessment(completedAssessment);
    setSelectedCareer('');
    setSkillGap(null);
    setRoadmap(null);
    setCompletedWeeks([]);
    setProjectsData(null);
    setPrepData(null);
    setView('careers');
    fetchCareers(completedProfile, completedAssessment);
  };

  const handleSelectCareer = (careerTitle) => {
    const isSame = careerTitle === selectedCareer && skillGap;
    setSelectedCareer(careerTitle);
    setView('skill-gap');
    if (!isSame) {
      setRoadmap(null);
      setCompletedWeeks([]);
      setProjectsData(null);
      setPrepData(null);
      fetchSkillGap(profile, assessment, careerTitle);
    }
  };

  const handleGenerateRoadmap = () => {
    setView('roadmap');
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

  const handleResume = () => {
    if (roadmap) setView('dashboard');
    else if (skillGap) setView('skill-gap');
    else if (careersData) setView('careers');
    else setView('onboarding');
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSyncCode('');
    setProfile(null);
    setAssessment(null);
    setCareersData(null);
    setSelectedCareer('');
    setSkillGap(null);
    setRoadmap(null);
    setCompletedWeeks([]);
    setProjectsData(null);
    setPrepData(null);
    setView('landing');
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-ink">
      <Navbar
        activeView={view}
        onNavigate={handleNavigate}
        hasProfile={Boolean(profile)}
        unlockedTabs={unlockedTabs}
        syncCode={syncCode}
        syncStatus={syncStatus}
        onReset={handleReset}
      />

      {view === 'landing' && (
        <LandingPage
          onStart={() => setView('onboarding')}
          hasSavedSession={Boolean(profile && assessment)}
          onResume={handleResume}
          onRestoreByCode={handleRestoreByCode}
          restoreError={restoreError}
          restoring={restoring}
        />
      )}

      {view === 'onboarding' && (
        <OnboardingFlow
          initialProfile={profile}
          initialAssessment={assessment}
          onComplete={handleOnboardingComplete}
        />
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
          onEditOnboarding={() => setView('onboarding')}
          onSelectCareer={handleSelectCareer}
        />
      )}

      {view === 'skill-gap' && profile && (
        <SkillGapView
          selectedCareer={selectedCareer}
          skillGap={skillGap}
          loading={loading.skillGap}
          error={errors.skillGap}
          onRetry={() => fetchSkillGap(profile, assessment, selectedCareer)}
          onChangeCareer={() => setView('careers')}
          onGenerateRoadmap={handleGenerateRoadmap}
        />
      )}

      {view === 'roadmap' && profile && (
        <RoadmapView
          profile={profile}
          selectedCareer={selectedCareer}
          roadmap={roadmap}
          completedWeeks={completedWeeks}
          loading={loading.roadmap}
          error={errors.roadmap}
          onToggleWeek={handleToggleWeek}
          onAdaptRoadmap={handleAdaptRoadmap}
          onRetakeQuiz={() => setView('onboarding')}
          onGoToDashboard={() => handleNavigate('dashboard')}
        />
      )}

      {view === 'dashboard' && profile && (
        <DashboardView
          profile={profile}
          assessment={assessment}
          selectedCareer={selectedCareer}
          skillGap={skillGap}
          roadmap={roadmap}
          completedWeeks={completedWeeks}
          onToggleWeek={handleToggleWeek}
          onGoToRoadmap={() => handleNavigate('roadmap')}
          onGoToPrep={() => handleNavigate('prep')}
        />
      )}

      {view === 'prep' && profile && (
        <ProjectsAndPrepView
          selectedCareer={selectedCareer}
          projectsData={projectsData}
          prepData={prepData}
          loadingProjects={loading.projects}
          loadingPrep={loading.prep}
          errorProjects={errors.projects}
          errorPrep={errors.prep}
          onRetryProjects={() => fetchProjects(profile, selectedCareer, skillGap)}
          onRetryPrep={() => fetchPrep(profile, selectedCareer, skillGap)}
        />
      )}
    </div>
  );
}