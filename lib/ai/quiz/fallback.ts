import type {
  QuizReviewInsight,
  QuizReviewItem,
  QuizReviewInput,
  QuizReviewWrongAnswerInput,
} from './types';

function buildDifferenceNote(item: QuizReviewWrongAnswerInput): string {
  if (item.questionType === 'flag') {
    return `You selected ${item.userAnswer}, but the correct flag was ${item.countryName}. Compare the two flags directly and focus on the clearest visual difference.`;
  }

  if (item.questionType === 'capital') {
    return `${item.correctAnswer} belongs to ${item.countryName}, while ${item.userAnswer} belongs elsewhere. Keep the correct country-capital pairing fixed together.`;
  }

  return `${item.countryName} belongs to ${item.correctAnswer}, not ${item.userAnswer}. Re-anchor it by checking where it sits on the globe.`;
}

function buildMemoryHook(item: QuizReviewWrongAnswerInput): string {
  if (item.questionType === 'flag') {
    return `Picture ${item.countryName}'s flag and lock onto one standout feature before you choose next time.`;
  }

  if (item.questionType === 'capital') {
    return `Say "${item.correctAnswer} — ${item.countryName}" as one phrase until the pair feels automatic.`;
  }

  return `Picture ${item.countryName} inside ${item.correctAnswer} and place it near countries you already know on the globe.`;
}

export function buildFallbackItems(input: QuizReviewInput): QuizReviewItem[] {
  return input.wrongAnswers.map((item) => ({
    reviewKey: item.reviewKey,
    differenceNote: buildDifferenceNote(item),
    memoryHook: buildMemoryHook(item),
  }));
}

export function buildFallbackReview(input: QuizReviewInput, validationErrors?: string[]): QuizReviewInsight {
  const items = buildFallbackItems(input);

  const summary =
    input.wrongAnswers.length === 0
      ? 'No missed questions in this session. Recheck one flag and one capital tomorrow to keep recall sharp.'
      : `You missed ${input.wrongAnswers.length} question${input.wrongAnswers.length === 1 ? '' : 's'}. Review the contrast notes and memory hooks below, then retest the same countries to reinforce retention.`;

  return {
    summary,
    items,
    source: 'fallback',
    generatedAt: new Date().toISOString(),
    ...(validationErrors && validationErrors.length > 0 ? { validationErrors } : {}),
  };
}
