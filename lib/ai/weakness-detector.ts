import 'server-only';

import { z } from 'zod';
import type { WeaknessInsights, WeaknessRequest } from './types';
import { qwenClient } from './client';
import { SYSTEM_PROMPT, createWeaknessAnalysisPrompt } from './prompts';
import { getWeaknessCacheKey, weaknessCache } from './cache';

const WeaknessSchema = z.object({
  overallInsight: z.string(),
  regionSuggestions: z.array(
    z.object({
      region: z.string(),
      suggestion: z.string(),
    })
  ),
});

function getFallbackInsights(input: WeaknessRequest): WeaknessInsights {
  return {
    weakRegions: input.weakRegions.map((region) => ({
      ...region,
      suggestion: `Practice more countries from ${region.region} to strengthen recall.`,
    })),
    confusionPatterns: input.confusionPairs.map((pair) => ({
      countries: pair,
      questionType: 'flag',
      frequency: 1,
    })),
    recommendedFocus: input.recommendedFocus,
    overallInsight:
      input.weakRegions.length > 0
        ? `Your weakest area is ${input.weakRegions[0].region}.`
        : 'Your recent results look balanced. Keep reviewing regularly.',
    generatedAt: new Date().toISOString(),
  };
}

export async function analyzeWeaknesses(
  input: WeaknessRequest
): Promise<WeaknessInsights> {
  const cacheKey = getWeaknessCacheKey(input);
  const cached = weaknessCache.get(cacheKey);

  if (cached) {
    return JSON.parse(cached) as WeaknessInsights;
  }

  try {
    const prompt = createWeaknessAnalysisPrompt(input);
    const raw = await qwenClient.complete(prompt, SYSTEM_PROMPT, {
      temperature: 0.4,
      maxTokens: 250,
    });

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      const fallback = getFallbackInsights(input);
      weaknessCache.set(cacheKey, JSON.stringify(fallback));
      return fallback;
    }

    const parsed = WeaknessSchema.parse(JSON.parse(jsonMatch[0]));

    const result: WeaknessInsights = {
      weakRegions: input.weakRegions.map((region) => {
        const suggestion = parsed.regionSuggestions.find(
          (item) => item.region === region.region
        )?.suggestion;

        return {
          ...region,
          suggestion:
            suggestion ||
            `Practice more countries from ${region.region} to strengthen recall.`,
        };
      }),
      confusionPatterns: input.confusionPairs.map((pair) => ({
        countries: pair,
        questionType: 'flag',
        frequency: 1,
      })),
      recommendedFocus: input.recommendedFocus,
      overallInsight: parsed.overallInsight,
      generatedAt: new Date().toISOString(),
    };

    weaknessCache.set(cacheKey, JSON.stringify(result));
    return result;
  } catch {
    const fallback = getFallbackInsights(input);
    weaknessCache.set(cacheKey, JSON.stringify(fallback));
    return fallback;
  }
}