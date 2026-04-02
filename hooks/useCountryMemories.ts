'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CountryMemory, QuizResult } from '@/app/types/quiz';
import { updateMemoryAfterAnswer } from '@/lib/quiz/spaced-repetition';

const STORAGE_KEY = 'worldspin-country-memories';

type SerializableCountryMemory = Omit<CountryMemory, 'lastReviewedAt' | 'nextReviewAt'> & {
  lastReviewedAt: string;
  nextReviewAt: string;
};

function deserializeMemories(payload: unknown): CountryMemory[] {
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload
    .filter((item): item is SerializableCountryMemory => {
      return (
        typeof item === 'object' &&
        item !== null &&
        'countryCode' in item &&
        'repetitions' in item &&
        'easeFactor' in item &&
        'interval' in item &&
        'lastReviewedAt' in item &&
        'nextReviewAt' in item &&
        'masteryLevel' in item
      );
    })
    .map((item) => ({
      countryCode: item.countryCode,
      repetitions: item.repetitions,
      easeFactor: item.easeFactor,
      interval: item.interval,
      lastReviewedAt: new Date(item.lastReviewedAt),
      nextReviewAt: new Date(item.nextReviewAt),
      masteryLevel: item.masteryLevel,
    }))
    .filter(
      (memory) =>
        typeof memory.countryCode === 'string' &&
        !Number.isNaN(memory.lastReviewedAt.getTime()) &&
        !Number.isNaN(memory.nextReviewAt.getTime())
    );
}

function mapQualityFromResult(result: QuizResult): number {
  if (!result.correct) {
    return 2;
  }

  if (result.questionType === 'region') {
    return 4;
  }

  return 5;
}

export function useCountryMemories() {
  const [memories, setMemories] = useState<CountryMemory[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      setIsLoaded(true);
      return;
    }

    try {
      const parsed = JSON.parse(saved) as unknown;
      setMemories(deserializeMemories(parsed));
    } catch (error) {
      console.error('Failed to parse country memories:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') {
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
  }, [isLoaded, memories]);

  const memoriesByCountry = useMemo(() => {
    return new Map(memories.map((memory) => [memory.countryCode, memory]));
  }, [memories]);

  const recordQuizResults = useCallback((results: QuizResult[]) => {
    if (results.length === 0) {
      return;
    }

    setMemories((previous) => {
      let nextMap = new Map(previous.map((memory) => [memory.countryCode, memory]));

      const ordered = [...results].sort((left, right) => left.timestamp.getTime() - right.timestamp.getTime());
      for (const result of ordered) {
        nextMap = updateMemoryAfterAnswer(result.countryCode, nextMap, mapQualityFromResult(result), {
          today: result.timestamp,
        });
      }

      return Array.from(nextMap.values()).sort((left, right) => left.countryCode.localeCompare(right.countryCode));
    });
  }, []);

  const clearMemories = useCallback(() => {
    setMemories([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  return {
    memories,
    memoriesByCountry,
    isLoaded,
    recordQuizResults,
    clearMemories,
  };
}
