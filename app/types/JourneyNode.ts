export interface JourneyEntry {
  id: string;
  countryCode: string;
  countryName: string;
  flagUrl: string;
  visitedAt: Date;
  visitNumber: number;
  isRecent?: boolean;
}

export interface JourneyRoadmapNode extends JourneyEntry {
  position: { x: number; y: number };
}