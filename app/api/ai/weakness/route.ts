import { NextResponse } from 'next/server';
import { analyzeWeaknesses } from '@/lib/ai/weakness-detector';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await analyzeWeaknesses(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to analyze weaknesses',
      },
      { status: 500 }
    );
  }
}