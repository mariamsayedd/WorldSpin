import { NextResponse } from 'next/server';
import { generateExplanation } from '@/lib/ai/explanation-generator';

export async function POST(req: Request) {
  const startedAt = Date.now();

  try {
    const body = await req.json();
    console.info('[API][Explain] Request received', {
      country: body?.country?.code,
      questionType: body?.questionType,
    });

    const result = await generateExplanation(body);

    console.info('[API][Explain] Request completed', {
      country: body?.country?.code,
      durationMs: Date.now() - startedAt,
    });
    console.log('[AI][route] explanation result:', result);

    return NextResponse.json(result);
  } catch (error) {
    console.error('[API][Explain] Request failed', {
      durationMs: Date.now() - startedAt,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to generate explanation',
      },
      { status: 500 }
    );
  }
}