import type { QuizSession } from './session-types';

const STORAGE_CURRENT_KEY = 'quiz_session_current';
const STORAGE_SESSION_PREFIX = 'quiz_session_';

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

function parseSession(value: string): QuizSession | null {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    const candidate = parsed as Partial<QuizSession>;
    if (
      typeof candidate.id !== 'string' ||
      !Array.isArray(candidate.questions) ||
      !Array.isArray(candidate.answers)
    ) {
      return null;
    }

    return candidate as QuizSession;
  } catch {
    return null;
  }
}

function getSessionKey(sessionId: string): string {
  return `${STORAGE_SESSION_PREFIX}${sessionId}`;
}

export function saveQuizSession(session: QuizSession): void {
  if (!canUseStorage()) {
    return;
  }

  const serialized = JSON.stringify(session);
  localStorage.setItem(getSessionKey(session.id), serialized);
  localStorage.setItem(STORAGE_CURRENT_KEY, session.id);
}

export function loadQuizSession(sessionId?: string): QuizSession | null {
  if (!canUseStorage()) {
    return null;
  }

  const currentId = sessionId || localStorage.getItem(STORAGE_CURRENT_KEY);
  if (!currentId) {
    return null;
  }

  const raw = localStorage.getItem(getSessionKey(currentId));
  if (!raw) {
    return null;
  }

  const session = parseSession(raw);
  if (!session) {
    localStorage.removeItem(getSessionKey(currentId));
    if (!sessionId) {
      localStorage.removeItem(STORAGE_CURRENT_KEY);
    }
  }

  return session;
}

export function updateQuizSession(session: QuizSession): void {
  saveQuizSession(session);
}

export function clearQuizSession(sessionId?: string): void {
  if (!canUseStorage()) {
    return;
  }

  const targetId = sessionId || localStorage.getItem(STORAGE_CURRENT_KEY);
  if (!targetId) {
    return;
  }

  localStorage.removeItem(getSessionKey(targetId));

  const current = localStorage.getItem(STORAGE_CURRENT_KEY);
  if (current === targetId) {
    localStorage.removeItem(STORAGE_CURRENT_KEY);
  }
}

export function listQuizSessions(): QuizSession[] {
  if (!canUseStorage()) {
    return [];
  }

  const sessions: QuizSession[] = [];

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key || !key.startsWith(STORAGE_SESSION_PREFIX)) {
      continue;
    }

    const value = localStorage.getItem(key);
    if (!value) {
      continue;
    }

    const session = parseSession(value);
    if (session) {
      sessions.push(session);
    }
  }

  return sessions.sort((left, right) => {
    return right.createdAt.localeCompare(left.createdAt);
  });
}
