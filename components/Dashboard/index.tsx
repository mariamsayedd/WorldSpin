'use client';

import { EmptyState } from './EmptyState';
import { JourneyAnalytics } from './JourneyAnalytics';
import { OverviewCards } from './OverviewCards';
import { QuizPerformance } from './QuizPerformance';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { JourneyEntry } from '@/app/types/JourneyNode';
import type { CountryData } from '@/lib/data';
import type { VisitedCountry } from '@/hooks/useVisitedCountries';

type StatsDashboardProps = {
  visitedCount: number;
  continentCount: number;
  visitedCountries: VisitedCountry[];
  allCountries: CountryData[];
  journeyEntries: JourneyEntry[];
  onStartExploring?: () => void;
};

export function StatsDashboard({
  visitedCount,
  continentCount,
  visitedCountries,
  allCountries,
  journeyEntries,
  onStartExploring,
}: StatsDashboardProps) {
  const dashboardData = useDashboardData({
    visitedCountries,
    allCountries,
    journeyEntries,
  });

  if (visitedCount === 0) {
    return <EmptyState onStartExploring={onStartExploring} />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8">
      <OverviewCards
        visitedCount={visitedCount}
        totalCountries={195}
        recentCount={dashboardData.overview.recentVisits}
        continentsCount={continentCount}
        visitedContinents={dashboardData.overview.visitedContinents}
        currentStreak={dashboardData.overview.currentStreak}
        longestStreak={dashboardData.overview.longestStreak}
        lastActivity={dashboardData.overview.lastActivity}
        overallAccuracy={dashboardData.quiz.overallAccuracy}
        lastQuizScore={dashboardData.quiz.lastQuizScore}
        quizStreak={dashboardData.quiz.currentStreak}
      />

      {dashboardData.quiz.hasQuizData ? (
        <QuizPerformance
          overallAccuracy={dashboardData.quiz.overallAccuracy}
          totalQuestions={dashboardData.quiz.totalQuestions}
          correctAnswers={dashboardData.quiz.correctAnswers}
          masteredCount={dashboardData.quiz.masteredCount}
          learningCount={dashboardData.quiz.learningCount}
          newCount={dashboardData.quiz.newCount}
          typePerformance={dashboardData.quiz.typePerformance}
          recentQuizzes={dashboardData.quiz.recentQuizzes}
        />
      ) : null}

      <JourneyAnalytics entries={journeyEntries} allCountries={allCountries} />
    </div>
  );
}
