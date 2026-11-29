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
    const { sessionCode, studentName, data } = req.body;
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Session data is required.' });
    }
    const code = (sessionCode ? String(sessionCode) : makeSyncCode()).trim().toUpperCase();

    const { error } = await supabase.from('student_sessions').upsert(
      {
        session_code: code,
        student_name: String(studentName || 'Student').slice(0, 100),
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'session_code' }
    );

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
      .select('session_code, data, updated_at')
      .eq('session_code', code)
      .maybeSingle();

    if (error) throw error;
    if (!row) {
      return res.status(404).json({ error: `No saved journey found for code "${code}".` });
    }
    res.json({ sessionCode: row.session_code, data: row.data, updatedAt: row.updated_at });
  } catch (err) {
    console.error('/api/session/:code error:', err);
    res.status(500).json({ error: 'Could not load session from cloud database.' });
  }
});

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
      return res.status(400).json({ error: 'Please write a fuller answer (at least 10 characters) before submitting.' });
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