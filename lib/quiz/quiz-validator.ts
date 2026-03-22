import type { QuizQuestion, QuizResult } from '@/app/types/quiz';

export class QuizValidator {
  validateAnswer(question: QuizQuestion, userAnswer: string): QuizResult {
    const normalizedUserAnswer = userAnswer.trim().toLowerCase();
    const normalizedCorrectAnswer = question.correctAnswer.trim().toLowerCase();

    return {
      questionId: question.id,
      countryCode: question.countryCode,
      questionType: question.type,
      correct: normalizedUserAnswer === normalizedCorrectAnswer,
      userAnswer,
      correctAnswer: question.correctAnswer,
      timestamp: new Date(),
    };
  }

  validateSession(questions: QuizQuestion[], answers: Map<string, string>): QuizResult[] {
    return questions.map((question) => {
      const userAnswer = answers.get(question.id);

      if (!userAnswer) {
        throw new Error(`Missing answer for question ${question.id}`);
      }

      return this.validateAnswer(question, userAnswer);
    });
  }
}

export function validateAnswer(question: QuizQuestion, userAnswer: string): QuizResult {
  const validator = new QuizValidator();
  return validator.validateAnswer(question, userAnswer);
}
