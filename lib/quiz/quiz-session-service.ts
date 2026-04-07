import { evaluateSessionAnswer } from './answer-evaluator';
import type {
  AnswerSubmissionResult,
  QuizSession,
  QuizSessionQuestion,
  QuizSessionTypeBreakdown,
} from './session-types';

function createEmptyBreakdown(): QuizSessionTypeBreakdown {
  return {
    flag: { correct: 0, total: 0, percentage: 0 },
    capital: { correct: 0, total: 0, percentage: 0 },
    region: { correct: 0, total: 0, percentage: 0 },
  };
}

export function getCurrentSessionQuestion(session: QuizSession): QuizSessionQuestion | null {
  return session.questions[session.currentQuestionIndex] ?? null;
}

export function submitSessionAnswer(
  session: QuizSession,
  userAnswer: string,
  responseTimeMs?: number
): AnswerSubmissionResult {
  const question = getCurrentSessionQuestion(session);
  if (!question) {
    throw new Error('No active question available');
  }

  const existing = session.answers.find((answer) => answer.questionId === question.id);
  if (existing) {
    throw new Error('Question already answered');
  }

  const { answer, feedback } = evaluateSessionAnswer(question, userAnswer, responseTimeMs);

  return {
    session: {
      ...session,
      answers: [...session.answers, answer],
    },
    answer,
    feedback,
  };
}

export function advanceSession(session: QuizSession): QuizSession {
  const isLastQuestion = session.currentQuestionIndex >= session.questions.length - 1;

  if (isLastQuestion) {
    return completeSession(session);
  }

  return {
    ...session,
    currentQuestionIndex: session.currentQuestionIndex + 1,
  };
}

export function completeSession(session: QuizSession): QuizSession {
  const breakdown = createEmptyBreakdown();

  for (const answer of session.answers) {
    const question = session.questions.find((item) => item.id === answer.questionId);
    if (!question) {
      continue;
    }

    const bucket = breakdown[question.questionType];
    bucket.total += 1;
    if (answer.isCorrect) {
      bucket.correct += 1;
    }
  }

  (Object.keys(breakdown) as Array<keyof QuizSessionTypeBreakdown>).forEach((key) => {
    const item = breakdown[key];
    item.percentage = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
  });

  const totalCount = session.questions.length;
  const correctCount = session.answers.filter((answer) => answer.isCorrect).length;
  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    ...session,
    completed: true,
    currentQuestionIndex: Math.min(session.currentQuestionIndex, Math.max(totalCount - 1, 0)),
    summary: {
      correctCount,
      totalCount,
      accuracy,
      breakdown,
    },
  };
}
