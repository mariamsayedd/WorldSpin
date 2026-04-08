import 'server-only';

export const SYSTEM_PROMPT = `You are an expert geography tutor helping students memorize country facts quickly.

Rules:
- Be concise.
- Be specific.
- Be practical.
- Focus only on the learner's mistakes.
- Avoid generic filler.
`;

export function createWeaknessAnalysisPrompt(params: {
  weakRegions: Array<{ region: string; accuracy: number }>;
  confusionPairs: Array<[string, string]>;
  totalQuizzes: number;
  recommendedFocus: string[];
}) {
  return `Analyze this geography learner's performance.

Weak regions:
${params.weakRegions.map((r) => `- ${r.region}: ${r.accuracy}%`).join('\n') || '- none'}

Confusion pairs:
${params.confusionPairs.map(([a, b]) => `- ${a} vs ${b}`).join('\n') || '- none'}

Recommended focus countries:
${params.recommendedFocus.join(', ') || 'none'}

Total quizzes: ${params.totalQuizzes}

Return valid JSON only in this exact shape:
{
  "overallInsight": "string",
  "regionSuggestions": [
    {
      "region": "string",
      "suggestion": "string"
    }
  ]
}

Rules:
- concise
- actionable
- educational
- no markdown`;
}

export function createQuizReviewSummaryPrompt(params: {
  sessionId: string;
  mode: 'quick' | 'challenge' | 'review';
  correctCount: number;
  totalCount: number;
  accuracy: number;
  wrongAnswers: Array<{
    countryCode: string;
    countryName: string;
    questionType: 'flag' | 'capital' | 'region';
    userAnswer: string;
    correctAnswer: string;
  }>;
}) {
  return `Write one end-of-quiz tutor summary for memorizing mistakes.

Quiz info:
- Score: ${params.correctCount}/${params.totalCount}
- Accuracy: ${params.accuracy}%

Wrong answers:
${params.wrongAnswers
  .map(
    (item) =>
      `- ${item.countryName} (${item.countryCode}) | ${item.questionType} | user: ${item.userAnswer} | correct: ${item.correctAnswer}`
  )
  .join('\n') || '- none'}

Requirements:
- plain text only
- 2 to 4 sentences
- focus only on wrong answers
- include at least 2 creative memory hooks
- use wording like "Because ..., remember ..."
- tie each memory hook directly to a specific mistake
- prioritize the most important 2 to 3 mistakes
- specific, practical, memorable
- no markdown, no bullets, no JSON, no fluff
- return only the final learner-facing summary
- do not include reasoning, planning, steps, or internal thoughts
- do not use phrases like "we need to" or "sentence 1"

Memory rules by question type:
- Flag: mention visual features (colors, symbols, layout)
- Capital: use sound/word association, uniqueness, or short story
- Region: anchor by relative map location

Session id: ${params.sessionId}
Mode: ${params.mode}`;
}
