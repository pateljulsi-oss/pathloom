import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Target,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Cloud,
  AlertCircle,
  BookOpen,
} from 'lucide-react';

function toLocalIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(isoStr) {
  const [y, m, d] = String(isoStr).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDaysIso(isoStr, days) {
  const dt = parseLocalDate(isoStr);
  dt.setDate(dt.getDate() + days);
  return toLocalIsoDate(dt);
}

function getMondayIso(isoStr) {
  const dt = parseLocalDate(isoStr);
  const day = dt.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return toLocalIsoDate(dt);
}

function formatShortDate(isoStr) {
  const dt = parseLocalDate(isoStr);
  return dt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

function formatDuration(minutes) {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function LearningConsistencyTracker({
  profile,
  roadmap,
  completedWeeks,
  studySessions,
  weeklyStudyGoal,
  roadmapStartDate,
  syncStatus,
  syncError,
  onSaveSession,
  onDeleteSession,
  onUpdateGoalAndStartDate,
  onRetrySync,
}) {
  const todayIso = toLocalIsoDate();
  const [weekStartIso, setWeekStartIso] = useState(() => getMondayIso(todayIso));
  const [selectedDateIso, setSelectedDateIso] = useState(todayIso);

  const [editingId, setEditingId] = useState('');
  const [formDate, setFormDate] = useState(todayIso);
  const [formTopic, setFormTopic] = useState('');
  const [durationUnit, setDurationUnit] = useState('minutes');
  const [formDuration, setFormDuration] = useState('45');
  const [formLinkedWeek, setFormLinkedWeek] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [formFeedback, setFormFeedback] = useState('');
  const [savingSession, setSavingSession] = useState(false);

  const effectiveGoal = Number(weeklyStudyGoal || profile?.availableHoursPerWeek || 10);
  const [goalInput, setGoalInput] = useState(String(effectiveGoal));
  const [startDateInput, setStartDateInput] = useState(roadmapStartDate || '');
  const [goalMessage, setGoalMessage] = useState('');
  const [goalError, setGoalError] = useState('');
  const [savingGoal, setSavingGoal] = useState(false);

  const weekDays = useMemo(() => {
    return DAY_LABELS.map((label, idx) => {
      const iso = addDaysIso(weekStartIso, idx);
      const daySessions = studySessions.filter((s) => s.studyDate === iso);
      const totalMinutes = daySessions.reduce((sum, s) => sum + Number(s.durationMinutes || 0), 0);
      return {
        label,
        iso,
        shortDate: formatShortDate(iso),
        sessions: daySessions,
        totalMinutes,
        hours: Number((totalMinutes / 60).toFixed(2)),
        isToday: iso === todayIso,
      };
    });
  }, [weekStartIso, studySessions, todayIso]);

  const weekTotalMinutes = weekDays.reduce((sum, d) => sum + d.totalMinutes, 0);
  const weekActualHours = Number((weekTotalMinutes / 60).toFixed(2));
  const remainingHours = Math.max(0, Number((effectiveGoal - weekActualHours).toFixed(2)));
  const goalPercent =
    effectiveGoal > 0 ? Math.min(100, Math.round((weekActualHours / effectiveGoal) * 100)) : 0;
  const targetReached = weekActualHours >= effectiveGoal && effectiveGoal > 0;

  const selectedDaySessions = useMemo(
    () => studySessions.filter((s) => s.studyDate === selectedDateIso),
    [studySessions, selectedDateIso]
  );

  const weeklyTrends = useMemo(() => {
    return [-3, -2, -1, 0].map((offset) => {
      const start = addDaysIso(weekStartIso, offset * 7);
      const end = addDaysIso(start, 6);
      const mins = studySessions
        .filter((s) => s.studyDate >= start && s.studyDate <= end)
        .reduce((sum, s) => sum + Number(s.durationMinutes || 0), 0);
      return {
        label: `${formatShortDate(start)}`,
        hours: Number((mins / 60).toFixed(1)),
      };
    });
  }, [weekStartIso, studySessions]);

  const topTopics = useMemo(() => {
    const map = {};
    studySessions.forEach((s) => {
      const key = String(s.topic || '').trim();
      if (!key) return;
      if (!map[key]) map[key] = { topic: key, minutes: 0, count: 0 };
      map[key].minutes += Number(s.durationMinutes || 0);
      map[key].count += 1;
    });
    return Object.values(map)
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 5);
  }, [studySessions]);

  const maxTopicMinutes = topTopics[0]?.minutes || 1;
  const maxDayHours = Math.max(2, ...weekDays.map((d) => d.hours));
  const maxTrendHours = Math.max(effectiveGoal, ...weeklyTrends.map((w) => w.hours), 1);

  const suggestedTopics = useMemo(() => {
    const list = [...(profile?.currentSkills || [])];
    (roadmap?.weeks || []).slice(0, 3).forEach((w) => {
      (w.topicsToStudy || []).forEach((t) => list.push(t.topic));
    });
    return Array.from(new Set(list)).slice(0, 6);
  }, [profile, roadmap]);

  const milestoneAnalysis = useMemo(() => {
    const weeks = roadmap?.weeks || [];
    const items = weeks.map((w) => {
      const isCompleted = completedWeeks.includes(w.weekNumber);
      const linkedSessions = studySessions.filter((s) => Number(s.linkedWeek) === w.weekNumber);
      const loggedMins = linkedSessions.reduce((sum, s) => sum + Number(s.durationMinutes || 0), 0);

      let dueDateIso = null;
      let isOverdue = false;
      let daysOverdue = 0;

      if (roadmapStartDate) {
        dueDateIso = addDaysIso(roadmapStartDate, w.weekNumber * 7 - 1);
        if (!isCompleted && dueDateIso < todayIso) {
          isOverdue = true;
          const diffMs = parseLocalDate(todayIso).getTime() - parseLocalDate(dueDateIso).getTime();
          daysOverdue = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
        }
      }

      return {
        weekNumber: w.weekNumber,
        theme: w.theme,
        milestone: w.milestone,
        isCompleted,
        isOverdue,
        daysOverdue,
        dueDateIso,
        sessionCount: linkedSessions.length,
        loggedMinutes: loggedMins,
      };
    });

    return {
      overdue: items.filter((i) => i.isOverdue),
      upcoming: items.filter((i) => !i.isCompleted && !i.isOverdue),
      completed: items.filter((i) => i.isCompleted),
    };
  }, [roadmap, completedWeeks, studySessions, roadmapStartDate, todayIso]);

  const resetForm = (targetDate = selectedDateIso) => {
    setEditingId('');
    setFormDate(targetDate);
    setFormTopic('');
    setDurationUnit('minutes');
    setFormDuration('45');
    setFormLinkedWeek('');
    setFormNotes('');
    setFormError('');
  };

  const handleEditClick = (sess) => {
    setEditingId(sess.id);
    setFormDate(sess.studyDate);
    setFormTopic(sess.topic);
    if (sess.durationMinutes >= 60 && sess.durationMinutes % 60 === 0) {
      setDurationUnit('hours');
      setFormDuration(String(sess.durationMinutes / 60));
    } else {
      setDurationUnit('minutes');
      setFormDuration(String(sess.durationMinutes));
    }
    setFormLinkedWeek(sess.linkedWeek ? String(sess.linkedWeek) : '');
    setFormNotes(sess.notes || '');
    setFormError('');
    setFormFeedback('');
  };

  const handleSubmitSession = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormFeedback('');

    if (!formDate || !/^\d{4}-\d{2}-\d{2}$/.test(formDate)) {
      setFormError('Please select a valid study date.');
      return;
    }
    const maxFutureIso = addDaysIso(todayIso, 1);
    if (formDate > maxFutureIso || formDate < '2020-01-01') {
      setFormError('Study date cannot be in the future.');
      return;
    }

    const topicTrimmed = formTopic.trim();
    if (!topicTrimmed) {
      setFormError('Please enter the topic or skill you studied.');
      return;
    }

    const rawDur = Number(formDuration);
    if (!Number.isFinite(rawDur) || rawDur <= 0) {
      setFormError('Please enter a valid positive study duration.');
      return;
    }

    const durationMinutes =
      durationUnit === 'hours' ? Math.round(rawDur * 60) : Math.round(rawDur);
    if (durationMinutes < 1 || durationMinutes > 720) {
      setFormError('Single session duration must be between 1 minute and 12 hours (720 mins).');
      return;
    }

    setSavingSession(true);
    const result = await onSaveSession(
      {
        id: editingId || undefined,
        studyDate: formDate,
        topic: topicTrimmed,
        durationMinutes,
        notes: formNotes.trim(),
        linkedWeek: formLinkedWeek ? Number(formLinkedWeek) : null,
      },
      Boolean(editingId)
    );
    setSavingSession(false);

    if (result?.error) {
      setFormError(result.error);
      return;
    }

    setSelectedDateIso(formDate);
    setWeekStartIso(getMondayIso(formDate));
    setFormFeedback(editingId ? 'Study session updated!' : 'Study session logged!');
    resetForm(formDate);
    setTimeout(() => setFormFeedback(''), 2500);
  };

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    setGoalError('');
    setGoalMessage('');

    const parsedGoal = Number(goalInput);
    if (!Number.isFinite(parsedGoal) || parsedGoal < 1 || parsedGoal > 80) {
      setGoalError('Weekly target must be between 1 and 80 hours.');
      return;
    }

    if (startDateInput && (startDateInput < '2020-01-01' || startDateInput > addDaysIso(todayIso, 30))) {
      setGoalError('Please choose a valid roadmap start date.');
      return;
    }

    setSavingGoal(true);
    const res = await onUpdateGoalAndStartDate(parsedGoal, startDateInput || null);
    setSavingGoal(false);

    if (res?.error) {
      setGoalError(res.error);
    } else {
      setGoalMessage('Target saved!');
      setTimeout(() => setGoalMessage(''), 2200);
    }
  };

  return (
    <section id="consistency-tracker" className="space-y-6 border-t border-slate-200 pt-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            Actual Study Activity
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-brand-dark">
            Learning Consistency Tracker
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Track real study sessions separately from planned roadmap hours. Logging sessions never
            auto-completes milestones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
              syncStatus === 'error'
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : syncStatus === 'saving'
                  ? 'border-indigo-200 bg-indigo-50 text-brand-accent'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            <Cloud className="h-3.5 w-3.5" />
            {syncStatus === 'saving'
              ? 'Syncing...'
              : syncStatus === 'error'
                ? 'Saved Locally (Sync Issue)'
                : 'Synced with Cloud & Browser'}
          </span>
          {syncStatus === 'error' && (
            <button
              type="button"
              onClick={onRetrySync}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" /> Retry
            </button>
          )}
        </div>
      </div>

      {syncError && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
          <span>{syncError}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-brand-accent" />
              <h3 className="text-base font-bold text-brand-dark">
                Weekly Study Goal ({formatShortDate(weekStartIso)} –{' '}
                {formatShortDate(addDaysIso(weekStartIso, 6))})
              </h3>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-brand-accent">
              {goalPercent}% of {effectiveGoal}h target
            </span>
          </div>

          {targetReached && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              Weekly study goal reached! You logged {weekActualHours} hrs out of your{' '}
              {effectiveGoal} hr target this week.
            </div>
          )}

          <div className="h-3 w-full rounded-full bg-slate-100">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                targetReached ? 'bg-brand-emerald' : 'bg-brand-accent'
              }`}
              style={{ width: `${goalPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">Logged This Week</p>
              <p className="text-lg font-extrabold text-brand-dark">{weekActualHours}h</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">Remaining</p>
              <p className="text-lg font-extrabold text-brand-dark">{remainingHours}h</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">Weekly Target</p>
              <p className="text-lg font-extrabold text-brand-accent">{effectiveGoal}h</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSaveGoal}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
        >
          <h3 className="text-sm font-bold text-brand-dark">Goal &amp; Schedule Settings</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Weekly Target (Hours)
              </label>
              <input
                type="number"
                min="1"
                max="80"
                step="0.5"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-brand-dark focus:border-brand-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Roadmap Start Date (Optional)
              </label>
              <input
                type="date"
                value={startDateInput}
                onChange={(e) => setStartDateInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-brand-dark focus:border-brand-accent focus:outline-none"
              />
            </div>
          </div>
          {goalError && <p className="text-xs text-amber-700 font-medium">{goalError}</p>}
          {goalMessage && <p className="text-xs text-emerald-700 font-semibold">{goalMessage}</p>}
          <button
            type="submit"
            disabled={savingGoal}
            className="w-full rounded-xl bg-brand-dark px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer disabled:opacity-60"
          >
            {savingGoal ? 'Saving...' : 'Save Weekly Target & Start Date'}
          </button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-brand-accent" />
              <h3 className="text-base font-bold text-brand-dark">Weekly Learning Calendar</h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setWeekStartIso(addDaysIso(weekStartIso, -7))}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                title="Previous week"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setWeekStartIso(getMondayIso(todayIso));
                  setSelectedDateIso(todayIso);
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-brand-dark hover:bg-slate-50 cursor-pointer"
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setWeekStartIso(addDaysIso(weekStartIso, 7))}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                title="Next week"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const hasActivity = day.totalMinutes > 0;
              const isSelected = day.iso === selectedDateIso;
              return (
                <button
                  key={day.iso}
                  type="button"
                  onClick={() => {
                    setSelectedDateIso(day.iso);
                    if (!editingId) setFormDate(day.iso);
                  }}
                  className={`flex flex-col items-center justify-between rounded-xl border p-2.5 text-center transition cursor-pointer min-h-[86px] ${
                    isSelected
                      ? 'border-brand-accent ring-2 ring-brand-accent/25 bg-indigo-50/40'
                      : hasActivity
                        ? 'border-emerald-200 bg-emerald-50/60 hover:border-emerald-300'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70'
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">
                      {day.label} {day.isToday ? '· Today' : ''}
                    </p>
                    <p className="text-xs font-bold text-brand-dark mt-0.5">{day.shortDate}</p>
                  </div>

                  {hasActivity ? (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" />
                      {formatDuration(day.totalMinutes)}
                    </span>
                  ) : (
                    <span className="mt-2 text-[10px] font-medium text-slate-400">No activity</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-brand-dark">
                Sessions on {formatShortDate(selectedDateIso)} ({selectedDaySessions.length})
              </p>
              <button
                type="button"
                onClick={() => resetForm(selectedDateIso)}
                className="text-xs font-semibold text-brand-accent hover:underline cursor-pointer"
              >
                + Log on {formatShortDate(selectedDateIso)}
              </button>
            </div>

            {selectedDaySessions.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                No study sessions recorded on {formatShortDate(selectedDateIso)}. Days without
                logged sessions stay neutral—log a session whenever you study!
              </p>
            ) : (
              <div className="space-y-2.5">
                {selectedDaySessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-brand-dark">{sess.topic}</span>
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-brand-accent">
                          {formatDuration(sess.durationMinutes)}
                        </span>
                        {sess.linkedWeek && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            Week {sess.linkedWeek}
                          </span>
                        )}
                      </div>
                      {sess.notes && <p className="text-xs text-slate-600">{sess.notes}</p>}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditClick(sess)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                        title="Edit session"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSession(sess.id)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete session"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmitSession}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <Plus className="h-4 w-4 text-brand-accent" />
              {editingId ? 'Edit Study Session' : 'Log Study Session'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm(selectedDateIso)}
                className="text-xs font-semibold text-slate-500 hover:text-brand-dark cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {formError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              {formError}
            </div>
          )}
          {formFeedback && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              {formFeedback}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                value={formDate}
                max={addDaysIso(todayIso, 1)}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration *</label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min="0.25"
                  step={durationUnit === 'hours' ? '0.25' : '5'}
                  value={formDuration}
                  onChange={(e) => setFormDuration(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-accent focus:outline-none"
                />
                <select
                  value={durationUnit}
                  onChange={(e) => setDurationUnit(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium"
                >
                  <option value="minutes">mins</option>
                  <option value="hours">hrs</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Topic or Skill Studied *
            </label>
            <input
              type="text"
              value={formTopic}
              onChange={(e) => setFormTopic(e.target.value)}
              placeholder="e.g., React Hooks, SQL Joins, Figma Wireframes"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-brand-accent focus:outline-none"
            />
            {suggestedTopics.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {suggestedTopics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFormTopic(t)}
                    className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-700 hover:bg-indigo-50 hover:text-brand-accent cursor-pointer"
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Link to Roadmap Milestone (Optional)
            </label>
            <select
              value={formLinkedWeek}
              onChange={(e) => setFormLinkedWeek(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-brand-dark"
            >
              <option value="">General study (not linked)</option>
              {(roadmap?.weeks || []).map((w) => (
                <option key={w.weekNumber} value={w.weekNumber}>
                  Week {w.weekNumber}: {w.theme}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="What clicked today, or what to review next?"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingSession}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-brand-accent-hover cursor-pointer disabled:opacity-60"
          >
            <Clock className="h-4 w-4" />
            {savingSession
              ? 'Saving...'
              : editingId
                ? 'Update Study Session'
                : 'Save Study Session'}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-brand-accent" />
          <div>
            <h3 className="text-base font-bold text-brand-dark">Learning Activity Analytics</h3>
            <p className="text-xs text-slate-500">
              Computed strictly from your saved study sessions
            </p>
          </div>
        </div>

        {studySessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
            <p className="text-sm font-bold text-brand-dark">No study activity logged yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Log your first study session above to unlock daily hours, 4-week trends, and top
              studied skills charts.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 space-y-3">
              <p className="text-xs font-bold text-brand-dark">
                Daily Study Hours ({formatShortDate(weekStartIso)} Week)
              </p>
              <div className="flex items-end justify-between gap-2 h-36 pt-4">
                {weekDays.map((d) => {
                  const heightPct = Math.round((d.hours / maxDayHours) * 100);
                  return (
                    <div key={d.iso} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                      <span className="text-[10px] font-bold text-slate-600">
                        {d.hours > 0 ? `${d.hours}h` : ''}
                      </span>
                      <div className="w-full max-w-[26px] rounded-t-md bg-slate-200/60 h-24 flex items-end overflow-hidden">
                        <div
                          className="w-full rounded-t-md bg-brand-accent transition-all duration-300"
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">{d.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-brand-dark">
                  4-Week Trend vs. {effectiveGoal}h Goal
                </p>
              </div>
              <div className="space-y-2.5 pt-1">
                {weeklyTrends.map((wk) => {
                  const actualPct = Math.min(100, Math.round((wk.hours / maxTrendHours) * 100));
                  const targetPct = Math.min(100, Math.round((effectiveGoal / maxTrendHours) * 100));
                  return (
                    <div key={wk.label} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span className="text-slate-600">Wk of {wk.label}</span>
                        <span className="text-brand-dark">
                          {wk.hours}h / {effectiveGoal}h
                        </span>
                      </div>
                      <div className="relative h-2.5 w-full rounded-full bg-slate-200">
                        <div
                          className={`h-2.5 rounded-full ${
                            wk.hours >= effectiveGoal ? 'bg-brand-emerald' : 'bg-brand-accent'
                          }`}
                          style={{ width: `${actualPct}%` }}
                        />
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-brand-dark"
                          style={{ left: `${targetPct}%` }}
                          title={`Weekly Goal: ${effectiveGoal}h`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 space-y-3">
              <p className="text-xs font-bold text-brand-dark">Most Studied Skills &amp; Topics</p>
              <div className="space-y-2.5 pt-1">
                {topTopics.map((item) => {
                  const pct = Math.round((item.minutes / maxTopicMinutes) * 100);
                  return (
                    <div key={item.topic} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span className="text-brand-dark truncate pr-2">{item.topic}</span>
                        <span className="text-slate-600 shrink-0">
                          {formatDuration(item.minutes)} ({item.count}x)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-200">
                        <div
                          className="h-2 rounded-full bg-brand-emerald"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {roadmap?.weeks?.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-brand-accent" />
              <h3 className="text-base font-bold text-brand-dark">
                Roadmap Schedule &amp; Study Alignment
              </h3>
            </div>
            {!roadmapStartDate && (
              <span className="text-[11px] font-medium text-slate-500">
                Set a Roadmap Start Date above to track due dates &amp; overdue milestones
              </span>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2">
              <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" />
                Overdue Milestones ({milestoneAnalysis.overdue.length})
              </p>
              {!roadmapStartDate ? (
                <p className="text-xs text-slate-600">
                  No start date set yet—Pathloom never invents deadlines.
                </p>
              ) : milestoneAnalysis.overdue.length === 0 ? (
                <p className="text-xs text-emerald-700 font-medium">
                  No overdue milestones based on your {formatShortDate(roadmapStartDate)} start date!
                </p>
              ) : (
                <div className="space-y-2">
                  {milestoneAnalysis.overdue.map((m) => (
                    <div key={m.weekNumber} className="rounded-lg bg-white p-2.5 text-xs border border-amber-200">
                      <p className="font-bold text-brand-dark">
                        Week {m.weekNumber}: {m.theme}
                      </p>
                      <p className="text-[11px] text-amber-700">
                        Due {formatShortDate(m.dueDateIso)} ({m.daysOverdue}d overdue) ·{' '}
                        {m.sessionCount} sessions logged
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-2">
              <p className="text-xs font-bold text-brand-accent">
                Upcoming Milestones ({milestoneAnalysis.upcoming.length})
              </p>
              {milestoneAnalysis.upcoming.length === 0 ? (
                <p className="text-xs text-slate-600">No remaining incomplete milestones.</p>
              ) : (
                <div className="space-y-2">
                  {milestoneAnalysis.upcoming.slice(0, 3).map((m) => (
                    <div key={m.weekNumber} className="rounded-lg bg-white p-2.5 text-xs border border-indigo-100">
                      <p className="font-bold text-brand-dark">
                        Week {m.weekNumber}: {m.theme}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {m.dueDateIso ? `Target: ${formatShortDate(m.dueDateIso)} · ` : ''}
                        {m.sessionCount > 0
                          ? `${formatDuration(m.loggedMinutes)} logged toward this week`
                          : 'No linked study sessions yet'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
              <p className="text-xs font-bold text-emerald-800">
                Completed Milestones ({milestoneAnalysis.completed.length})
              </p>
              {milestoneAnalysis.completed.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Mark weeks complete in the Dashboard or Roadmap when ready.
                </p>
              ) : (
                <div className="space-y-2">
                  {milestoneAnalysis.completed.slice(0, 3).map((m) => (
                    <div key={m.weekNumber} className="rounded-lg bg-white p-2.5 text-xs border border-emerald-200">
                      <p className="font-bold text-emerald-900">
                        Week {m.weekNumber}: {m.theme}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {m.sessionCount} linked study sessions ({formatDuration(m.loggedMinutes)})
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}