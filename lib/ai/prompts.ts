import 'server-only';

import type { CountryData } from '@/lib/data';
import type { AIQuestionType } from './types';

export const SYSTEM_PROMPT = `You are an expert geography tutor helping students learn countries, capitals, regions, and flags.

Rules:
- Be concise.
- Be educational.
- Be encouraging.
- Focus on memory and distinction.
- Avoid generic filler.
`;

export function createExplanationPrompt(params: {
  country: CountryData;
  userAnswer: string;
  correctAnswer: string;
  questionType: AIQuestionType;
}) {
  const { country, userAnswer, correctAnswer, questionType } = params;

  if (questionType === 'flag') {
    return `A student was shown the flag of ${country.name}.

Correct answer: ${country.name}
Student answer: ${userAnswer}

Explain briefly why this mistake may have happened and give one memorable visual distinction to help the student remember the correct flag.

Constraints:
- 2 short sentences maximum
- Specific and memorable
- Return plain text only`;
  }

  if (questionType === 'capital') {
    return `A student was asked: What is the capital of ${country.name}?

Correct answer: ${correctAnswer}
Student answer: ${userAnswer}

Explain briefly why the correct answer matters and give one memorable tip to help remember it.

Constraints:
- 2 short sentences maximum
- Specific and memorable
- Return plain text only`;
  }

  return `A student was asked which region/continent ${country.name} belongs to.

Correct answer: ${correctAnswer}
Student answer: ${userAnswer}

Explain briefly why the correct answer is ${correctAnswer} and give one geographic memory tip.

Constraints:
- 2 short sentences maximum
- Specific and memorable
- Return plain text only`;
}

export function createMnemonicPrompt(params: {
  country: CountryData;
  questionType: AIQuestionType;
}) {
  const { country, questionType } = params;

  if (questionType === 'flag') {
    return `Create one short mnemonic to remember the flag of ${country.name}.

Country: ${country.name}
Capital: ${country.capital}
Region: ${country.region}

Constraints:
- 1 sentence only
- vivid and memorable
- no bullet points
- plain text only`;
  }

  if (questionType === 'capital') {
    return `Create one short mnemonic to remember that ${country.capital} is the capital of ${country.name}.

Constraints:
- 1 sentence only
- vivid and memorable
- no bullet points
- plain text only`;
  }

  return `Create one short mnemonic to remember that ${country.name} belongs to ${country.region}.

Constraints:
- 1 sentence only
- vivid and memorable
- no bullet points
- plain text only`;
}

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

export function createQuizReviewPrompt(params: {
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
  return `You are reviewing a geography quiz session.

Session ID: ${params.sessionId}
Mode: ${params.mode}
Score: ${params.correctCount}/${params.totalCount}
Accuracy: ${params.accuracy}%

Wrong answers:
${params.wrongAnswers
  .map(
    (item) =>
      `- ${item.countryName} (${item.countryCode}) | ${item.questionType} | user: ${item.userAnswer} | correct: ${item.correctAnswer}`
  )
  .join('\n') || '- none'}

Return valid JSON only in this exact shape:
{
  "summary": "string",
  "weakAreas": ["string"],
  "confusionNotes": ["string"],
  "memoryTips": [
    {
      "countryCode": "string",
      "tip": "string"
    }
  ],
  "patternsToWatch": ["string"],
  "whatToReviewNext": ["string"]
}

Rules:
- concise
- specific
- useful for a learner
- no markdown
- no bullets outside JSON
- no prefacing text`;
}