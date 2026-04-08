import 'server-only';

import { QwenChatError, qwenClient } from '@/lib/ai/client';
import { SYSTEM_PROMPT, createQuizReviewSummaryPrompt } from './prompts';
import type { QuizReviewInsight } from '@/lib/quiz/session-types';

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

function buildMemoryHook(item: QuizReviewInput['wrongAnswers'][number]): string {
  if (item.questionType === 'flag') {
    return `Because you mixed this flag up, remember ${item.countryName} by locking in one visual anchor from the correct flag before choosing.`;
  }

  if (item.questionType === 'capital') {
    return `Because this capital was missed, remember ${item.correctAnswer} as the unique city tied only to ${item.countryName}.`;
  }

  return `Because this region was confused, remember ${item.countryName} as a map anchor inside ${item.correctAnswer}.`;
}

function buildFallbackSummary(input: QuizReviewInput): string {
  if (input.wrongAnswers.length === 0) {
    return 'Because you had no wrong answers, remember this set by quickly rechecking one flag and one capital tomorrow to keep recall sharp.';
  }

  const focus = input.wrongAnswers.slice(0, 3);
  const hooks = focus.map(buildMemoryHook);
  const opener =
    focus.length > 1
      ? 'Because these mistakes repeated in similar-looking options, remember the correct choice by pausing for one strong memory cue before answering.'
      : 'Because this miss came from a close distractor, remember the correct answer using one strong cue before selecting.';

  return [opener, ...hooks].join(' ');
}

function sanitizeSummary(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^[\s\-*>#]+/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isUsableSummary(summary: string): boolean {
  if (!summary) return false;
  const sentenceCount = summary.split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
  const wordCount = summary.split(/\s+/).filter(Boolean).length;

  if (sentenceCount < 2 || sentenceCount > 4) return false;
  if (wordCount < 25) return false;
  if (!/because/i.test(summary) || !/remember/i.test(summary)) return false;
  if (/\{[\s\S]*\}|\[[\s\S]*\]/.test(summary)) return false;

  return true;
}

export async function generateQuizReview(input: QuizReviewInput): Promise<QuizReviewInsight> {
  const startedAt = Date.now();
  const fallbackSummary = buildFallbackSummary(input);

  if (input.wrongAnswers.length === 0) {
    return {
      summary: fallbackSummary,
      source: 'fallback',
      generatedAt: new Date().toISOString(),
    };
  }

  try {
    const prompt = createQuizReviewSummaryPrompt(input);

    const result = await qwenClient.completeWithDiagnostics(prompt, SYSTEM_PROMPT, {
      temperature: 0.35,
      maxTokens: 260,
      timeoutMs: 120000,
      maxRetries: 0,
      allowModelSwitching: true,
      switchOnTimeoutOnly: true,
    });

    const cleaned = sanitizeSummary(result.content);

    console.info('[AI][QuizReview] Raw summary response', {
      sessionId: input.sessionId,
      modelUsed: result.diagnostics.usedModel,
      attemptedModels: result.diagnostics.attemptedModels,
      switchedModels: result.diagnostics.switchedModels,
      rawOutput: result.content,
      durationMs: Date.now() - startedAt,
    });

    if (!isUsableSummary(cleaned)) {
      console.warn('[AI][QuizReview] Summary failed quality checks, using fallback summary', {
        sessionId: input.sessionId,
        modelUsed: result.diagnostics.usedModel,
      });

      return {
        summary: fallbackSummary,
        source: 'fallback',
        generatedAt: new Date().toISOString(),
      };
    }

    return {
      summary: cleaned,
      source: 'ai',
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof QwenChatError) {
      const qwenError = error as QwenChatError;
      console.warn('[AI][QuizReview] Provider failed, using fallback summary', {
        sessionId: input.sessionId,
        reason: qwenError.diagnostics.reason,
        providerStatus: qwenError.diagnostics.status,
        attemptedModels: qwenError.diagnostics.attemptedModels,
        switchedModels: qwenError.diagnostics.switchedModels,
        message: qwenError.diagnostics.providerMessage,
        durationMs: Date.now() - startedAt,
      });
    } else {
      console.warn('[AI][QuizReview] Unknown failure, using fallback summary', {
        sessionId: input.sessionId,
        message: error instanceof Error ? error.message : 'Unknown error',
        durationMs: Date.now() - startedAt,
      });
    }

    return {
      summary: fallbackSummary,
      source: 'fallback',
      generatedAt: new Date().toISOString(),
    };
  }
}
