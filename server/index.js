import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import {
  generateCareerRecommendations,
  generateSkillGapAnalysis,
  generateLearningRoadmap,
  generateProjectRecommendations,
  generateCareerPrep,
  generateResumeStudio,
  generateInterviewArenaQuestions,
  evaluateInterviewAnswer,
} from './aiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

const cleanSupabaseUrl = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL.trim()).origin
  : '';

const supabase =
  cleanSupabaseUrl && process.env.SUPABASE_SECRET_KEY
    ? createClient(cleanSupabaseUrl, process.env.SUPABASE_SECRET_KEY.trim())
    : null;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function validateProfile(profile) {
  if (!profile || typeof profile !== 'object') {
    return 'Student profile data is required.';
  }
  if (!profile.name || !String(profile.name).trim()) {
    return 'Please enter your name.';
  }
  const hours = Number(profile.availableHoursPerWeek);
  if (!Number.isFinite(hours) || hours < 1 || hours > 80) {
    return 'Available hours per week must be between 1 and 80.';
  }
  const weeks = Number(profile.targetWeeks);
  if (!Number.isFinite(weeks) || weeks < 1 || weeks > 52) {
    return 'Target learning duration must be between 1 and 52 weeks.';
  }
  return null;
}

function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return false;
  }
  if (y < 2020) return false;
  // Allow up to +2 days for timezone differences, disallow far-future dates
  const maxAllowed = Date.now() + 2 * 24 * 60 * 60 * 1000;
  return dt.getTime() <= maxAllowed;
}

function validateStudySessionInput(body) {
  if (!body || typeof body !== 'object') return 'Study session payload is required.';
  const code = String(body.sessionCode || '').trim().toUpperCase();
  if (!code) return 'A valid student session sync code is required.';

  const id = String(body.id || '').trim();
  if (!id || id.length > 100) return 'A unique study session ID is required.';

  if (!isValidIsoDate(body.studyDate)) {
    return 'Please choose a valid study date (YYYY-MM-DD, not in the future).';
  }

  const topic = String(body.topic || '').trim();
  if (!topic || topic.length > 120) {
    return 'Topic or skill studied must be between 1 and 120 characters.';
  }

  const mins = Number(body.durationMinutes);
  if (!Number.isInteger(mins) || mins < 1 || mins > 720) {
    return 'Duration must be a whole number between 1 minute and 720 minutes (12 hours).';
  }

  if (body.linkedWeek !== null && body.linkedWeek !== undefined && body.linkedWeek !== '') {
    const wk = Number(body.linkedWeek);
    if (!Number.isInteger(wk) || wk < 1 || wk > 52) {
      return 'Linked roadmap week must be a valid week number.';
    }
  }

  return null;
}

function mapRowToSession(row) {
  return {
    id: row.id,
    sessionCode: row.session_code,
    studyDate: row.study_date,
    topic: row.topic,
    durationMinutes: row.duration_minutes,
    notes: row.notes || '',
    linkedWeek: row.linked_week ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function makeSyncCode() {
  return `PL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Pathloom API',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    hasSupabase: Boolean(supabase),
  });
});

app.post('/api/session/save', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ error: 'Cloud persistence is not configured on this server.' });
  }
  try {
    const { sessionCode, studentName, data, weeklyStudyGoal, roadmapStartDate } = req.body;
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Session data is required.' });
    }
    const code = (sessionCode ? String(sessionCode) : makeSyncCode()).trim().toUpperCase();

    const rowPayload = {
      session_code: code,
      student_name: String(studentName || 'Student').slice(0, 100),
      data,
      updated_at: new Date().toISOString(),
    };

    if (weeklyStudyGoal !== undefined && weeklyStudyGoal !== null) {
      const goalNum = Number(weeklyStudyGoal);
      if (Number.isFinite(goalNum) && goalNum >= 1 && goalNum <= 80) {
        rowPayload.weekly_study_goal = goalNum;
      }
    }
    if (roadmapStartDate !== undefined) {
      rowPayload.roadmap_start_date = roadmapStartDate || null;
    }

    const { error } = await supabase
      .from('student_sessions')
      .upsert(rowPayload, { onConflict: 'session_code' });

    if (error) throw error;
    res.json({ sessionCode: code, savedAt: new Date().toISOString() });
  } catch (err) {
    console.error('/api/session/save error:', err);
    res.status(500).json({ error: 'Could not save session to cloud database.' });
  }
});

app.get('/api/session/:code', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ error: 'Cloud persistence is not configured on this server.' });
  }
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'Sync code is required.' });

    const { data: row, error } = await supabase
      .from('student_sessions')
      .select('session_code, data, weekly_study_goal, roadmap_start_date, updated_at')
      .eq('session_code', code)
      .maybeSingle();

    if (error) throw error;
    if (!row) {
      return res.status(404).json({ error: `No saved journey found for code "${code}".` });
    }

    const { data: sessionRows, error: sessionsErr } = await supabase
      .from('study_sessions')
      .select('*')
      .eq('session_code', code)
      .order('study_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (sessionsErr) throw sessionsErr;

    res.json({
      sessionCode: row.session_code,
      data: row.data,
      weeklyStudyGoal: row.weekly_study_goal ?? null,
      roadmapStartDate: row.roadmap_start_date ?? null,
      studySessions: (sessionRows || []).map(mapRowToSession),
      updatedAt: row.updated_at,
    });
  } catch (err) {
    console.error('/api/session/:code error:', err);
    res.status(500).json({ error: 'Could not load session from cloud database.' });
  }
});

// ================= LEARNING CONSISTENCY TRACKER API =================

app.get('/api/consistency/:code', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ error: 'Cloud persistence is not configured on this server.' });
  }
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'Session code is required.' });

    const { data: parent, error: parentErr } = await supabase
      .from('student_sessions')
      .select('weekly_study_goal, roadmap_start_date')
      .eq('session_code', code)
      .maybeSingle();

    if (parentErr) throw parentErr;
    if (!parent) {
      return res.status(404).json({ error: `Student session "${code}" not found.` });
    }

    const { data: rows, error: rowsErr } = await supabase
      .from('study_sessions')
      .select('*')
      .eq('session_code', code)
      .order('study_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (rowsErr) throw rowsErr;

    res.json({
      sessionCode: code,
      weeklyStudyGoal: parent.weekly_study_goal ?? null,
      roadmapStartDate: parent.roadmap_start_date ?? null,
      studySessions: (rows || []).map(mapRowToSession),
    });
  } catch (err) {
    console.error('GET /api/consistency/:code error:', err);
    res.status(500).json({ error: 'Failed to load study consistency records.' });
  }
});

app.post('/api/consistency/session', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ error: 'Cloud persistence is not configured on this server.' });
  }
  try {
    const validationErr = validateStudySessionInput(req.body);
    if (validationErr) return res.status(400).json({ error: validationErr });

    const code = String(req.body.sessionCode).trim().toUpperCase();
    const id = String(req.body.id).trim();

    // Verify ownership if ID already exists to protect session isolation
    const { data: existing, error: existErr } = await supabase
      .from('study_sessions')
      .select('id, session_code')
      .eq('id', id)
      .maybeSingle();

    if (existErr) throw existErr;
    if (existing && existing.session_code !== code) {
      return res.status(403).json({ error: 'Cannot modify a study session belonging to another student.' });
    }

    const linkedWeek =
      req.body.linkedWeek !== null && req.body.linkedWeek !== undefined && req.body.linkedWeek !== ''
        ? Number(req.body.linkedWeek)
        : null;

    const { data: saved, error: upsertErr } = await supabase
      .from('study_sessions')
      .upsert(
        {
          id,
          session_code: code,
          study_date: req.body.studyDate,
          topic: String(req.body.topic).trim(),
          duration_minutes: Number(req.body.durationMinutes),
          notes: String(req.body.notes || '').trim().slice(0, 500),
          linked_week: linkedWeek,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (upsertErr) throw upsertErr;
    res.json({ session: mapRowToSession(saved) });
  } catch (err) {
    console.error('POST /api/consistency/session error:', err);
    res.status(500).json({ error: err.message || 'Could not save study session.' });
  }
});

app.put('/api/consistency/session/:id', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ error: 'Cloud persistence is not configured on this server.' });
  }
  try {
    const id = String(req.params.id || '').trim();
    const validationErr = validateStudySessionInput({ ...req.body, id });
    if (validationErr) return res.status(400).json({ error: validationErr });

    const code = String(req.body.sessionCode).trim().toUpperCase();
    const linkedWeek =
      req.body.linkedWeek !== null && req.body.linkedWeek !== undefined && req.body.linkedWeek !== ''
        ? Number(req.body.linkedWeek)
        : null;

    const { data: updated, error } = await supabase
      .from('study_sessions')
      .update({
        study_date: req.body.studyDate,
        topic: String(req.body.topic).trim(),
        duration_minutes: Number(req.body.durationMinutes),
        notes: String(req.body.notes || '').trim().slice(0, 500),
        linked_week: linkedWeek,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('session_code', code)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return res.status(404).json({ error: 'Study session not found for this student session.' });
    }
    res.json({ session: mapRowToSession(updated) });
  } catch (err) {
    console.error('PUT /api/consistency/session/:id error:', err);
    res.status(500).json({ error: err.message || 'Could not update study session.' });
  }
});

app.delete('/api/consistency/session/:id', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ error: 'Cloud persistence is not configured on this server.' });
  }
  try {
    const id = String(req.params.id || '').trim();
    const code = String(req.query.sessionCode || req.body?.sessionCode || '').trim().toUpperCase();
    if (!id || !code) {
      return res.status(400).json({ error: 'Study session ID and student session code are required.' });
    }

    const { data: deleted, error } = await supabase
      .from('study_sessions')
      .delete()
      .eq('id', id)
      .eq('session_code', code)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!deleted) {
      return res.status(404).json({ error: 'Study session not found for this student session.' });
    }
    res.json({ deletedId: deleted.id });
  } catch (err) {
    console.error('DELETE /api/consistency/session/:id error:', err);
    res.status(500).json({ error: err.message || 'Could not delete study session.' });
  }
});

app.put('/api/consistency/goal', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ error: 'Cloud persistence is not configured on this server.' });
  }
  try {
    const code = String(req.body.sessionCode || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'Student session code is required.' });

    const updates = { updated_at: new Date().toISOString() };

    if (req.body.weeklyStudyGoal !== undefined) {
      const goal = Number(req.body.weeklyStudyGoal);
      if (!Number.isFinite(goal) || goal < 1 || goal > 80) {
        return res.status(400).json({ error: 'Weekly study goal must be between 1 and 80 hours.' });
      }
      updates.weekly_study_goal = Math.round(goal * 10) / 10;
    }

    if (req.body.roadmapStartDate !== undefined) {
      if (req.body.roadmapStartDate === null || req.body.roadmapStartDate === '') {
        updates.roadmap_start_date = null;
      } else if (isValidIsoDate(req.body.roadmapStartDate)) {
        updates.roadmap_start_date = req.body.roadmapStartDate;
      } else {
        return res.status(400).json({ error: 'Roadmap start date must be a valid YYYY-MM-DD date.' });
      }
    }

    const { data: updated, error } = await supabase
      .from('student_sessions')
      .update(updates)
      .eq('session_code', code)
      .select('weekly_study_goal, roadmap_start_date')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return res.status(404).json({ error: 'Student session not found.' });
    }

    res.json({
      weeklyStudyGoal: updated.weekly_study_goal ?? null,
      roadmapStartDate: updated.roadmap_start_date ?? null,
    });
  } catch (err) {
    console.error('PUT /api/consistency/goal error:', err);
    res.status(500).json({ error: err.message || 'Could not update weekly study goal.' });
  }
});

// ================= EXISTING GEMINI API ROUTES =================

app.post('/api/careers', async (req, res) => {
  try {
    const { profile, assessment } = req.body;
    const error = validateProfile(profile);
    if (error) return res.status(400).json({ error });

    const result = await generateCareerRecommendations(profile, assessment);
    res.json(result);
  } catch (err) {
    console.error('/api/careers error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate career recommendations.' });
  }
});

app.post('/api/skill-gap', async (req, res) => {
  try {
    const { profile, assessment, selectedCareer } = req.body;
    const error = validateProfile(profile);
    if (error) return res.status(400).json({ error });
    if (!selectedCareer) return res.status(400).json({ error: 'Please select a target career.' });

    const result = await generateSkillGapAnalysis(profile, assessment, selectedCareer);
    res.json(result);
  } catch (err) {
    console.error('/api/skill-gap error:', err);
    res.status(500).json({ error: err.message || 'Failed to run skill-gap analysis.' });
  }
});

app.post('/api/roadmap', async (req, res) => {
  try {
    const { profile, assessment, selectedCareer, skillGap, completedWeekNumbers } = req.body;
    const error = validateProfile(profile);
    if (error) return res.status(400).json({ error });
    if (!selectedCareer) return res.status(400).json({ error: 'Please select a target career.' });

    const result = await generateLearningRoadmap(
      profile,
      assessment,
      selectedCareer,
      skillGap,
      Array.isArray(completedWeekNumbers) ? completedWeekNumbers : []
    );
    res.json(result);
  } catch (err) {
    console.error('/api/roadmap error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate learning roadmap.' });
  }
});

app.post('/api/projects', async (req, res) => {
  try {
    const { profile, selectedCareer, skillGap } = req.body;
    const error = validateProfile(profile);
    if (error) return res.status(400).json({ error });
    if (!selectedCareer) return res.status(400).json({ error: 'Please select a target career.' });

    const result = await generateProjectRecommendations(profile, selectedCareer, skillGap);
    res.json(result);
  } catch (err) {
    console.error('/api/projects error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate project recommendations.' });
  }
});

app.post('/api/career-prep', async (req, res) => {
  try {
    const { profile, selectedCareer, skillGap } = req.body;
    const error = validateProfile(profile);
    if (error) return res.status(400).json({ error });
    if (!selectedCareer) return res.status(400).json({ error: 'Please select a target career.' });

    const result = await generateCareerPrep(profile, selectedCareer, skillGap);
    res.json(result);
  } catch (err) {
    console.error('/api/career-prep error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate career prep guidance.' });
  }
});

app.post('/api/launchpad/resume', async (req, res) => {
  try {
    const {
      profile,
      assessment,
      selectedCareer,
      skillGap,
      builtProjects,
      completedWeekNumbers,
      roadmap,
    } = req.body;
    const error = validateProfile(profile);
    if (error) return res.status(400).json({ error });
    if (!selectedCareer) return res.status(400).json({ error: 'Please select a target career.' });

    const result = await generateResumeStudio(
      profile,
      assessment,
      selectedCareer,
      skillGap,
      Array.isArray(builtProjects) ? builtProjects : [],
      Array.isArray(completedWeekNumbers) ? completedWeekNumbers : [],
      roadmap || null
    );
    res.json(result);
  } catch (err) {
    console.error('/api/launchpad/resume error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate Resume Studio content.' });
  }
});

app.post('/api/launchpad/interview-questions', async (req, res) => {
  try {
    const { profile, selectedCareer, skillGap } = req.body;
    const error = validateProfile(profile);
    if (error) return res.status(400).json({ error });
    if (!selectedCareer) return res.status(400).json({ error: 'Please select a target career.' });

    const result = await generateInterviewArenaQuestions(profile, selectedCareer, skillGap);
    res.json(result);
  } catch (err) {
    console.error('/api/launchpad/interview-questions error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate interview questions.' });
  }
});

app.post('/api/launchpad/evaluate-answer', async (req, res) => {
  try {
    const { profile, selectedCareer, questionObj, studentAnswer } = req.body;
    const error = validateProfile(profile);
    if (error) return res.status(400).json({ error });
    if (!questionObj?.question) return res.status(400).json({ error: 'Question details are required.' });
    if (!studentAnswer || String(studentAnswer).trim().length < 10) {
      return res.status(400).json({
        error: 'Please write a fuller answer (at least 10 characters) before submitting.',
      });
    }

    const result = await evaluateInterviewAnswer(
      profile,
      selectedCareer,
      questionObj,
      String(studentAnswer).trim()
    );
    res.json(result);
  } catch (err) {
    console.error('/api/launchpad/evaluate-answer error:', err);
    res.status(500).json({ error: err.message || 'Failed to evaluate your interview answer.' });
  }
});

const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Pathloom backend running at http://localhost:${PORT}`);
});