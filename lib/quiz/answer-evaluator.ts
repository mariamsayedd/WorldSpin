import type {
  FeedbackResult,
  QuizSessionAnswer,
  QuizSessionQuestion,
} from './session-types';

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function evaluateSessionAnswer(
  question: QuizSessionQuestion,
  userAnswer: string,
  responseTimeMs?: number
): { answer: QuizSessionAnswer; feedback: FeedbackResult } {
  const isCorrect = normalize(userAnswer) === normalize(question.correctAnswer);

  const answer: QuizSessionAnswer = {
    questionId: question.id,
    userAnswer,
    isCorrect,
    answeredAt: new Date().toISOString(),
    ...(typeof responseTimeMs === 'number' ? { responseTimeMs } : {}),
  };

  const feedback: FeedbackResult = {
    questionId: question.id,
    isCorrect,
    userAnswer,
    correctAnswer: question.correctAnswer,
  };

  return { answer, feedback };
}
