'use client';

import { useCallback, useState } from 'react';
import type { AIExplanation, ExplanationRequest } from '@/lib/ai/types';

const AI_REQUEST_TIMEOUT_MS = 9000;

export function useAIExplanation() {
  const [explanation, setExplanation] = useState<AIExplanation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getExplanation = useCallback(async (params: ExplanationRequest) => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS);

    setIsLoading(true);
    setError(null);

    console.info('[AI][Explanation] Request started', {
      country: params.country.code,
      questionType: params.questionType,
    });

    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      if (!res.ok) {
        const message = `Failed to fetch explanation (status ${res.status})`;
        throw new Error(message);
      }

      const data: AIExplanation = await res.json();
      console.log('[AI][hook] explanation response:', data);
      if (data.diagnostics?.source === 'local-fallback') {
        console.warn('[AI][Explanation] Local fallback used', {
          country: params.country.code,
          diagnostics: data.diagnostics,
        });
      }
      setExplanation(data);
      console.info('[AI][Explanation] Request completed', {
        country: params.country.code,
      });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      const message =
        isTimeout
          ? `Explanation request timed out after ${AI_REQUEST_TIMEOUT_MS / 1000}s`
          : err instanceof Error
            ? err.message
            : 'Failed to generate explanation';

      setError(message);
      if (isTimeout) {
        console.warn('[AI][Explanation] Request timed out', {
          country: params.country.code,
          error: message,
        });
      } else {
        console.error('[AI][Explanation] Request failed', {
          country: params.country.code,
          error: message,
        });
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setExplanation(null);
    setError(null);
  }, []);

  return {
    explanation,
    isLoading,
    error,
    getExplanation,
    clear,
  };
}