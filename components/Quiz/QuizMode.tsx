'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { CountryData } from '@/lib/data';
import { calculateMasteryLevel, calculateMasteryUpdates } from '@/lib/quiz/mastery-calculator';
import { toQuizResultsForPersistence } from '@/lib/quiz/mastery-updater';
import { useCountryMemories } from '@/hooks/useCountryMemories';
import { useQuizResults } from '@/hooks/useQuizResults';
import { useQuizRunner } from '@/hooks/useQuizRunner';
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
  const quiz = useQuizRunner({ allCountries, visitedCountries });
  const { results: historicalResults, recordResults } = useQuizResults();
  const { recordQuizResults: recordCountryMemories } = useCountryMemories();
  const recordedSessionRef = useRef<string | null>(null);

  const countryMap = useMemo(() => {
    return new Map(allCountries.map((country) => [country.code, country]));
  }, [allCountries]);

  useEffect(() => {
    if (quiz.state !== 'completed' || !quiz.session || !quiz.mode) {
      return;
    }

    if (recordedSessionRef.current === quiz.session.id) {
      return;
    }

    if (quiz.mode === 'review') {
      return;
    }

    const mode = quiz.mode as QuizModeType;
    const results = toQuizResultsForPersistence(quiz.session, mode);
    recordResults(results);
    recordCountryMemories(results);
    recordedSessionRef.current = quiz.session.id;
  }, [quiz.state, quiz.session, quiz.mode, recordResults, recordCountryMemories]);

  const masteryUpdates = useMemo(() => {
    if (!quiz.session || !quiz.mode || quiz.mode === 'review') {
      return [];
    }

    const mode = quiz.mode as QuizModeType;
    const sessionResults = toQuizResultsForPersistence(quiz.session, mode);
    const countryNames = new Map(allCountries.map((country) => [country.code, country.name]));

    return calculateMasteryUpdates(sessionResults, historicalResults, countryNames);
  }, [allCountries, historicalResults, quiz.mode, quiz.session]);

  const currentCountry = quiz.currentQuestion
    ? countryMap.get(quiz.currentQuestion.countryCode) ?? null
    : null;

  const wrongAnswerDetails = useMemo(() => {
    if (!quiz.session) {
      return [];
    }

    const normalize = (value: string) => value.trim().toLowerCase();

    return quiz.session.answers
      .map((answer) => {
        if (answer.isCorrect) {
          return null;
        }

        const question = quiz.session?.questions.find((item) => item.id === answer.questionId);
        if (!question) {
          return null;
        }

        const wrongCountry =
          question.questionType === 'capital'
            ? allCountries.find((country) => normalize(country.capital) === normalize(answer.userAnswer))
            : allCountries.find((country) => normalize(country.name) === normalize(answer.userAnswer));

        const correctCountry = allCountries.find((country) => country.code === question.countryCode);

        return {
          reviewKey: question.id,
          countryCode: question.countryCode,
          countryName: question.countryName,
          questionType: question.questionType,
          userAnswer: answer.userAnswer,
          correctAnswer: question.correctAnswer,
          correctFlagUrl: correctCountry?.flag,
          wrongFlagUrl: wrongCountry?.flag,
        };
      })
      .filter((item) => item !== null);
  }, [allCountries, quiz.session]);

  if (visitedCount === 0) {
    return <QuizEmptyState onStartExploring={onExit} />;
  }

  if (quiz.state === 'setup' || quiz.state === 'not-started') {
    return (
      <div className="w-full">
        {quiz.error ? (
          <div className="mx-auto mb-4 w-full max-w-4xl rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-200">
            {quiz.error}
          </div>
        ) : null}

        {quiz.isCreating ? (
          <div className="mx-auto mb-4 w-full max-w-4xl rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-white/80">
            Preparing your quiz session...
          </div>
        ) : null}

        <QuizSetup
          visitedCount={visitedCount}
          onStartQuiz={(mode) => {
            void quiz.startQuiz(mode);
          }}
          onCancel={onExit}
        />
      </div>
    );
  }

  if (quiz.state === 'in-progress' && quiz.currentQuestion) {
    return (
      <QuizQuestion
        question={{
          id: quiz.currentQuestion.id,
          type: quiz.currentQuestion.questionType,
          countryCode: quiz.currentQuestion.countryCode,
          question: quiz.currentQuestion.prompt,
          correctAnswer: quiz.currentQuestion.correctAnswer,
          options: quiz.currentQuestion.options,
          flagUrl: quiz.currentQuestion.flagUrl,
          metadata: {
            difficulty: 'medium',
            region: quiz.currentQuestion.region,
          },
        }}
        currentIndex={quiz.currentIndex}
        totalQuestions={quiz.totalQuestions}
        onSelectAnswer={(answer) => {
          quiz.submitAnswer(answer);
        }}
        selectedAnswer={null}
        isAnswered={false}
      />
    );
  }

  if (quiz.state === 'feedback' && quiz.currentQuestion && quiz.feedback && currentCountry) {
    const historicalForCountry = historicalResults.filter(
      (result) => result.countryCode === quiz.currentQuestion?.countryCode
    );

    const previousCorrect = historicalForCountry.filter((result) => result.correct).length;
    const previousAccuracy =
      historicalForCountry.length > 0
        ? Math.round((previousCorrect / historicalForCountry.length) * 100)
        : 0;

    const newAccuracy =
      historicalForCountry.length + 1 > 0
        ? Math.round(
            ((previousCorrect + (quiz.feedback.isCorrect ? 1 : 0)) /
              (historicalForCountry.length + 1)) *
              100
          )
        : 0;

    return (
      <QuizFeedback
        questionType={quiz.currentQuestion.questionType}
        correctAnswer={quiz.currentQuestion.correctAnswer}
        userAnswer={quiz.feedback.userAnswer}
        isCorrect={quiz.feedback.isCorrect}
        country={currentCountry}
        newMasteryLevel={calculateMasteryLevel(Math.max(previousAccuracy, newAccuracy))}
        onNext={quiz.nextQuestion}
      />
    );
  }

  if (quiz.state === 'completed' && quiz.session && quiz.session.summary) {
    const breakdown = quiz.session.summary.breakdown;

    return (
      <QuizResults
        session={{
          id: quiz.session.id,
          mode: (quiz.mode === 'challenge' ? 'challenge' : 'quick') as QuizModeType,
          startedAt: new Date(quiz.session.createdAt),
          completedAt: new Date(),
          questions: [],
          results: [],
          score: quiz.session.summary.correctCount,
          totalQuestions: quiz.session.summary.totalCount,
          percentage: quiz.session.summary.accuracy,
          breakdown: {
            flag: breakdown.flag,
            capital: breakdown.capital,
            region: breakdown.region,
          },
        }}
        updatedMastery={masteryUpdates}
        wrongAnswerDetails={wrongAnswerDetails}
        review={quiz.session.review}
        isReviewLoading={quiz.isGeneratingReview}
        reviewError={quiz.reviewError}
        onGenerateReview={() => {
          void quiz.generateReview();
        }}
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
