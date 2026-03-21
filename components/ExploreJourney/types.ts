export type JourneyEntry = {
  id: string;
  countryCode: string;
  countryName: string;
  flagUrl: string;
  visitedAt: Date;
  visitNumber: number;
  isRecent?: boolean;
};