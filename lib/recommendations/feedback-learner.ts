import type { RecommendationEvent, RecommendationMode } from './types';

type UserPreferenceState = {
  modeAffinity: Record<RecommendationMode, number>;
  subregionAffinity: Record<string, number>;
  countryCooldown: Record<string, number>;
};

const STORAGE_KEY = 'worldspin-recommendation-preferences';

const DEFAULT_MODE_AFFINITY: Record<RecommendationMode, number> = {
  continue_journey: 1,
  strengthen_weakness: 1,
  expand_horizons: 1,
  easy_win: 1,
  challenge: 1,
};

function clamp(value: number, min = 0.6, max = 1.5): number {
  return Math.min(max, Math.max(min, value));
}

export function loadPreferenceState(): UserPreferenceState {
  if (typeof window === 'undefined') {
    return {
      modeAffinity: { ...DEFAULT_MODE_AFFINITY },
      subregionAffinity: {},
      countryCooldown: {},
    };
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      modeAffinity: { ...DEFAULT_MODE_AFFINITY },
      subregionAffinity: {},
      countryCooldown: {},
    };
  }

  try {
    const parsed = JSON.parse(raw) as Partial<UserPreferenceState>;
    return {
      modeAffinity: {
        ...DEFAULT_MODE_AFFINITY,
        ...(parsed.modeAffinity ?? {}),
      },
      subregionAffinity: parsed.subregionAffinity ?? {},
      countryCooldown: parsed.countryCooldown ?? {},
    };
  } catch {
    return {
      modeAffinity: { ...DEFAULT_MODE_AFFINITY },
      subregionAffinity: {},
      countryCooldown: {},
    };
  }
}

export function savePreferenceState(state: UserPreferenceState): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function applyFeedbackEvent({
  event,
  subregion,
}: {
  event: RecommendationEvent;
  subregion: string;
}): UserPreferenceState {
  const state = loadPreferenceState();

  if (event.eventType === 'click') {
    state.modeAffinity[event.mode] = clamp(state.modeAffinity[event.mode] + 0.03);
    state.subregionAffinity[subregion] = clamp((state.subregionAffinity[subregion] ?? 1) + 0.03);
  }

  if (event.eventType === 'visit') {
    state.modeAffinity[event.mode] = clamp(state.modeAffinity[event.mode] + 0.08);
    state.subregionAffinity[subregion] = clamp((state.subregionAffinity[subregion] ?? 1) + 0.05);
    delete state.countryCooldown[event.countryCode];
  }

  if (event.eventType === 'dismiss') {
    state.modeAffinity[event.mode] = clamp(state.modeAffinity[event.mode] - 0.04);
    state.countryCooldown[event.countryCode] = Date.now();
  }

  if (event.eventType === 'quiz_after') {
    state.modeAffinity[event.mode] = clamp(state.modeAffinity[event.mode] + 0.04);
  }

  savePreferenceState(state);
  return state;
}

export function applyPreferenceAdjustments({
  score,
  mode,
  countryCode,
  subregion,
}: {
  score: number;
  mode: RecommendationMode;
  countryCode: string;
  subregion: string;
}): number {
  const state = loadPreferenceState();
  const modeBoost = state.modeAffinity[mode] ?? 1;
  const subregionBoost = state.subregionAffinity[subregion] ?? 1;

  let adjusted = score * modeBoost * subregionBoost;

  const cooldownTs = state.countryCooldown[countryCode];
  if (cooldownTs) {
    const hoursSinceDismiss = (Date.now() - cooldownTs) / (1000 * 60 * 60);
    const penalty = hoursSinceDismiss < 72 ? 0.7 : 1;
    adjusted *= penalty;
  }

  return Math.max(0, Math.min(100, adjusted));
}
