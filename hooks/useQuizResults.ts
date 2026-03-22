'use client';

import { useEffect, useMemo, useState } from 'react';
import type { QuizResult } from '@/app/types/quiz';

const STORAGE_KEY = 'worldspin-quiz-results';

type SerializableQuizResult = Omit<QuizResult, 'timestamp'> & {
  timestamp: string;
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

  return {
    results,
    isLoaded,
    accuracy,
    recordResults,
    clearResults,
  };
}
