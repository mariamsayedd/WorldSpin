'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { QuizState } from '@/app/types/quiz';
import {
  advanceSession,
  completeSession,
  getCurrentSessionQuestion,
  submitSessionAnswer,
} from '@/lib/quiz/quiz-session-service';
import type {
  CreateQuizSessionInput,
  CreateQuizSessionOutput,
  FeedbackResult,
  QuizSessionMode,
  QuizReviewInsight,
} from '@/lib/quiz/session-types';
import { useQuizSession } from './useQuizSession';

type UseQuizRunnerParams = {
  allCountries: CreateQuizSessionInput['allCountries'];
  visitedCountries: string[];
};

export function useQuizRunner({ allCountries, visitedCountries }: UseQuizRunnerParams) {
  const { session, setSession, clearSession } = useQuizSession();
  const [state, setState] = useState<QuizState>('setup');
  const [mode, setMode] = useState<QuizSessionMode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackResult | null>(null);
  const [isGeneratingReview, setIsGeneratingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const answerStartedAtRef = useRef<number>(0);

  const createSession = useCallback(
    async (selectedMode: QuizSessionMode) => {
      setIsCreating(true);
      setError(null);

      try {
        const response = await fetch('/api/quiz/create-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: selectedMode,
            allCountries,
            visitedCountries,
          } satisfies CreateQuizSessionInput),
        });

        if (!response.ok) {
          throw new Error(`Failed to create quiz session (${response.status})`);
        }

        const payload = (await response.json()) as CreateQuizSessionOutput;
        setSession(payload.session);
        setMode(selectedMode);
        setFeedback(null);
        answerStartedAtRef.current = Date.now();
        setState('in-progress');
      } catch (sessionError) {
        const message =
          sessionError instanceof Error ? sessionError.message : 'Failed to create quiz session';
        setError(message);
      } finally {
        setIsCreating(false);
      }
    },
    [allCountries, setSession, visitedCountries]
  );

  const submitAnswer = useCallback(
    (answer: string) => {
      if (!session) {
        return;
      }

      try {
        const responseTimeMs = answerStartedAtRef.current
          ? Date.now() - answerStartedAtRef.current
          : undefined;
        const result = submitSessionAnswer(session, answer, responseTimeMs);
        setSession(result.session);
        setFeedback(result.feedback);
        setState('feedback');
      } catch (submitError) {
        const message = submitError instanceof Error ? submitError.message : 'Failed to submit answer';
        setError(message);
      }
    },
    [session, setSession]
  );

  const nextQuestion = useCallback(() => {
    if (!session) {
      return;
    }

    const next = advanceSession(session);

    if (next.completed) {
      const completed = completeSession(next);
      setSession(completed);
      setFeedback(null);
      setState('completed');
      return;
    }

    setSession(next);
    setFeedback(null);
    answerStartedAtRef.current = Date.now();
    setState('in-progress');
  }, [session, setSession]);

  const generateReview = useCallback(async () => {
    if (!session || session.review || isGeneratingReview) {
      return;
    }

    const wrongAnswers = session.answers
      .map((answer) => {
        const question = session.questions.find((item) => item.id === answer.questionId);
        if (!question || answer.isCorrect) {
          return null;
        }

        return {
          countryCode: question.countryCode,
          countryName: question.countryName,
          questionType: question.questionType,
          userAnswer: answer.userAnswer,
          correctAnswer: question.correctAnswer,
        };
      })
      .filter(
        (
          item
        ): item is {
          countryCode: string;
          countryName: string;
          questionType: 'flag' | 'capital' | 'region';
          userAnswer: string;
          correctAnswer: string;
        } => item !== null
      );

    setIsGeneratingReview(true);
    setReviewError(null);

    try {
      const response = await fetch('/api/quiz/generate-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          mode: session.mode,
          correctCount: session.summary?.correctCount ?? session.answers.filter((item) => item.isCorrect).length,
          totalCount: session.summary?.totalCount ?? session.questions.length,
          accuracy:
            session.summary?.accuracy ??
            (session.questions.length > 0
              ? Math.round(
                  (session.answers.filter((item) => item.isCorrect).length / session.questions.length) * 100
                )
              : 0),
          wrongAnswers,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate review (${response.status})`);
      }

      const payload = (await response.json()) as { review: QuizReviewInsight };
      console.info('[AI][QuizReview] Review payload received', {
        sessionId: session.id,
        summaryLength: payload.review.summary?.trim().length ?? 0,
        weakAreas: payload.review.weakAreas?.length ?? 0,
        confusionNotes: payload.review.confusionNotes?.length ?? 0,
      });
      setSession({ ...session, review: payload.review });
    } catch (error) {
      setReviewError(error instanceof Error ? error.message : 'Failed to generate review');
    } finally {
      setIsGeneratingReview(false);
    }
  }, [isGeneratingReview, session, setSession]);

  useEffect(() => {
    if (state !== 'completed' || !session || session.review || isGeneratingReview) {
      return;
    }

    void generateReview();
  }, [generateReview, isGeneratingReview, session, state]);

  const retryQuiz = useCallback(() => {
    if (!mode) {
      return;
    }

    void createSession(mode);
  }, [createSession, mode]);

  const exitQuiz = useCallback(() => {
    clearSession();
    setState('setup');
    setMode(null);
    setFeedback(null);
    setError(null);
  }, [clearSession]);

  const currentQuestion = useMemo(() => {
    return session ? getCurrentSessionQuestion(session) : null;
  }, [session]);

  return {
    state,
    session,
    mode,
    error,
    isCreating,
    isGeneratingReview,
    reviewError,
    feedback,
    currentQuestion,
    currentIndex: session?.currentQuestionIndex ?? 0,
    totalQuestions: session?.questions.length ?? 0,
    startQuiz: createSession,
    submitAnswer,
    nextQuestion,
    retryQuiz,
    exitQuiz,
  };
}
