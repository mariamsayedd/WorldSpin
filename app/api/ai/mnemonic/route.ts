import { NextResponse } from 'next/server';
import { generateMnemonic } from '@/lib/ai/mnemonic-creator';

export async function POST(req: Request) {
  const startedAt = Date.now();

  try {
    const body = await req.json();
    console.info('[API][Mnemonic] Request received', {
      country: body?.country?.code,
      questionType: body?.questionType,
    });

    const result = await generateMnemonic(body);

    console.info('[API][Mnemonic] Request completed', {
      country: body?.country?.code,
      durationMs: Date.now() - startedAt,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('[API][Mnemonic] Request failed', {
      durationMs: Date.now() - startedAt,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to generate mnemonic',
      },
      { status: 500 }
    );
  }
}