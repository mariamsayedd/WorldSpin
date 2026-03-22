'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { QuizMode, QuizResult, QuizSessionSummary } from '@/app/types/quiz';

const STORAGE_KEY = 'worldspin-quiz-results';

type SerializableQuizResult = Omit<QuizResult, 'timestamp'> & {
  timestamp: string;
};

type SessionBucket = {
  id: string;
  mode: QuizMode;
  date: Date;
  total: number;
  correct: number;
};

function deserializeResults(payload: unknown): QuizResult[] {
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload
    .filter((item): item is SerializableQuizResult => {
      return (
        typeof item === 'object' &&
        item !== null &&
        'questionId' in item &&
        'countryCode' in item &&
        'questionType' in item &&
        'correct' in item &&
        'userAnswer' in item &&
        'correctAnswer' in item &&
        'timestamp' in item
      );
    })
    .map((item) => ({
      questionId: item.questionId,
      countryCode: item.countryCode,
      questionType: item.questionType,
      correct: item.correct,
      userAnswer: item.userAnswer,
      correctAnswer: item.correctAnswer,
      timestamp: new Date(item.timestamp),
      sessionId:
        'sessionId' in item && typeof item.sessionId === 'string' ? item.sessionId : undefined,
      mode: 'mode' in item && (item.mode === 'quick' || item.mode === 'challenge') ? item.mode : undefined,
    }))
    .filter((item) => !Number.isNaN(item.timestamp.getTime()));
}

export function useQuizResults() {
  const [results, setResults] = useState<QuizResult[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const storedValue = localStorage.getItem(STORAGE_KEY);
    if (!storedValue) {
      setIsLoaded(true);
      return;
    }

    try {
      const parsed = JSON.parse(storedValue) as unknown;
      setResults(deserializeResults(parsed));
    } catch (error) {
      console.error('Failed to parse quiz results:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') {
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  }, [isLoaded, results]);

  const recordResults = (newResults: QuizResult[]) => {
    if (newResults.length === 0) {
      return;
    }

    setResults((previous) => [...previous, ...newResults]);
  };

  const clearResults = () => {
    setResults([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const accuracy = useMemo(() => {
    if (results.length === 0) {
      return 0;
    }

    const correct = results.filter((result) => result.correct).length;
    return Math.round((correct / results.length) * 100);
  }, [results]);

  const getAccuracy = useCallback((countryCode: string): number => {
    const countryResults = results.filter((result) => result.countryCode === countryCode);
    if (countryResults.length === 0) {
      return 0;
    }

    const correct = countryResults.filter((result) => result.correct).length;
    return Math.round((correct / countryResults.length) * 100);
  }, [results]);

  const getAllQuizSessions = useCallback((): QuizSessionSummary[] => {
    const sessionBuckets = new Map<string, SessionBucket>();

    results.forEach((result) => {
      if (!result.sessionId || !result.mode) {
        return;
      }

      const existing = sessionBuckets.get(result.sessionId);
      if (!existing) {
        sessionBuckets.set(result.sessionId, {
          id: result.sessionId,
          mode: result.mode,
          date: result.timestamp,
          total: 1,
          correct: result.correct ? 1 : 0,
        });
        return;
      }

      existing.total += 1;
      if (result.correct) {
        existing.correct += 1;
      }
      if (result.timestamp.getTime() < existing.date.getTime()) {
        existing.date = result.timestamp;
      }
    });

    return Array.from(sessionBuckets.values())
      .map((bucket) => ({
        id: bucket.id,
        date: bucket.date,
        mode: bucket.mode,
        score: bucket.correct,
        total: bucket.total,
        percentage: bucket.total > 0 ? Math.round((bucket.correct / bucket.total) * 100) : 0,
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [results]);

  return {
    results,
    isLoaded,
    accuracy,
    getAccuracy,
    getAllQuizSessions,
    recordResults,
    clearResults,
  };
}
