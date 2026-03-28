'use client';

import { useMemo } from 'react';
import type { CountryData } from '@/lib/data';
import type { JourneyEntry } from '@/app/types/JourneyNode';
import type { VisitedCountry } from '@/hooks/useVisitedCountries';
import { useQuizResults } from '@/hooks/useQuizResults';
import {
  calculateAnswerStreak,
  calculateLastActivity,
  calculateLastQuizScore,
  calculateMasteryCounts,
  calculateQuizAccuracy,
  calculateRecentVisits,
  calculateTypePerformance,
  calculateVisitedContinents,
} from '@/lib/dashboard/dashboard-calculator';
import { calculateLongestStreak, calculateStreak } from '@/lib/dashboard/streak-calculator';

type UseDashboardDataParams = {
  visitedCountries: VisitedCountry[];
  allCountries: CountryData[];
  journeyEntries: JourneyEntry[];
};

export function useDashboardData({
  visitedCountries,
  allCountries,
  journeyEntries,
}: UseDashboardDataParams) {
  const { results: quizResults, getAccuracy, getAllQuizSessions } = useQuizResults();

  const countryLookup = useMemo(
    () => new Map(allCountries.map((country) => [country.code, country])),
    [allCountries]
  );

  const overview = useMemo(() => {
    const recentVisits = calculateRecentVisits(visitedCountries);
    const visitedContinents = calculateVisitedContinents(visitedCountries, countryLookup);

    const visitActivity = journeyEntries.map((entry) => entry.visitedAt);
    const quizActivity = quizResults.map((entry) => entry.timestamp);
    const activities = [...visitActivity, ...quizActivity];

    return {
      recentVisits,
      visitedContinents,
      currentStreak: calculateStreak(activities),
      longestStreak: calculateLongestStreak(activities),
      lastActivity: calculateLastActivity(visitedCountries, quizResults),
    };
  }, [countryLookup, journeyEntries, quizResults, visitedCountries]);

  const quiz = useMemo(() => {
    const hasQuizData = quizResults.length > 0;
    const sessions = getAllQuizSessions();
    const { overallAccuracy, totalQuestions, correctAnswers } = calculateQuizAccuracy(quizResults);
    const mastery = calculateMasteryCounts(visitedCountries, getAccuracy);

    return {
      results: quizResults,
      hasQuizData,
      overallAccuracy,
      totalQuestions,
      correctAnswers,
      masteredCount: mastery.masteredCount,
      learningCount: mastery.learningCount,
      newCount: mastery.newCount,
      typePerformance: calculateTypePerformance(quizResults),
      recentQuizzes: sessions.slice(0, 10),
      currentStreak: calculateAnswerStreak(quizResults),
      lastQuizScore: calculateLastQuizScore(sessions),
    };
  }, [getAccuracy, getAllQuizSessions, quizResults, visitedCountries]);

  return {
    overview,
    quiz,
  };
}
