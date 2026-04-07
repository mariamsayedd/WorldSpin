import 'server-only';

import type { QuizMode } from '@/app/types/quiz';
import { generateQuiz } from './question-generator';
import type {
  CreateQuizSessionInput,
  QuizSession,
  QuizSessionMode,
  QuizSessionQuestion,
} from './session-types';

function normalizeMode(mode: QuizSessionMode): QuizMode {
  if (mode === 'challenge') {
    return 'challenge';
  }

  return 'quick';
}

function sessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function buildQuizSession(input: CreateQuizSessionInput): Promise<QuizSession> {
  const normalizedMode = normalizeMode(input.mode);
  const generatedQuestions = generateQuiz(
    input.allCountries,
    input.visitedCountries,
    normalizedMode
  );

  const countryByCode = new Map(input.allCountries.map((country) => [country.code, country]));

  const sessionQuestions: QuizSessionQuestion[] = generatedQuestions.map((question) => {
    const country = countryByCode.get(question.countryCode);

    return {
      id: question.id,
      countryCode: question.countryCode,
      countryName: country?.name ?? question.countryCode,
      questionType: question.type,
      prompt: question.question,
      correctAnswer: question.correctAnswer,
      options: question.options,
      flagUrl: question.flagUrl,
      region: question.metadata.region,
    };
  });

  return {
    id: sessionId(),
    mode: input.mode,
    createdAt: new Date().toISOString(),
    currentQuestionIndex: 0,
    completed: false,
    questions: sessionQuestions,
    answers: [],
  };
}
