import type { QuizMode, QuizResult } from '@/app/types/quiz';
import type { QuizSession } from './session-types';

export function toQuizResultsForPersistence(
  session: QuizSession,
  mode: QuizMode
): QuizResult[] {
  const questionsById = new Map(session.questions.map((question) => [question.id, question]));

  return session.answers.flatMap((answer) => {
    const question = questionsById.get(answer.questionId);
    if (!question) {
      return [];
    }

    return [
      {
        questionId: answer.questionId,
        countryCode: question.countryCode,
        questionType: question.questionType,
        correct: answer.isCorrect,
        userAnswer: answer.userAnswer,
        correctAnswer: question.correctAnswer,
        timestamp: new Date(answer.answeredAt),
        sessionId: session.id,
        mode,
      },
    ];
  });
}
