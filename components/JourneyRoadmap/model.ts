import type { JourneyEntry, JourneyRoadmapNode } from '@/app/types/JourneyNode';

export const ROADMAP_POSITIONS = [
  { x: 100, y: 225 },
  { x: 280, y: 205 },
  { x: 460, y: 235 },
  { x: 640, y: 215 },
  { x: 820, y: 230 },
  { x: 1000, y: 210 },
  { x: 1180, y: 225 },
] as const;

export const DEFAULT_ROADMAP_VISIBLE_COUNT = ROADMAP_POSITIONS.length;

export function getRoadmapNodes(
  entries: JourneyEntry[],
  visibleCount: number = DEFAULT_ROADMAP_VISIBLE_COUNT
): JourneyRoadmapNode[] {
  const recentEntries = entries.slice(-visibleCount);

  return recentEntries.map((entry, index) => ({
    ...entry,
    position: ROADMAP_POSITIONS[index],
  }));
}

export function getHiddenJourneyCount(
  totalCount: number,
  visibleCount: number = DEFAULT_ROADMAP_VISIBLE_COUNT
): number {
  return Math.max(0, totalCount - visibleCount);
}
