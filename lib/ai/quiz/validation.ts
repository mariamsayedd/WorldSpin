import type {
  QuizReviewAIOutput,
  QuizReviewValidationResult,
  QuizReviewWrongAnswerInput,
} from './types';

function extractJsonObject(raw: string): string | null {
  const trimmed = raw.trim();

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }

  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) {
    const candidate = fenced[1].trim();
    if (candidate.startsWith('{') && candidate.endsWith('}')) {
      return candidate;
    }
  }

  const start = raw.indexOf('{');
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < raw.length; i += 1) {
    const char = raw[i];

    if (inString) {
      if (escape) {
        escape = false;
      } else if (char === '\\') {
        escape = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === '{') {
      depth += 1;
      continue;
    }

    if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        return raw.slice(start, i + 1).trim();
      }
    }
  }

  return null;
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function hasReasoningLeakage(value: string): boolean {
  const patterns = [
    /we need to/i,
    /let'?s think/i,
    /step\s*\d+/i,
    /sentence\s*\d+/i,
    /first[,\s]/i,
    /second[,\s]/i,
    /third[,\s]/i,
    /i will/i,
    /reasoning/i,
  ];

  return patterns.some((pattern) => pattern.test(value));
}

function isGenericText(value: string): boolean {
  const normalized = cleanText(value).toLowerCase();
  if (!normalized) return true;

  const genericPhrases = [
    'good effort',
    'keep practicing',
    'review this',
    'study more',
    'great job',
    'try again',
    'be careful',
    'remember this',
    'look again',
    'focus more',
  ];

  return genericPhrases.some((phrase) => normalized.includes(phrase));
}

function parseOutput(raw: string): QuizReviewAIOutput | null {
  const jsonChunk = extractJsonObject(raw);
  if (!jsonChunk) return null;

  try {
    const parsed = JSON.parse(jsonChunk) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;

    const candidate = parsed as { summary?: unknown; items?: unknown };
    if (typeof candidate.summary !== 'string' || !Array.isArray(candidate.items)) {
      return null;
    }

    const items = candidate.items
      .filter((item): item is { reviewKey?: unknown; differenceNote?: unknown; memoryHook?: unknown } => {
        return !!item && typeof item === 'object';
      })
      .map((item) => ({
        reviewKey: typeof item.reviewKey === 'string' ? cleanText(item.reviewKey) : '',
        differenceNote: typeof item.differenceNote === 'string' ? cleanText(item.differenceNote) : '',
        memoryHook: typeof item.memoryHook === 'string' ? cleanText(item.memoryHook) : '',
      }));

    return {
      summary: cleanText(candidate.summary),
      items,
    };
  } catch {
    return null;
  }
}

export function validateQuizReviewOutput(raw: string, expected: QuizReviewWrongAnswerInput[]): QuizReviewValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let qualityScore = 100;

  const parsed = parseOutput(raw);
  if (!parsed) {
    return {
      isValid: false,
      qualityScore: 0,
      errors: ['Output is not valid JSON in the expected shape.'],
      warnings: [],
    };
  }

  if (!parsed.summary) {
    errors.push('Summary is empty.');
    qualityScore -= 35;
  }

  const sentenceCount = parsed.summary.split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
  if (sentenceCount < 1 || sentenceCount > 4) {
    warnings.push('Summary sentence count is out of expected range.');
    qualityScore -= 10;
  }

  if (parsed.summary.length > 520) {
    warnings.push('Summary is too long for UI rendering.');
    qualityScore -= 12;
  }

  if (hasReasoningLeakage(parsed.summary)) {
    warnings.push('Summary contains reasoning or planning leakage.');
    qualityScore -= 20;
  }

  if (isGenericText(parsed.summary)) {
    warnings.push('Summary is too generic.');
    qualityScore -= 14;
  }

  const expectedKeys = new Set(expected.map((item) => item.reviewKey));
  const parsedKeys = new Set(parsed.items.map((item) => item.reviewKey));

  if (parsed.items.length !== expected.length) {
    errors.push('Items count does not match wrong answers count.');
    qualityScore -= 25;
  }

  if (parsed.items.length === 0) {
    errors.push('Items array is empty.');
    qualityScore -= 30;
  }

  for (const item of parsed.items) {
    if (!item.reviewKey) {
      errors.push('Item is missing reviewKey.');
      qualityScore -= 20;
      continue;
    }

    if (!expectedKeys.has(item.reviewKey)) {
      errors.push(`Item reviewKey '${item.reviewKey}' does not match expected keys.`);
      qualityScore -= 25;
    }

    if (!item.differenceNote) {
      errors.push(`differenceNote is empty for reviewKey '${item.reviewKey}'.`);
      qualityScore -= 18;
    } else if (item.differenceNote.length > 240) {
      warnings.push(`differenceNote is too long for reviewKey '${item.reviewKey}'.`);
      qualityScore -= 8;
    } else if (isGenericText(item.differenceNote)) {
      warnings.push(`differenceNote may be too generic for reviewKey '${item.reviewKey}'.`);
      qualityScore -= 10;
    }

    if (!item.memoryHook) {
      errors.push(`memoryHook is empty for reviewKey '${item.reviewKey}'.`);
      qualityScore -= 18;
    } else if (item.memoryHook.length > 240) {
      warnings.push(`memoryHook is too long for reviewKey '${item.reviewKey}'.`);
      qualityScore -= 8;
    } else if (isGenericText(item.memoryHook)) {
      warnings.push(`memoryHook may be too generic for reviewKey '${item.reviewKey}'.`);
      qualityScore -= 10;
    }

    if (hasReasoningLeakage(item.differenceNote) || hasReasoningLeakage(item.memoryHook)) {
      warnings.push(`Item text contains reasoning leakage for reviewKey '${item.reviewKey}'.`);
      qualityScore -= 18;
    }
  }

  for (const expectedItem of expected) {
    if (!parsedKeys.has(expectedItem.reviewKey)) {
      errors.push(`Missing item for expected reviewKey '${expectedItem.reviewKey}'.`);
      qualityScore -= 20;
    }
  }

  if (/```|^\s*[-*#]/m.test(raw)) {
    warnings.push('Output includes markdown or bullet formatting.');
    qualityScore -= 8;
  }

  const boundedScore = Math.max(0, Math.min(100, qualityScore));
  const isValid = errors.length === 0;

  return {
    isValid,
    qualityScore: boundedScore,
    errors,
    warnings,
    output: parsed,
  };
}
