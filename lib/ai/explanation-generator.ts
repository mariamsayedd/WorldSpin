import 'server-only';

import type { AIExplanation, ExplanationRequest } from './types';
import { QwenChatError, qwenClient } from './client';
import { SYSTEM_PROMPT, createExplanationPrompt } from './prompts';
import { explanationCache, getExplanationCacheKey } from './cache';

function getFallbackExplanation(params: ExplanationRequest): string {
  const { country, correctAnswer, questionType } = params;

  if (questionType === 'flag') {
    return `The correct answer is ${country.name}. Focus on the flag’s unique colors and symbols to distinguish it from similar flags.`;
  }

  if (questionType === 'capital') {
    return `The capital of ${country.name} is ${correctAnswer}. Try linking the country and capital together with one strong mental image.`;
  }

  return `${country.name} belongs to ${correctAnswer}. Try remembering its place on the map and the countries around it.`;
}

export async function generateExplanation(
  params: ExplanationRequest
): Promise<AIExplanation> {
  const cacheKey = getExplanationCacheKey(
    params.country.code,
    params.userAnswer,
    params.questionType
  );

  const cached = explanationCache.get(cacheKey);
  if (cached) {
    return {
      ...params,
      explanation: cached,
      generatedAt: new Date().toISOString(),
      diagnostics: {
        source: 'cache',
      },
    };
  }

  try {
    const prompt = createExplanationPrompt(params);

    const result = await qwenClient.completeWithDiagnostics(prompt, SYSTEM_PROMPT, {
      temperature: 0.45,
      maxTokens: 120,
      timeoutMs: 10000,
      maxRetries: 1,
      reasoning: false,
    });
    const explanation = result.content;

    explanationCache.set(cacheKey, explanation);

    return {
      ...params,
      explanation,
      generatedAt: new Date().toISOString(),
      diagnostics: {
        source: 'provider',
        usedModel: result.diagnostics.usedModel,
        attemptedModels: result.diagnostics.attemptedModels,
        switchedModels: result.diagnostics.switchedModels,
        timeoutMs: result.diagnostics.timeoutMs,
      },
    };
  } catch (error) {
    const diagnostics =
      error instanceof QwenChatError
        ? {
            source: 'local-fallback' as const,
            usedModel: error.diagnostics.model,
            attemptedModels: error.diagnostics.attemptedModels,
            switchedModels: error.diagnostics.switchedModels,
            timeoutMs: error.diagnostics.timeoutMs,
            failureReason: error.diagnostics.reason,
            providerStatus: error.diagnostics.status,
            providerMessage: error.diagnostics.providerMessage,
          }
        : {
            source: 'local-fallback' as const,
            failureReason: 'unknown' as const,
            providerStatus: null,
            providerMessage: error instanceof Error ? error.message : 'Unknown error',
          };

    console.warn('[AI][Explanation] Falling back to local explanation', {
      country: params.country.code,
      diagnostics,
    });

    return {
      ...params,
      explanation: getFallbackExplanation(params),
      generatedAt: new Date().toISOString(),
      diagnostics,
    };
  }
}