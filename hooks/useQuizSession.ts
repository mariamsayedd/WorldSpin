'use client';

import { useCallback, useState } from 'react';
import {
  clearQuizSession,
  listQuizSessions,
  loadQuizSession,
  saveQuizSession,
  updateQuizSession,
} from '@/lib/quiz/session-storage';
import type { QuizSession } from '@/lib/quiz/session-types';

export function useQuizSession() {
  const [session, setSessionState] = useState<QuizSession | null>(() => loadQuizSession());
  const [isLoaded] = useState(true);

  const setSession = useCallback((nextSession: QuizSession) => {
    saveQuizSession(nextSession);
    setSessionState(nextSession);
  }, []);

  const patchSession = useCallback((nextSession: QuizSession) => {
    updateQuizSession(nextSession);
    setSessionState(nextSession);
  }, []);

  const refreshSession = useCallback((sessionId?: string) => {
    const stored = loadQuizSession(sessionId);
    setSessionState(stored);
  }, []);

  const clearSession = useCallback((sessionId?: string) => {
    clearQuizSession(sessionId);
    setSessionState(null);
  }, []);

  return {
    session,
    isLoaded,
    setSession,
    patchSession,
    refreshSession,
    clearSession,
    listSessions: listQuizSessions,
  };
}
