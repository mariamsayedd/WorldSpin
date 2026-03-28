import type { RecommendationEvent } from './types';

const STORAGE_KEY = 'worldspin-recommendation-events';

type SerializableRecommendationEvent = Omit<RecommendationEvent, 'timestamp'> & {
  timestamp: string;
};

function deserializeEvents(payload: unknown): RecommendationEvent[] {
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload
    .filter((item): item is SerializableRecommendationEvent => {
      return (
        typeof item === 'object' &&
        item !== null &&
        'eventType' in item &&
        'recommendationId' in item &&
        'countryCode' in item &&
        'mode' in item &&
        'timestamp' in item &&
        'position' in item &&
        'score' in item
      );
    })
    .map((item) => ({
      ...item,
      timestamp: new Date(item.timestamp),
    }))
    .filter((item) => !Number.isNaN(item.timestamp.getTime()));
}

export function getRecommendationEvents(): RecommendationEvent[] {
  if (typeof window === 'undefined') {
    return [];
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return deserializeEvents(JSON.parse(raw) as unknown);
  } catch {
    return [];
  }
}

export function logRecommendationEvent(event: RecommendationEvent): void {
  if (typeof window === 'undefined') {
    return;
  }

  const events = getRecommendationEvents();
  events.push(event);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(
      events.slice(-4000).map((entry) => ({
        ...entry,
        timestamp: entry.timestamp.toISOString(),
      }))
    )
  );
}
