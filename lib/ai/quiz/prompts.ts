import 'server-only';

import type { QuizReviewInput } from './types';

export const QUIZ_REVIEW_SYSTEM_PROMPT = `You are a geography tutor writing concise study feedback.
Return only learner-facing content.
No planning text.
No markdown.
No extra fields.`;

export function createQuizReviewPrompt(input: QuizReviewInput): string {
  const wrongAnswersBlock =
    input.wrongAnswers
      .map((item) => {
        return `- reviewKey: ${item.reviewKey} | type: ${item.questionType} | country: ${item.countryName} (${item.countryCode}) | user: ${item.userAnswer} | correct: ${item.correctAnswer}`;
      })
      .join('\n') || '- none';

  return `Create one end-of-quiz review as valid JSON only.

Quiz info:
- score: ${input.correctCount}/${input.totalCount}
- accuracy: ${input.accuracy}%
- wrong answers count: ${input.wrongAnswers.length}

Wrong answers:
${wrongAnswersBlock}

Return JSON in this exact shape:
{
  "summary": "string",
  "items": [
    {
      "reviewKey": "string",
      "differenceNote": "string",
      "memoryHook": "string"
    }
  ]
}

Important:
- Return one item for each wrong answer
- Keep the SAME reviewKey for each corresponding item
- Do not invent or change reviewKey values
- Generate only the teaching text and return it with the provided reviewKey
- Do not return extra metadata

Rules for summary:
- 2 to 3 short sentences
- focus on the most important mistakes or patterns
- concise, vivid, and learner-friendly
- no markdown
- no bullets
- no extra text outside JSON

Rules for each item:
- differenceNote = short compare/contrast note that fixes the exact mistake
- memoryHook = short memorable study cue

By question type:
- Flag:
  - differenceNote should compare the wrong and correct answers using visible flag differences such as colors, symbols, or layout
  - memoryHook should help remember the correct flag visually

- Capital:
  - differenceNote should compare the wrong and correct country-capital pairing clearly
  - memoryHook should use sound, imagery, uniqueness, or a tiny story to remember the correct capital

- Region:
  - differenceNote should compare the wrong and correct regions clearly
  - memoryHook should describe where the country sits on the map or globe, and may mention nearby countries or surrounding position if useful

Writing style:
- natural and varied
- student-friendly
- vivid but short
- not robotic
- no repeated phrase templates
- no reasoning or planning text

Important:
- Do not skip any wrong answer
- Do not add extra items
- If there is only one wrong answer, make that item especially clear and memorable
- If there are many wrong answers, keep the summary focused on the most important patterns
- If the same confusion appears more than once, strengthen that item instead of making it vague

Return JSON only.;`

}
