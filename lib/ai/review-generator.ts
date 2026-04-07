import 'server-only';

import { qwenClient } from './client';
import { SYSTEM_PROMPT, createQuizReviewPrompt } from './prompts';
import type { QuizReviewInsight } from '@/lib/quiz/session-types';

const ReviewSchema = {
  parse(payload: unknown): QuizReviewInsight {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid review payload');
    }

    const candidate = payload as Partial<QuizReviewInsight>;
    if (
      typeof candidate.summary !== 'string' ||
      !Array.isArray(candidate.weakAreas) ||
      !Array.isArray(candidate.confusionNotes) ||
      !Array.isArray(candidate.memoryTips) ||
      !Array.isArray(candidate.patternsToWatch) ||
      !Array.isArray(candidate.whatToReviewNext)
    ) {
      throw new Error('Invalid review payload');
    }

    const summary = candidate.summary.trim();
    if (!summary) {
      throw new Error('Invalid review payload: empty summary');
    }

    const weakAreas = candidate.weakAreas
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const confusionNotes = candidate.confusionNotes
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const memoryTips = candidate.memoryTips
        .filter(
          (item): item is { countryCode: string; tip: string } =>
            !!item &&
            typeof item === 'object' &&
            typeof (item as { countryCode?: unknown }).countryCode === 'string' &&
            typeof (item as { tip?: unknown }).tip === 'string'
        )
        .map((item) => ({ countryCode: item.countryCode.trim(), tip: item.tip.trim() }))
        .filter((item) => item.countryCode.length > 0 && item.tip.length > 0);

    const patternsToWatch = candidate.patternsToWatch
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const whatToReviewNext = candidate.whatToReviewNext
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    return {
      summary,
      weakAreas,
      confusionNotes,
      memoryTips,
      patternsToWatch,
      whatToReviewNext,
      generatedAt: new Date().toISOString(),
    };
  },
};

export type QuizReviewInput = {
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
};

function getFallbackReview(input: QuizReviewInput): QuizReviewInsight {
  const weakAreas = Array.from(new Set(input.wrongAnswers.map((item) => item.questionType)));
  const confusedCountries = input.wrongAnswers
    .slice(0, 3)
    .map((item) => `${item.countryName} (${item.countryCode})`);

  return {
    summary:
      input.wrongAnswers.length > 0
        ? `You struggled most with ${weakAreas.join(', ')} questions in this session.`
        : 'Strong session overall. Keep reviewing to build speed and confidence.',
    weakAreas,
    confusionNotes: confusedCountries.length > 0 ? confusedCountries : ['No major confusion patterns detected.'],
    memoryTips: input.wrongAnswers.slice(0, 3).map((item) => ({
      countryCode: item.countryCode,
      tip: `Review ${item.countryName} by linking the correct answer ${item.correctAnswer} to a distinct visual cue.`,
    })),
    patternsToWatch:
      weakAreas.length > 0
        ? weakAreas.map((type) => `Watch ${type} questions where nearby distractors look similar.`)
        : ['Keep the pace steady and revisit a few questions tomorrow.'],
    whatToReviewNext:
      input.mode === 'challenge'
        ? ['Revisit your weakest region set', 'Re-drill missed capitals', 'Repeat flag identification']
        : ['Review the countries you missed', 'Practice one more mixed set', 'Revisit the hardest flag questions'],
    generatedAt: new Date().toISOString(),
  };
}

function buildReviewFromPlainText(raw: string, input: QuizReviewInput): QuizReviewInsight {
  const base = getFallbackReview(input);
  const cleaned = raw.replace(/\s+/g, ' ').trim();

  if (!cleaned) {
    return base;
  }

  return {
    ...base,
    summary: cleaned,
    generatedAt: new Date().toISOString(),
  };
}

async function repairQuizReviewJson(
  raw: string,
  input: QuizReviewInput
): Promise<QuizReviewInsight | null> {
  const repairPrompt = `Convert the following quiz review text into valid JSON.

Review text:
${raw}

Session context:
- Mode: ${input.mode}
- Score: ${input.correctCount}/${input.totalCount}
- Accuracy: ${input.accuracy}%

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
- no markdown
- no preface
- no explanation outside JSON`;

  try {
    const repaired = await qwenClient.complete(repairPrompt, SYSTEM_PROMPT, {
      temperature: 0,
      maxTokens: 260,
      timeoutMs: 5000,
      maxRetries: 0,
    });

    const repairedJsonMatch = repaired.match(/\{[\s\S]*\}/);
    if (!repairedJsonMatch) {
      return null;
    }

    return ReviewSchema.parse(JSON.parse(repairedJsonMatch[0]));
  } catch {
    return null;
  }
}

export async function generateQuizReview(input: QuizReviewInput): Promise<QuizReviewInsight> {
  if (input.wrongAnswers.length === 0) {
    console.info('[AI][QuizReview] No wrong answers, using local fallback review', {
      sessionId: input.sessionId,
    });
    return getFallbackReview(input);
  }

  try {
    const prompt = createQuizReviewPrompt(input);
    const raw = await qwenClient.complete(prompt, SYSTEM_PROMPT, {
      temperature: 0.2,
      maxTokens: 220,
      timeoutMs: 6500,
      maxRetries: 0,
    });

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn('[AI][QuizReview] AI response had no JSON payload, attempting JSON repair', {
        sessionId: input.sessionId,
        rawPreview: raw.slice(0, 200),
      });

      const repairedReview = await repairQuizReviewJson(raw, input);
      if (repairedReview) {
        console.info('[AI][QuizReview] JSON repair succeeded', {
          sessionId: input.sessionId,
        });
        return repairedReview;
      }

      console.warn('[AI][QuizReview] JSON repair failed, using plain-text adapter', {
        sessionId: input.sessionId,
      });
      return buildReviewFromPlainText(raw, input);
    }

    try {
      return ReviewSchema.parse(JSON.parse(jsonMatch[0]));
    } catch (parseError) {
      console.warn('[AI][QuizReview] Invalid AI review payload, using fallback', {
        sessionId: input.sessionId,
        error: parseError instanceof Error ? parseError.message : 'Unknown parse error',
        jsonPreview: jsonMatch[0].slice(0, 200),
      });
      return getFallbackReview(input);
    }
  } catch (error) {
    console.warn('[AI][QuizReview] Provider call failed, using fallback', {
      sessionId: input.sessionId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return getFallbackReview(input);
  }
}