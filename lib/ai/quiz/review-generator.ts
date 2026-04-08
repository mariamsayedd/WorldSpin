import 'server-only';

import { QwenChatError, qwenClient } from '@/lib/ai/client';
import { QUIZ_REVIEW_SYSTEM_PROMPT, createQuizReviewPrompt } from './prompts';
import { validateQuizReviewOutput } from './validation';
import { buildFallbackReview } from './fallback';
import type { QuizReviewInsight, QuizReviewInput } from './types';

export type { QuizReviewInput } from './types';

function parseModelList(value: string | undefined): string[] {
  if (!value) return [];

  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && item.endsWith(':free'));
}

function unique(models: string[]): string[] {
  return Array.from(new Set(models));
}

function getModelChain(): string[] {
  const primary = process.env.QWEN_MODEL?.trim();
  const fallback = process.env.QWEN_FALLBACK_MODEL?.trim();
  const listed = parseModelList(process.env.QWEN_FREE_MODELS);

  const envChain = [primary, fallback, ...listed].filter(
    (item): item is string => typeof item === 'string' && item.length > 0 && item.endsWith(':free')
  );

  if (envChain.length > 0) {
    return unique(envChain);
  }

  return unique([
    'nvidia/llama-3.1-nemotron-nano-8b-v1:free',
    'qwen/qwen-2.5-7b-instruct:free',
    'stepfun/step-3.5-flash:free',
  ]);
}

export async function generateQuizReview(input: QuizReviewInput): Promise<QuizReviewInsight> {
  const startedAt = Date.now();

  if (input.wrongAnswers.length === 0) {
    return buildFallbackReview(input);
  }

  const prompt = createQuizReviewPrompt(input);
  const models = getModelChain();
  const collectedErrors = new Set<string>();

  for (const model of models) {
    try {
      const result = await qwenClient.completeWithDiagnostics(prompt, QUIZ_REVIEW_SYSTEM_PROMPT, {
        model,
        temperature: 0.3,
        maxTokens: 420,
        timeoutMs: 120000,
        maxRetries: 0,
        allowModelSwitching: false,
        switchOnTimeoutOnly: false,
      });

      const validation = validateQuizReviewOutput(result.content, input.wrongAnswers);

      console.info('[AI][QuizReview] Generation completed', {
        sessionId: input.sessionId,
        modelUsed: result.diagnostics.usedModel,
        attemptedModels: result.diagnostics.attemptedModels,
        switchedModels: result.diagnostics.switchedModels,
        qualityScore: validation.qualityScore,
        isValid: validation.isValid,
        warningsCount: validation.warnings.length,
        durationMs: Date.now() - startedAt,
      });

      if (!validation.isValid || !validation.output) {
        for (const error of validation.errors) {
          collectedErrors.add(error);
        }

        console.warn('[AI][QuizReview] Validation failed, trying next model', {
          sessionId: input.sessionId,
          model,
          errorCount: validation.errors.length,
        });
        continue;
      }

      return {
        summary: validation.output.summary,
        items: validation.output.items,
        source: 'ai',
        generatedAt: new Date().toISOString(),
        qualityScore: validation.qualityScore,
        ...(validation.warnings.length > 0 ? { validationWarnings: validation.warnings } : {}),
      };
    } catch (error) {
      if (error instanceof QwenChatError) {
        console.warn('[AI][QuizReview] Provider failed, trying next model', {
          sessionId: input.sessionId,
          model,
          reason: error.diagnostics.reason,
          status: error.diagnostics.status,
          attemptedModels: error.diagnostics.attemptedModels,
          switchedModels: error.diagnostics.switchedModels,
          durationMs: Date.now() - startedAt,
        });
      } else {
        console.warn('[AI][QuizReview] Unknown failure, trying next model', {
          sessionId: input.sessionId,
          model,
          message: error instanceof Error ? error.message : 'Unknown error',
          durationMs: Date.now() - startedAt,
        });
      }
    }
  }

  return buildFallbackReview(input, Array.from(collectedErrors));
}
