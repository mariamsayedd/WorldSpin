import { NextResponse } from 'next/server';
import { buildQuizSession } from '@/lib/quiz/session-builder';
import type { CreateQuizSessionInput } from '@/lib/quiz/session-types';

function isValidInput(input: unknown): input is CreateQuizSessionInput {
  if (!input || typeof input !== 'object') {
    return false;
  }

  const candidate = input as Partial<CreateQuizSessionInput>;
  return (
    (candidate.mode === 'quick' ||
      candidate.mode === 'challenge' ||
      candidate.mode === 'review') &&
    Array.isArray(candidate.allCountries) &&
    Array.isArray(candidate.visitedCountries)
  );
}

export async function POST(req: Request) {
  const startedAt = Date.now();

  try {
    const body = (await req.json()) as unknown;

    if (!isValidInput(body)) {
      return NextResponse.json({ error: 'Invalid session creation input' }, { status: 400 });
    }

    console.info('[API][QuizSession] Create session request received', {
      mode: body.mode,
      visitedCount: body.visitedCountries.length,
    });

    const session = await buildQuizSession(body);

    console.info('[API][QuizSession] Create session completed', {
      sessionId: session.id,
      questionCount: session.questions.length,
      durationMs: Date.now() - startedAt,
    });

    return NextResponse.json({ session });
  } catch (error) {
    console.error('[API][QuizSession] Create session failed', {
      durationMs: Date.now() - startedAt,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to create quiz session',
      },
      { status: 500 }
    );
  }
}
