'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CountryData } from '@/lib/data';
import type { QuizResult } from '@/app/types/quiz';
import {
  generateRecommendationBundle,
  logRecommendationEvent,
  MODE_CONFIG,
  pickSurpriseRecommendation,
  applyFeedbackEvent,
  ADVANCED_MODES,
  EARLY_STATE_MODES,
  type RankedRecommendation,
  type RecommendationMode,
  type UserProfile,
  type VisitedRecord,
} from '@/lib/recommendations';

export type RecommendationSectionData = {
  mode: RecommendationMode;
  title: string;
  description: string;
  recommendations: RankedRecommendation[];
};

export function useRecommendations({
  visitedCodes,
  visitedHistory,
  allCountries,
  quizResults,
  enabled = true,
}: {
  visitedCodes: string[];
  visitedHistory: VisitedRecord[];
  allCountries: CountryData[];
  quizResults: QuizResult[];
  enabled?: boolean;
}) {
  const [dismissedCodes, setDismissedCodes] = useState<Set<string>>(new Set());
  const impressionSetRef = useRef<Set<string>>(new Set());
  const lastInteractionByCountryRef = useRef<Map<string, RankedRecommendation>>(new Map());
  const previousQuizCountRef = useRef<number>(quizResults.length);

  const requestedModes = useMemo<RecommendationMode[]>(() => {
    if (visitedCodes.length < 8 || quizResults.length < 20) {
      return EARLY_STATE_MODES;
    }

    return ADVANCED_MODES;
  }, [quizResults.length, visitedCodes.length]);

  const bundle = useMemo(() => {
    if (!enabled || allCountries.length === 0) {
      return null;
    }

    return generateRecommendationBundle({
      visitedHistory,
      visitedCodes,
      quizResults,
      allCountries,
      modes: requestedModes,
      perModeCount: 4,
    });
  }, [allCountries, enabled, quizResults, requestedModes, visitedCodes, visitedHistory]);

  const sections = useMemo<RecommendationSectionData[]>(() => {
    if (!bundle) {
      return [];
    }

    return requestedModes.map((mode) => {
      const recommendations = (bundle.byMode[mode] ?? []).filter(
        (item) => !dismissedCodes.has(item.country.code)
      );

      return {
        mode,
        title: MODE_CONFIG[mode].title,
        description: MODE_CONFIG[mode].description,
        recommendations,
      };
    });
  }, [bundle, dismissedCodes, requestedModes]);

  const allRecommendations = useMemo(
    () => sections.flatMap((section) => section.recommendations),
    [sections]
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    for (const section of sections) {
      for (const item of section.recommendations) {
        if (impressionSetRef.current.has(item.recommendationId)) {
          continue;
        }

        impressionSetRef.current.add(item.recommendationId);
        logRecommendationEvent({
          eventType: 'impression',
          recommendationId: item.recommendationId,
          countryCode: item.country.code,
          mode: item.mode,
          timestamp: new Date(),
          position: item.rank,
          score: item.score,
        });
      }
    }
  }, [enabled, sections]);

  const onSelectRecommendation = useCallback((recommendation: RankedRecommendation) => {
    lastInteractionByCountryRef.current.set(recommendation.country.code, recommendation);

    const event = {
      eventType: 'click' as const,
      recommendationId: recommendation.recommendationId,
      countryCode: recommendation.country.code,
      mode: recommendation.mode,
      timestamp: new Date(),
      position: recommendation.rank,
      score: recommendation.score,
    };

    logRecommendationEvent(event);
    applyFeedbackEvent({ event, subregion: recommendation.country.subregion });
  }, []);

  const onDismissRecommendation = useCallback((recommendation: RankedRecommendation) => {
    setDismissedCodes((previous) => {
      const updated = new Set(previous);
      updated.add(recommendation.country.code);
      return updated;
    });

    const event = {
      eventType: 'dismiss' as const,
      recommendationId: recommendation.recommendationId,
      countryCode: recommendation.country.code,
      mode: recommendation.mode,
      timestamp: new Date(),
      position: recommendation.rank,
      score: recommendation.score,
    };

    logRecommendationEvent(event);
    applyFeedbackEvent({ event, subregion: recommendation.country.subregion });
  }, []);

  const onVisitCountry = useCallback((countryCode: string) => {
    const source = lastInteractionByCountryRef.current.get(countryCode);
    if (!source) {
      return;
    }

    const event = {
      eventType: 'visit' as const,
      recommendationId: source.recommendationId,
      countryCode,
      mode: source.mode,
      timestamp: new Date(),
      position: source.rank,
      score: source.score,
    };

    logRecommendationEvent(event);
    applyFeedbackEvent({ event, subregion: source.country.subregion });
  }, []);

  useEffect(() => {
    if (quizResults.length <= previousQuizCountRef.current) {
      return;
    }

    previousQuizCountRef.current = quizResults.length;

    const latestInteraction = Array.from(lastInteractionByCountryRef.current.values()).at(-1);
    if (!latestInteraction) {
      return;
    }

    const event = {
      eventType: 'quiz_after' as const,
      recommendationId: latestInteraction.recommendationId,
      countryCode: latestInteraction.country.code,
      mode: latestInteraction.mode,
      timestamp: new Date(),
      position: latestInteraction.rank,
      score: latestInteraction.score,
    };

    logRecommendationEvent(event);
    applyFeedbackEvent({ event, subregion: latestInteraction.country.subregion });
  }, [quizResults.length]);

  const surpriseRecommendation = useMemo(
    () => pickSurpriseRecommendation({ recommendations: allRecommendations }),
    [allRecommendations]
  );

  return {
    profile: bundle?.profile as UserProfile | undefined,
    sections,
    allRecommendations,
    surpriseRecommendation,
    onSelectRecommendation,
    onDismissRecommendation,
    onVisitCountry,
    hasRecommendations: allRecommendations.length > 0,
  };
}
