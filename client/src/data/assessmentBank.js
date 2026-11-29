export const ASSESSMENT_QUESTIONS = [
  {
    id: 'prog-1',
    domain: 'Programming Logic',
    difficulty: 'Beginner',
    question: 'What is the main purpose of a loop (such as a for or while loop) in programming?',
    options: [
      'To permanently delete unused variables from memory',
      'To repeat a block of code multiple times until a condition is met',
      'To style buttons and text colors on a webpage',
      'To encrypt passwords before saving them',
    ],
    correctIndex: 1,
  },
  {
    id: 'prog-2',
    domain: 'Programming Logic',
    difficulty: 'Intermediate',
    question: 'Which data structure follows the LIFO (Last-In, First-Out) principle?',
    options: ['Queue', 'Hash Table', 'Stack', 'Linked List'],
    correctIndex: 2,
  },
  {
    id: 'py-1',
    domain: 'Python & Data',
    difficulty: 'Beginner',
    question: 'In Python, what is the output of: len([10, 20, 30, 40])?',
    options: ['3', '4', '40', '100'],
    correctIndex: 1,
  },
  {
    id: 'py-2',
    domain: 'Python & Data',
    difficulty: 'Intermediate',
    question: 'In machine learning, why do we split data into a training set and a test set?',
    options: [
      'To make the CSV file smaller to email',
      'To measure how well the model generalizes to unseen data',
      'Because Python cannot load more than 100 rows at once',
      'To remove all missing values automatically',
    ],
    correctIndex: 1,
  },
  {
    id: 'web-1',
    domain: 'Web Development',
    difficulty: 'Beginner',
    question: 'Which trio of core technologies runs directly inside every web browser?',
    options: [
      'HTML, CSS, and JavaScript',
      'Python, SQL, and Docker',
      'Java, C++, and Linux',
      'MongoDB, TensorFlow, and Bash',
    ],
    correctIndex: 0,
  },
  {
    id: 'web-2',
    domain: 'Web Development',
    difficulty: 'Intermediate',
    question: 'In React, what is the purpose of component state (useState)?',
    options: [
      'To store secret server API keys safely in the browser',
      'To track changing UI data and automatically re-render the view when it updates',
      'To host a website on a public domain name',
      'To compress images before uploading',
    ],
    correctIndex: 1,
  },
  {
    id: 'db-1',
    domain: 'Databases & APIs',
    difficulty: 'Intermediate',
    question: 'Which SQL keyword is used to filter rows that match a specific condition?',
    options: ['ORDER BY', 'GROUP BY', 'WHERE', 'JOIN'],
    correctIndex: 2,
  },
  {
    id: 'db-2',
    domain: 'Databases & APIs',
    difficulty: 'Advanced',
    question: 'Why should an application call external paid/AI APIs from a backend server instead of directly from frontend browser code?',
    options: [
      'Browsers do not support JSON responses',
      'Frontend JavaScript cannot make HTTP POST requests',
      'So secret API keys remain hidden on the server and are never exposed to users',
      'Backend servers automatically make internet speed 10x faster',
    ],
    correctIndex: 2,
  },
  {
    id: 'cloud-1',
    domain: 'Cloud & Security',
    difficulty: 'Beginner',
    question: 'What does HTTPS provide compared to plain HTTP?',
    options: [
      'Automatic database backups every hour',
      'Encrypted communication between the user’s browser and the server',
      'Free unlimited cloud storage',
      'Faster CPU performance on the user’s laptop',
    ],
    correctIndex: 1,
  },
  {
    id: 'cloud-2',
    domain: 'Cloud & Security',
    difficulty: 'Advanced',
    question: 'What is the main advantage of containerizing an application (e.g., with Docker) before deploying to Cloud Run?',
    options: [
      'It removes the need to write any source code',
      'It packages the app and its exact dependencies so it runs consistently across environments',
      'It converts Python code directly into HTML',
      'It bypasses all authentication checks',
    ],
    correctIndex: 1,
  },
];

export function scoreAssessment(answers) {
  const domainMap = {};
  const difficultyMap = {
    Beginner: { correct: 0, total: 0 },
    Intermediate: { correct: 0, total: 0 },
    Advanced: { correct: 0, total: 0 },
  };

  let totalCorrect = 0;

  ASSESSMENT_QUESTIONS.forEach((q) => {
    if (!domainMap[q.domain]) {
      domainMap[q.domain] = { domain: q.domain, correct: 0, total: 0 };
    }
    domainMap[q.domain].total += 1;
    difficultyMap[q.difficulty].total += 1;

    const isCorrect = answers[q.id] === q.correctIndex;
    if (isCorrect) {
      totalCorrect += 1;
      domainMap[q.domain].correct += 1;
      difficultyMap[q.difficulty].correct += 1;
    }
  });

  const skillBreakdown = Object.values(domainMap).map((d) => {
    const scorePercent = Math.round((d.correct / d.total) * 100);
    let status = 'Needs Focus';
    if (scorePercent >= 80) status = 'Strong';
    else if (scorePercent >= 50) status = 'Developing';
    return { ...d, scorePercent, status };
  });

  const overallScorePercent = Math.round((totalCorrect / ASSESSMENT_QUESTIONS.length) * 100);
  const knowledgeGaps = skillBreakdown
    .filter((s) => s.scorePercent < 70)
    .map((s) => s.domain);

  const strengths = skillBreakdown
    .filter((s) => s.scorePercent >= 70)
    .map((s) => s.domain);

  const summary =
    `Scored ${totalCorrect}/${ASSESSMENT_QUESTIONS.length} (${overallScorePercent}%). ` +
    (strengths.length ? `Stronger areas: ${strengths.join(', ')}. ` : '') +
    (knowledgeGaps.length
      ? `Growth opportunities identified in: ${knowledgeGaps.join(', ')}.`
      : 'Solid foundational grasp across all tested domains.');

  return {
    overallScorePercent,
    totalCorrect,
    totalQuestions: ASSESSMENT_QUESTIONS.length,
    skillBreakdown,
    difficultyBreakdown: difficultyMap,
    knowledgeGaps,
    summary,
    completedAt: new Date().toISOString(),
  };
}