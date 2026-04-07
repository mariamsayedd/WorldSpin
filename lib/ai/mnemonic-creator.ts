import 'server-only';

import type { AIMnemonic, MnemonicRequest } from './types';
import { QwenChatError, qwenClient } from './client';
import { SYSTEM_PROMPT, createMnemonicPrompt } from './prompts';
import { getMnemonicCacheKey, mnemonicCache } from './cache';

function detectCategory(
  mnemonic: string
): 'visual' | 'linguistic' | 'cultural' | 'geographic' {
  const lower = mnemonic.toLowerCase();

  if (
    lower.includes('color') ||
    lower.includes('shape') ||
    lower.includes('flag') ||
    lower.includes('star') ||
    lower.includes('sun') ||
    lower.includes('symbol')
  ) {
    return 'visual';
  }

  if (
    lower.includes('sounds like') ||
    lower.includes('rhyme') ||
    lower.includes('word')
  ) {
    return 'linguistic';
  }

  if (
    lower.includes('culture') ||
    lower.includes('famous') ||
    lower.includes('history')
  ) {
    return 'cultural';
  }

  return 'geographic';
}

function getFallbackMnemonic(params: MnemonicRequest): string {
  const { country, questionType } = params;

  if (questionType === 'flag') {
    return `Picture ${country.name}'s flag and connect its most distinctive symbol or color pattern to the country name.`;
  }

  if (questionType === 'capital') {
    return `Imagine ${country.capital} as the center of ${country.name}.`;
  }

  return `Place ${country.name} mentally inside ${country.region} on the map.`;
}

export async function generateMnemonic(
  params: MnemonicRequest
): Promise<AIMnemonic> {
  const cacheKey = getMnemonicCacheKey(params.country.code, params.questionType);
  const cached = mnemonicCache.get(cacheKey);

  if (cached) {
    return {
      ...params,
      mnemonic: cached,
      category: detectCategory(cached),
      generatedAt: new Date().toISOString(),
      diagnostics: {
        source: 'cache',
      },
    };
  }

  try {
    const prompt = createMnemonicPrompt(params);

    const result = await qwenClient.completeWithDiagnostics(prompt, SYSTEM_PROMPT, {
      temperature: 0.7,
      maxTokens: 80,
      timeoutMs: 10000,
      maxRetries: 1,
      reasoning: false,
    });
    const mnemonic = result.content;

    mnemonicCache.set(cacheKey, mnemonic);

    return {
      ...params,
      mnemonic,
      category: detectCategory(mnemonic),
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

    console.warn('[AI][Mnemonic] Falling back to local mnemonic', {
      country: params.country.code,
      diagnostics,
    });

    const fallback = getFallbackMnemonic(params);

    return {
      ...params,
      mnemonic: fallback,
      category: 'geographic',
      generatedAt: new Date().toISOString(),
      diagnostics,
    };
  }
}