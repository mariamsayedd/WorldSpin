'use client';

import { useCallback, useState } from 'react';
import type { AIMnemonic, MnemonicRequest } from '@/lib/ai/types';

const AI_REQUEST_TIMEOUT_MS = 9000;

export function useAIMnemonic() {
  const [mnemonic, setMnemonic] = useState<AIMnemonic | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getMnemonic = useCallback(async (params: MnemonicRequest) => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS);

    setIsLoading(true);
    setError(null);

    console.info('[AI][Mnemonic] Request started', {
      country: params.country.code,
      questionType: params.questionType,
    });

    try {
      const res = await fetch('/api/ai/mnemonic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      if (!res.ok) {
        const message = `Failed to fetch mnemonic (status ${res.status})`;
        throw new Error(message);
      }

      const data: AIMnemonic = await res.json();
      if (data.diagnostics?.source === 'local-fallback') {
        console.warn('[AI][Mnemonic] Local fallback used', {
          country: params.country.code,
          diagnostics: data.diagnostics,
        });
      }
      setMnemonic(data);
      console.info('[AI][Mnemonic] Request completed', {
        country: params.country.code,
      });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      const message =
        isTimeout
          ? `Mnemonic request timed out after ${AI_REQUEST_TIMEOUT_MS / 1000}s`
          : err instanceof Error
            ? err.message
            : 'Failed to generate mnemonic';

      setError(message);
      if (isTimeout) {
        console.warn('[AI][Mnemonic] Request timed out', {
          country: params.country.code,
          error: message,
        });
      } else {
        console.error('[AI][Mnemonic] Request failed', {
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
    setMnemonic(null);
    setError(null);
  }, []);

  return {
    mnemonic,
    isLoading,
    error,
    getMnemonic,
    clear,
  };
}