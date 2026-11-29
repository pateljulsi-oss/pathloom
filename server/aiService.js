import { GoogleGenAI } from '@google/genai';

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-4-hydrogen'];

// Verified reputable platforms & official documentation domains
const VERIFIED_DOMAINS = [
  'docs.python.org',
  'developer.mozilla.org',
  'react.dev',
  'tailwindcss.com',
  'nodejs.org',
  'freecodecamp.org',
  'www.freecodecamp.org',
  'roadmap.sh',
  'kaggle.com',
  'www.kaggle.com',
  'scikit-learn.org',
  'pytorch.org',
  'tensorflow.org',
  'www.tensorflow.org',
  'learn.microsoft.com',
  'cloud.google.com',
  'portswigger.net',
  'owasp.org',
  'www.postgresql.org',
  'supabase.com',
  'git-scm.com',
  'cs50.harvard.edu',
  'sqlbolt.com',
  'exercism.org',
  'huggingface.co',
  'www.khanacademy.org',
  'fast.ai',
  'course.fast.ai',
];

const CURATED_FALLBACK_RESOURCES = [
  { keywords: ['python'], title: 'Official Python Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'Official Docs' },
  { keywords: ['react', 'frontend', 'ui'], title: 'React Official Learn Guide', url: 'https://react.dev/learn', type: 'Official Docs' },
  { keywords: ['javascript', 'js', 'html', 'css', 'web'], title: 'MDN Web Docs — Learn Web Development', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development', type: 'Official Docs' },
  { keywords: ['node', 'express', 'backend', 'api'], title: 'Node.js Official Learning Docs', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', type: 'Official Docs' },
  { keywords: ['tailwind'], title: 'Tailwind CSS Documentation', url: 'https://tailwindcss.com/docs/installation', type: 'Official Docs' },
  { keywords: ['sql', 'database', 'postgres'], title: 'SQLBolt Interactive SQL Lessons', url: 'https://sqlbolt.com/', type: 'Interactive Practice' },
  { keywords: ['data', 'pandas', 'kaggle', 'machine learning', 'ml', 'ai'], title: 'Kaggle Learn — Free Micro-Courses', url: 'https://www.kaggle.com/learn', type: 'Free Course' },
  { keywords: ['scikit', 'sklearn'], title: 'Scikit-learn Official User Guide', url: 'https://scikit-learn.org/stable/user_guide.html', type: 'Official Docs' },
  { keywords: ['pytorch', 'deep learning', 'neural'], title: 'PyTorch Official Tutorials', url: 'https://pytorch.org/tutorials/', type: 'Official Docs' },
  { keywords: ['security', 'cyber', 'owasp', 'pentest'], title: 'PortSwigger Web Security Academy (Free)', url: 'https://portswigger.net/web-security', type: 'Interactive Lab' },
  { keywords: ['cloud', 'gcp', 'devops', 'docker'], title: 'Google Cloud Skills & Architecture Docs', url: 'https://cloud.google.com/docs', type: 'Official Docs' },
  { keywords: ['git', 'github'], title: 'Official Git Reference & Book', url: 'https://git-scm.com/doc', type: 'Official Docs' },
  { keywords: ['cs50', 'computer science', 'algorithm'], title: 'Harvard CS50x OpenCourseWare', url: 'https://cs50.harvard.edu/x/', type: 'Free Course' },
];

function sanitizeResource(res, topicHint = '') {
  const rawUrl = typeof res?.url === 'string' ? res.url.trim() : '';
  let isVerified = false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      isVerified = VERIFIED_DOMAINS.some(
        (d) => parsed.hostname === d || parsed.hostname.endsWith(`.${d}`)
      );
    }
  } catch {
    isVerified = false;
  }

  if (isVerified) {
    return {
      title: String(res.title || 'Verified Learning Resource').slice(0, 120),
      url: rawUrl,
      type: String(res.type || 'Documentation'),
      isFree: true,
    };
  }

  const hint = `${topicHint} ${res?.title || ''}`.toLowerCase();
  const match = CURATED_FALLBACK_RESOURCES.find((item) =>
    item.keywords.some((kw) => hint.includes(kw))
  );

  if (match) {
    return { title: match.title, url: match.url, type: match.type, isFree: true };
  }

  return {
    title: 'freeCodeCamp Free Interactive Curriculum',
    url: 'https://www.freecodecamp.org/learn/',
    type: 'Free Course',
    isFree: true,
  };
}

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing in server/.env');
  }
  return new GoogleGenAI({ apiKey });
}

async function generateStructuredJson(prompt, responseJsonSchema) {
  const ai = getClient();
  let lastError = null;

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.4,
          responseMimeType: 'application/json',
          responseJsonSchema,
        },
      });

      const text = response.text?.trim();
      if (!text) throw new Error('Empty response from Gemini');

      const parsed = JSON.parse(text);
      return { data: parsed, modelUsed: model };
    } catch (err) {
      lastError = err;
      console.warn(`Model ${model} failed:`, err.message);
    }
  }

  throw new Error(lastError?.message || 'All Gemini models failed to respond');
}

function formatStudentContext(profile, assessment) {
  return JSON.stringify(
    {
      name: profile.name,
      educationLevel: profile.educationLevel,
      experienceLevel: profile.experienceLevel,
      currentSkills: profile.currentSkills,
      interests: profile.interests,
      dreamCareer: profile.dreamCareer || 'Undecided',
      availableHoursPerWeek: Number(profile.availableHoursPerWeek),
      targetWeeks: Number(profile.targetWeeks),
      learningPreferences: profile.learningPreferences,
      technicalAssessment: assessment
        ? {
            overallScorePercent: assessment.overallScorePercent,
            skillBreakdown: assessment.skillBreakdown,
            identifiedKnowledgeGaps: assessment.knowledgeGaps,
            summary: assessment.summary,
          }
        : 'Not completed yet',
    },
    null,
    2
  );
}

export async function generateCareerRecommendations(profile, assessment) {
  const schema = {
    type: 'object',
    properties: {
      transparencyNote: { type: 'string' },
      recommendations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            matchScore: { type: 'integer' },
            summary: { type: 'string' },
            interestAlignment: { type: 'string' },
            relevantSkills: { type: 'array', items: { type: 'string' } },
            skillsToImprove: { type: 'array', items: { type: 'string' } },
            nextSteps: { type: 'string' },
          },
          required: [
            'title',
            'matchScore',
            'summary',
            'interestAlignment',
            'relevantSkills',
            'skillsToImprove',
            'nextSteps',
          ],
        },
      },
    },
    required: ['transparencyNote', 'recommendations'],
  };

  const prompt = `You are Pathloom's career guidance engine. Analyze this student's profile and technical assessment results carefully.
Recommend 4 realistic technology careers tailored specifically to their interests, self-reported skills, and assessment performance (do NOT recommend generic roles that ignore their profile).
Never claim guaranteed job outcomes; present clear, evidence-based guidance.
If they selected a dreamCareer, include it among the 4 and evaluate it honestly alongside 3 strong alternatives.

Student Data:
${formatStudentContext(profile, assessment)}`;

  const { data, modelUsed } = await generateStructuredJson(prompt, schema);
  if (!Array.isArray(data.recommendations) || data.recommendations.length === 0) {
    throw new Error('Invalid career recommendations structure');
  }

  data.recommendations = data.recommendations.slice(0, 4).map((c) => ({
    ...c,
    matchScore: Math.max(40, Math.min(98, Number(c.matchScore) || 70)),
    relevantSkills: Array.isArray(c.relevantSkills) ? c.relevantSkills : [],
    skillsToImprove: Array.isArray(c.skillsToImprove) ? c.skillsToImprove : [],
  }));

  return { ...data, modelUsed };
}

export async function generateSkillGapAnalysis(profile, assessment, selectedCareer) {
  const schema = {
    type: 'object',
    properties: {
      targetCareer: { type: 'string' },
      readinessPercent: { type: 'integer' },
      explanation: { type: 'string' },
      existingStrengths: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            skill: { type: 'string' },
            currentLevel: { type: 'string' },
            evidence: { type: 'string' },
          },
          required: ['skill', 'currentLevel', 'evidence'],
        },
      },
      missingSkills: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            skill: { type: 'string' },
            priority: { type: 'string', enum: ['High', 'Medium', 'Low'] },
            requiredLevel: { type: 'string' },
            gapReason: { type: 'string' },
          },
          required: ['skill', 'priority', 'requiredLevel', 'gapReason'],
        },
      },
      recommendedLearningAreas: {
        type: 'array',
        items: { type: 'string' },
      },
    },
    required: [
      'targetCareer',
      'readinessPercent',
      'explanation',
      'existingStrengths',
      'missingSkills',
      'recommendedLearningAreas',
    ],
  };

  const prompt = `Compare the student's current self-reported skills AND technical skill assessment scores against the skills required for the career: "${selectedCareer}".
Be honest, specific, and beginner-friendly. Reference actual assessment strengths or gaps if present.

Student Data:
${formatStudentContext(profile, assessment)}`;

  const { data, modelUsed } = await generateStructuredJson(prompt, schema);
  return {
    ...data,
    readinessPercent: Math.max(5, Math.min(95, Number(data.readinessPercent) || 35)),
    modelUsed,
  };
}

export async function generateLearningRoadmap(
  profile,
  assessment,
  selectedCareer,
  skillGap,
  completedWeekNumbers = []
) {
  const totalWeeks = Math.max(2, Math.min(16, Number(profile.targetWeeks) || 8));
  const hoursPerWeek = Math.max(3, Math.min(50, Number(profile.availableHoursPerWeek) || 10));

  const schema = {
    type: 'object',
    properties: {
      careerGoal: { type: 'string' },
      weeklyHoursBudget: { type: 'number' },
      totalWeeks: { type: 'integer' },
      adaptationNote: { type: 'string' },
      weeks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            weekNumber: { type: 'integer' },
            theme: { type: 'string' },
            learningObjectives: { type: 'array', items: { type: 'string' } },
            topicsToStudy: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  topic: { type: 'string' },
                  hours: { type: 'number' },
                },
                required: ['topic', 'hours'],
              },
            },
            practicalExercises: { type: 'array', items: { type: 'string' } },
            learningResources: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  url: { type: 'string' },
                  type: { type: 'string' },
                },
                required: ['title', 'url', 'type'],
              },
            },
            miniProject: { type: 'string' },
            milestone: { type: 'string' },
          },
          required: [
            'weekNumber',
            'theme',
            'learningObjectives',
            'topicsToStudy',
            'practicalExercises',
            'learningResources',
            'miniProject',
            'milestone',
          ],
        },
      },
    },
    required: ['careerGoal', 'weeklyHoursBudget', 'totalWeeks', 'adaptationNote', 'weeks'],
  };

  const prompt = `Build a realistic, week-by-week personalised learning roadmap for "${selectedCareer}" spanning EXACTLY ${totalWeeks} weeks at EXACTLY ${hoursPerWeek} hours per week.
CRITICAL RULES:
1. For EVERY week, the sum of hours across topicsToStudy MUST add up to approximately ${hoursPerWeek} hours (within +/- 0.5 hours).
2. Tailor pacing to the student's experienceLevel, learningPreferences, and skill-gap priorities.
3. For learningResources, ONLY provide real, working URLs from official documentation or reputable free platforms such as docs.python.org, developer.mozilla.org, react.dev, tailwindcss.com, nodejs.org, freecodecamp.org, roadmap.sh, kaggle.com/learn, scikit-learn.org, pytorch.org, portswigger.net/web-security, sqlbolt.com, cs50.harvard.edu, git-scm.com, supabase.com/docs, learn.microsoft.com, cloud.google.com/docs. NEVER invent fake URLs.
4. Completed week numbers so far: ${JSON.stringify(completedWeekNumbers)}. Preserve foundational milestones for already-completed weeks and adapt upcoming weeks cleanly to the current hours/skill level.

Student Data:
${formatStudentContext(profile, assessment)}

Skill-Gap Summary:
${JSON.stringify(skillGap || {}, null, 2)}`;

  const { data, modelUsed } = await generateStructuredJson(prompt, schema);
  if (!Array.isArray(data.weeks) || data.weeks.length === 0) {
    throw new Error('Invalid roadmap weeks structure');
  }

  data.weeks = data.weeks.map((week, idx) => {
    const topics = Array.isArray(week.topicsToStudy) ? week.topicsToStudy : [];
    const rawSum = topics.reduce((sum, t) => sum + (Number(t.hours) || 0), 0);

    // Normalize topic hours gently so weekly total matches student's real budget
    const scaledTopics =
      rawSum > 0
        ? topics.map((t) => ({
            topic: t.topic,
            hours: Math.max(0.5, Math.round(((Number(t.hours) || 1) / rawSum) * hoursPerWeek * 2) / 2),
          }))
        : [{ topic: week.theme || 'Core Practice', hours: hoursPerWeek }];

    const computedHours = Number(
      scaledTopics.reduce((sum, t) => sum + t.hours, 0).toFixed(1)
    );

    const resources = Array.isArray(week.learningResources) ? week.learningResources : [];
    const verifiedResources = (resources.length > 0 ? resources : [{ title: week.theme, url: '' }]).map(
      (r) => sanitizeResource(r, `${selectedCareer} ${week.theme}`)
    );

    return {
      ...week,
      weekNumber: idx + 1,
      topicsToStudy: scaledTopics,
      totalHours: computedHours,
      learningResources: verifiedResources,
    };
  });

  data.weeklyHoursBudget = hoursPerWeek;
  data.totalWeeks = data.weeks.length;

  return { ...data, modelUsed };
}

export async function generateProjectRecommendations(profile, selectedCareer, skillGap) {
  const schema = {
    type: 'object',
    properties: {
      projects: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            difficulty: { type: 'string', enum: ['Beginner', 'Intermediate', 'Portfolio-Ready'] },
            estimatedHours: { type: 'integer' },
            description: { type: 'string' },
            skillsPracticed: { type: 'array', items: { type: 'string' } },
            gapAddressed: { type: 'string' },
            deliverables: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'title',
            'difficulty',
            'estimatedHours',
            'description',
            'skillsPracticed',
            'gapAddressed',
            'deliverables',
          ],
        },
      },
    },
    required: ['projects'],
  };

  const prompt = `Recommend 4 practical, resume-worthy hands-on projects for a student pursuing "${selectedCareer}".
Match their experience level (${profile.experienceLevel}), leverage their existing skills (${(profile.currentSkills || []).join(', ')}), and specifically close their skill gaps.

Skill Gaps:
${JSON.stringify(skillGap?.missingSkills || [], null, 2)}`;

  const { data, modelUsed } = await generateStructuredJson(prompt, schema);
  return { ...data, modelUsed };
}

export async function generateCareerPrep(profile, selectedCareer, skillGap) {
  const schema = {
    type: 'object',
    properties: {
      resumeTips: { type: 'array', items: { type: 'string' } },
      portfolioChecklist: { type: 'array', items: { type: 'string' } },
      interviewTopics: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            sampleQuestion: { type: 'string' },
            howToPrepare: { type: 'string' },
          },
          required: ['topic', 'sampleQuestion', 'howToPrepare'],
        },
      },
      internshipReadinessSteps: { type: 'array', items: { type: 'string' } },
    },
    required: ['resumeTips', 'portfolioChecklist', 'interviewTopics', 'internshipReadinessSteps'],
  };

  const prompt = `Provide tailored, actionable career preparation guidance for a ${profile.educationLevel} student (${profile.experienceLevel} level) aiming for "${selectedCareer}".
Cover resume preparation, portfolio development, interview preparation, and internship readiness.

Existing Skills: ${(profile.currentSkills || []).join(', ')}
Top Gaps: ${(skillGap?.missingSkills || []).map((m) => m.skill).join(', ')}`;

  const { data, modelUsed } = await generateStructuredJson(prompt, schema);
  return { ...data, modelUsed };
}

export async function generateResumeStudio(
  profile,
  assessment,
  selectedCareer,
  skillGap,
  builtProjects = [],
  completedWeekNumbers = [],
  roadmap = null
) {
  const completedThemes = (roadmap?.weeks || [])
    .filter((w) => completedWeekNumbers.includes(w.weekNumber))
    .map((w) => ({ week: w.weekNumber, theme: w.theme, miniProject: w.miniProject }));

  const schema = {
    type: 'object',
    properties: {
      honestyNotice: { type: 'string' },
      resumeBullets: { type: 'array', items: { type: 'string' } },
      projectDescriptions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            projectTitle: { type: 'string' },
            description: { type: 'string' },
            sourceEvidence: { type: 'string' },
          },
          required: ['projectTitle', 'description', 'sourceEvidence'],
        },
      },
      missingSections: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            section: { type: 'string' },
            whyItMatters: { type: 'string' },
            actionToTake: { type: 'string' },
          },
          required: ['section', 'whyItMatters', 'actionToTake'],
        },
      },
    },
    required: ['honestyNotice', 'resumeBullets', 'projectDescriptions', 'missingSections'],
  };

  const prompt = `You are Pathloom's Resume Studio assistant for a student targeting "${selectedCareer}".
STRICT HONESTY RULES:
1. NEVER invent qualifications, work experience, internships, degrees, certifications, metrics, or projects the student has not done.
2. Base resumeBullets ONLY on the student's actual educationLevel, currentSkills, assessment strengths, completed roadmap milestones, and builtProjects listed below.
3. For projectDescriptions: ONLY describe projects present in builtProjects or completedMilestones. If BOTH are empty, return an empty projectDescriptions array and explain in honestyNotice that they should mark a project as built or complete a week milestone first.
4. For missingSections: clearly identify resume gaps (e.g., GitHub links, portfolio URL, quantified project outcomes, missing high-priority skills for ${selectedCareer}).

Student Data:
${formatStudentContext(profile, assessment)}

Built Projects Marked by Student: ${JSON.stringify(builtProjects)}
Completed Weekly Milestones: ${JSON.stringify(completedThemes)}
Top Skill Gaps: ${JSON.stringify((skillGap?.missingSkills || []).map((m) => m.skill))}`;

  const { data, modelUsed } = await generateStructuredJson(prompt, schema);
  return { ...data, modelUsed };
}

export async function generateInterviewArenaQuestions(profile, selectedCareer, skillGap) {
  const schema = {
    type: 'object',
    properties: {
      questions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            type: { type: 'string', enum: ['Technical', 'Behavioural'] },
            topic: { type: 'string' },
            question: { type: 'string' },
            evaluationCriteria: { type: 'array', items: { type: 'string' } },
          },
          required: ['id', 'type', 'topic', 'question', 'evaluationCriteria'],
        },
      },
    },
    required: ['questions'],
  };

  const prompt = `Generate 5 realistic interview questions (3 Technical, 2 Behavioural) for a ${profile.experienceLevel} candidate preparing for "${selectedCareer}".
Tailor technical topics to their skill level (${profile.experienceLevel}), existing skills (${(profile.currentSkills || []).join(', ')}), and skill gaps (${(skillGap?.missingSkills || []).map((m) => m.skill).join(', ')}).
Include 3 concise evaluationCriteria per question.`;

  const { data, modelUsed } = await generateStructuredJson(prompt, schema);
  return { ...data, modelUsed };
}

export async function evaluateInterviewAnswer(profile, selectedCareer, questionObj, studentAnswer) {
  const schema = {
    type: 'object',
    properties: {
      rating: { type: 'string', enum: ['Strong', 'Developing', 'Needs Improvement'] },
      criteriaMet: { type: 'array', items: { type: 'string' } },
      feedback: { type: 'string' },
      missingConcepts: { type: 'array', items: { type: 'string' } },
      suggestedImprovement: { type: 'string' },
    },
    required: ['rating', 'criteriaMet', 'feedback', 'missingConcepts', 'suggestedImprovement'],
  };

  const prompt = `Evaluate this ${profile.experienceLevel}-level student's interview answer fairly and constructively for "${selectedCareer}".
Question (${questionObj.type} - ${questionObj.topic}): "${questionObj.question}"
Evaluation Criteria: ${JSON.stringify(questionObj.evaluationCriteria || [])}
Student Answer: "${studentAnswer}"

Be honest, encouraging, and specific. Never fabricate qualifications in suggestedImprovement—focus on structure, clarity, and technical accuracy.`;

  const { data, modelUsed } = await generateStructuredJson(prompt, schema);
  return { ...data, modelUsed };
}