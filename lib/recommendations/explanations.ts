import type { RankedRecommendation } from './types';

export function buildModeAwareReasons(recommendation: RankedRecommendation): string[] {
  const { mode, country, factors } = recommendation;
  const reasons: string[] = [];

  switch (mode) {
    case 'continue_journey':
      if ((factors.continuity ?? 0) > 0.65) {
        reasons.push(`Continue your ${country.subregion} journey`);
      }
      if ((factors.proximity ?? 0) > 0.65) {
        reasons.push('Close to countries in your recent path');
      }
      break;

    case 'strengthen_weakness':
      reasons.push(`Strengthen your ${country.subregion} geography`);
      if ((factors.weaknessGap ?? 0) > 0.6) {
        reasons.push(`Your quiz accuracy is lower in ${country.region}`);
      }
      break;

    case 'expand_horizons':
      reasons.push(`Discover a new subregion: ${country.subregion}`);
      if ((factors.novelty ?? 0) > 0.7) {
        reasons.push('This broadens your map coverage');
      }
      break;

    case 'easy_win':
      reasons.push('Build confidence with a familiar learning pattern');
      if ((factors.lowDifficulty ?? 0) > 0.65) {
        reasons.push('Likely to be a quick success');
      }
      break;

    case 'challenge':
      reasons.push(`Test yourself with a harder ${country.subregion} pick`);
      if ((factors.stretchDifficulty ?? 0) > 0.55) {
        reasons.push('Difficulty is slightly above your current level');
      }
      break;

    default:
      break;
  }

  if (reasons.length === 0) {
    reasons.push(`Explore ${country.name} next`);
  }

  return reasons;
}
