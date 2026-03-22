'use client';

import { useCallback, useMemo, useState } from 'react';
import { calculateBreakdown, calculateScore } from '@/lib/quiz/quiz-scorer';
import { validateAnswer } from '@/lib/quiz/quiz-validator';
import type { QuizMode, QuizQuestion, QuizResult, QuizState, QuizTransition, QuizSession } from '@/app/types/quiz';

export function useQuizSession() {
  const [state, setState] = useState<QuizState>('setup');
  const [mode, setMode] = useState<QuizMode | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, string>>(new Map());
  const [results, setResults] = useState<QuizResult[]>([]);
  const [session, setSession] = useState<QuizSession | null>(null);
  const [startedAt, setStartedAt] = useState<Date | null>(null);

  const transition = useCallback((event: QuizTransition) => {
    if (event === 'EXIT_QUIZ') {
      setState('not-started');
      return;
    }

    if (event === 'SELECT_MODE') {
      setState('setup');
      return;
    }

    if (event === 'START_QUIZ') {
      setState('in-progress');
      return;
    }

    if (event === 'SUBMIT_ANSWER') {
      setState('feedback');
      return;
    }

    if (event === 'NEXT_QUESTION') {
      setState('in-progress');
      return;
    }

    if (event === 'COMPLETE_QUIZ') {
      setState('completed');
      return;
    }

    if (event === 'RETRY_QUIZ') {
      setState('in-progress');
    }
  }, []);

  const resetSessionData = useCallback(() => {
    setMode(null);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers(new Map());
    setResults([]);
    setSession(null);
    setStartedAt(null);
  }, []);

  const startQuiz = useCallback((selectedMode: QuizMode, generatedQuestions: QuizQuestion[]) => {
    setMode(selectedMode);
    setQuestions(generatedQuestions);
    setCurrentIndex(0);
    setAnswers(new Map());
    setResults([]);
    setSession(null);
    setStartedAt(new Date());
    transition('START_QUIZ');
  }, [transition]);

  const submitAnswer = useCallback((answer: string) => {
    const currentQuestion = questions[currentIndex];
    if (!currentQuestion) {
      return;
    }

    const result = validateAnswer(currentQuestion, answer);

    setAnswers((previous) => {
      const updated = new Map(previous);
      updated.set(currentQuestion.id, answer);
      return updated;
    });

    setResults((previous) => [...previous, result]);
    transition('SUBMIT_ANSWER');
  }, [currentIndex, questions, transition]);

  const nextQuestion = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((previous) => previous + 1);
      transition('NEXT_QUESTION');
      return;
    }

    if (!mode) {
      return;
    }

    const sessionId = `quiz-${Date.now()}`;
    const enrichedResults = results.map((result) => ({
      ...result,
      sessionId,
      mode,
    }));

    const { score, total, percentage } = calculateScore(enrichedResults);
    const breakdown = calculateBreakdown(enrichedResults);

    const completedSession: QuizSession = {
      id: sessionId,
      mode,
      startedAt: startedAt ?? new Date(),
      completedAt: new Date(),
      questions,
      results: enrichedResults,
      score,
      totalQuestions: total,
      percentage,
      breakdown,
    };

    setSession(completedSession);
    transition('COMPLETE_QUIZ');
  }, [currentIndex, mode, questions, results, startedAt, transition]);

  const retryQuiz = useCallback(() => {
    setCurrentIndex(0);
    setAnswers(new Map());
    setResults([]);
    setSession(null);
    setStartedAt(new Date());
    transition('RETRY_QUIZ');
  }, [transition]);

  const goToSetup = useCallback(() => {
    transition('SELECT_MODE');
  }, [transition]);

  const exitQuiz = useCallback(() => {
    resetSessionData();
    transition('EXIT_QUIZ');
  }, [resetSessionData, transition]);

  const currentQuestion = useMemo(() => questions[currentIndex] ?? null, [questions, currentIndex]);
  const currentResult = useMemo(() => results[currentIndex] ?? null, [results, currentIndex]);

  const userAnswer = currentQuestion ? (answers.get(currentQuestion.id) ?? null) : null;

  return {
    state,
    mode,
    currentQuestion,
    currentIndex,
    totalQuestions: questions.length,
    userAnswer,
    currentResult,
    session,
    startQuiz,
    submitAnswer,
    nextQuestion,
    retryQuiz,
    goToSetup,
    exitQuiz,
  };
}
