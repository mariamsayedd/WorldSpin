import { pairwiseCountrySimilarity } from './similarity';
import type { Candidate, RankedRecommendation } from './types';

export function rerankWithDiversity({
  ranked,
  candidates,
  topK,
  lambda,
}: {
  ranked: RankedRecommendation[];
  candidates: Candidate[];
  topK: number;
  lambda: number;
}): RankedRecommendation[] {
  if (ranked.length <= 1) {
    return ranked.slice(0, topK);
  }

  const selected: RankedRecommendation[] = [];
  const pool = [...ranked];
  const byCode = new Map(candidates.map((candidate) => [candidate.country.code, candidate]));

  while (selected.length < topK && pool.length > 0) {
    let bestIndex = 0;
    let bestValue = -Infinity;

    for (let index = 0; index < pool.length; index += 1) {
      const candidate = pool[index];
      const relevance = candidate.score / 100;

      let redundancy = 0;
      if (selected.length > 0) {
        redundancy = Math.max(
          ...selected.map((picked) => {
            const candidateFeatures = byCode.get(candidate.country.code)?.features;
            const pickedFeatures = byCode.get(picked.country.code)?.features;

            if (!candidateFeatures || !pickedFeatures) {
              return 0;
            }

            return pairwiseCountrySimilarity(candidateFeatures, pickedFeatures);
          })
        );
      }

      const mmr = lambda * relevance - (1 - lambda) * redundancy;
      if (mmr > bestValue) {
        bestValue = mmr;
        bestIndex = index;
      }
    }

    selected.push(pool.splice(bestIndex, 1)[0]);
  }

  return selected.map((item, index) => ({ ...item, rank: index + 1 }));
}
