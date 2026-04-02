'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CountryData } from '@/lib/data';
import { calculateMasteryLevel, calculateMasteryUpdates } from '@/lib/quiz/mastery-calculator';
import { generateQuiz } from '@/lib/quiz/question-generator';
import { useCountryMemories } from '@/hooks/useCountryMemories';
import { useQuizResults } from '@/hooks/useQuizResults';
import { useQuizSession } from '@/hooks/useQuizSession';
import type { QuizMode as QuizModeType } from '@/app/types/quiz';
import QuizEmptyState from './QuizEmptyState';
import QuizFeedback from './QuizFeedback';
import QuizQuestion from './QuizQuestion';
import QuizResults from './QuizResults';
import QuizSetup from './QuizSetup';

type QuizModeProps = {
  visitedCountries: string[];
  allCountries: CountryData[];
  visitedCount: number;
  onExit: () => void;
};

export default function QuizMode({
  visitedCountries,
  allCountries,
  visitedCount,
  onExit,
}: QuizModeProps) {
  const quiz = useQuizSession();
  const { results: historicalResults, recordResults } = useQuizResults();
  const { memoriesByCountry, recordQuizResults: recordCountryMemories } = useCountryMemories();
  const [error, setError] = useState<string | null>(null);
  const recordedSessionRef = useRef<string | null>(null);

  const countryMap = useMemo(() => {
    return new Map(allCountries.map((country) => [country.code, country]));
  }, [allCountries]);

  useEffect(() => {
    if (quiz.state !== 'completed' || !quiz.session) {
      return;
    }

    if (recordedSessionRef.current === quiz.session.id) {
      return;
    }

    recordResults(quiz.session.results);
    recordCountryMemories(quiz.session.results);
    recordedSessionRef.current = quiz.session.id;
  }, [quiz.state, quiz.session, recordResults, recordCountryMemories]);

  const handleStartQuiz = (mode: QuizModeType) => {
    try {
      setError(null);
      const questions = generateQuiz(allCountries, visitedCountries, mode, {
        memoriesByCountry,
        historicalResults,
        today: new Date(),
      });
      quiz.startQuiz(mode, questions);
    } catch (generationError) {
      const message = generationError instanceof Error ? generationError.message : 'Failed to start quiz';
      setError(message);
    }
  };

  const masteryUpdates = useMemo(() => {
    if (!quiz.session) {
      return [];
    }

    const countryNames = new Map(allCountries.map((country) => [country.code, country.name]));
    return calculateMasteryUpdates(quiz.session.results, historicalResults, countryNames);
  }, [allCountries, historicalResults, quiz.session]);

  const currentCountry = quiz.currentQuestion ? countryMap.get(quiz.currentQuestion.countryCode) ?? null : null;

  if (visitedCount === 0) {
    return <QuizEmptyState onStartExploring={onExit} />;
  }

  if (quiz.state === 'not-started' || quiz.state === 'setup') {
    return (
      <div className="w-full">
        {error ? (
          <div className="mx-auto mb-4 w-full max-w-4xl rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-200">
            {error}
          </div>
        ) : null}
        <QuizSetup visitedCount={visitedCount} onStartQuiz={handleStartQuiz} onCancel={onExit} />
      </div>
    );
  }

  if (quiz.state === 'in-progress' && quiz.currentQuestion) {
    return (
      <QuizQuestion
        question={quiz.currentQuestion}
        currentIndex={quiz.currentIndex}
        totalQuestions={quiz.totalQuestions}
        onSelectAnswer={(answer) => {
          quiz.submitAnswer(answer);
        }}
        selectedAnswer={quiz.userAnswer}
        isAnswered={false}
      />
    );
  }

  if (quiz.state === 'feedback' && quiz.currentQuestion && quiz.currentResult && currentCountry) {
    const historicalForCountry = historicalResults.filter(
      (result) => result.countryCode === quiz.currentResult?.countryCode
    );

    const previousCorrect = historicalForCountry.filter((result) => result.correct).length;
    const previousAccuracy =
      historicalForCountry.length > 0
        ? Math.round((previousCorrect / historicalForCountry.length) * 100)
        : 0;

    const newAccuracy =
      historicalForCountry.length + 1 > 0
        ? Math.round(
            ((previousCorrect + (quiz.currentResult.correct ? 1 : 0)) /
              (historicalForCountry.length + 1)) *
              100
          )
        : 0;

    return (
      <QuizFeedback
        question={quiz.currentQuestion}
        userAnswer={quiz.currentResult.userAnswer}
        isCorrect={quiz.currentResult.correct}
        country={currentCountry}
        newMasteryLevel={calculateMasteryLevel(Math.max(previousAccuracy, newAccuracy))}
        onNext={quiz.nextQuestion}
      />
    );
  }

  if (quiz.state === 'completed' && quiz.session) {
    return (
      <QuizResults
        session={quiz.session}
        updatedMastery={masteryUpdates}
        onRetake={quiz.retryQuiz}
        onExit={() => {
          quiz.exitQuiz();
          onExit();
        }}
      />
    );
  }

  return null;
}
