import { NextResponse } from 'next/server';
import { generateQuizReview } from '@/lib/ai/review-generator';
import type { QuizReviewInput } from '@/lib/ai/review-generator';

function isValidInput(input: unknown): input is QuizReviewInput {
  if (!input || typeof input !== 'object') {
    return false;
  }

  const candidate = input as Partial<QuizReviewInput>;
  return (
    typeof candidate.sessionId === 'string' &&
    (candidate.mode === 'quick' || candidate.mode === 'challenge' || candidate.mode === 'review') &&
    typeof candidate.correctCount === 'number' &&
    typeof candidate.totalCount === 'number' &&
    typeof candidate.accuracy === 'number' &&
    Array.isArray(candidate.wrongAnswers)
  );
}

export async function POST(req: Request) {
  const startedAt = Date.now();

  try {
    const body = (await req.json()) as unknown;

    if (!isValidInput(body)) {
      return NextResponse.json({ error: 'Invalid review input' }, { status: 400 });
    }

    console.info('[API][QuizReview] Generate review request received', {
      sessionId: body.sessionId,
      wrongCount: body.wrongAnswers.length,
    });

    const review = await generateQuizReview(body);

    console.info('[API][QuizReview] Generate review completed', {
      sessionId: body.sessionId,
      durationMs: Date.now() - startedAt,
    });

    return NextResponse.json({ review });
  } catch (error) {
    console.error('[API][QuizReview] Generate review failed', {
      durationMs: Date.now() - startedAt,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to generate quiz review',
      },
      { status: 500 }
    );
  }
}