import { ContinentsCard } from './ContinentsCard';
import { CountriesCard } from './CountriesCard';
import { QuizAccuracyCard } from './QuizAccuracyCard';
import { StreakCard } from './StreakCard';

type OverviewCardsProps = {
  visitedCount: number;
  totalCountries: number;
  recentCount: number;
  continentsCount: number;
  visitedContinents: string[];
  currentStreak: number;
  longestStreak: number;
  lastActivity: Date | null;
  overallAccuracy: number;
  lastQuizScore: { correct: number; total: number } | null;
  quizStreak: number;
};

export function OverviewCards({
  visitedCount,
  totalCountries,
  recentCount,
  continentsCount,
  visitedContinents,
  currentStreak,
  longestStreak,
  lastActivity,
  overallAccuracy,
  lastQuizScore,
  quizStreak,
}: OverviewCardsProps) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <CountriesCard visited={visitedCount} total={totalCountries} recentCount={recentCount} />
      <QuizAccuracyCard accuracy={overallAccuracy} streak={quizStreak} lastQuizScore={lastQuizScore} />
      <ContinentsCard visitedCount={continentsCount} visitedContinents={visitedContinents} />
      <StreakCard currentStreak={currentStreak} longestStreak={longestStreak} lastActivity={lastActivity} />
    </section>
  );
}
