'use client';

import { useEffect } from 'react';
import type { CountryData } from '@/lib/data';
import { MasteryCalculator } from '@/lib/quiz/mastery-calculator';
import type { MasteryLevel } from '@/app/types/quiz';
import type { QuizSessionQuestionType } from '@/lib/quiz/session-types';

type QuizFeedbackProps = {
  questionType: QuizSessionQuestionType;
  correctAnswer: string;
  userAnswer: string;
  isCorrect: boolean;
  country: CountryData;
  newMasteryLevel: MasteryLevel;
  onNext: () => void;
};

function renderStars(level: MasteryLevel) {
  const calculator = new MasteryCalculator();
  const count = calculator.getStarCount(level);
  return Array.from({ length: 5 }, (_, index) => (index < count ? '★' : '☆')).join('');
}

export default function QuizFeedback({
  questionType,
  correctAnswer,
  userAnswer,
  isCorrect,
  country,
  newMasteryLevel,
  onNext,
}: QuizFeedbackProps) {
  useEffect(() => {
    if (!isCorrect) {
      return;
    }

    const timeout = window.setTimeout(onNext, 5000);
    return () => window.clearTimeout(timeout);
  }, [isCorrect, onNext]);

  return (
    <section className="mx-auto w-full max-w-3xl animate-in fade-in duration-200 rounded-2xl border border-white/20 bg-white/10 p-6 text-white backdrop-blur-md sm:p-8">
      <h2
        className={`mb-5 text-center text-2xl font-bold ${
          isCorrect ? 'text-green-400' : 'text-red-400'
        }`}
      >
        {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
      </h2>

      {questionType === 'flag' && country.flag ? (
        <div className="mb-5 flex justify-center">
          <img
            src={country.flag}
            alt={`${country.name} flag`}
            className="h-[133px] w-[200px] rounded-lg object-cover shadow-lg"
          />
        </div>
      ) : null}

      <div className="mb-6 text-center text-white/80">
        <p className="text-2xl font-semibold text-white">{country.name}</p>
        <p>Capital: {country.capital}</p>
        <p>
          Region: {country.subregion !== 'N/A' ? country.subregion : country.region}
        </p>
      </div>

      {!isCorrect ? (
        <p className="mb-5 text-center text-white/70">You selected: {userAnswer}</p>
      ) : null}

      {!isCorrect ? (
        <p className="mb-5 text-center text-white/70">The correct answer is: {correctAnswer}</p>
      ) : null}

      <div className="mb-6 border-t border-white/10 pt-5 text-center">
        <p className="mb-1 text-sm text-white/60">Mastery Level</p>
        <p className="text-lg text-yellow-300">{renderStars(newMasteryLevel)}</p>
      </div>

      <div className="text-center">
        <button
          onClick={onNext}
          className="rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 font-semibold transition-colors hover:bg-white/20"
        >
          Next Question →
        </button>
        {isCorrect ? (
          <p className="mt-2 text-xs text-white/50">Auto-advance in 5s</p>
        ) : (
          <p className="mt-2 text-xs text-white/50">Manual advance for wrong answers</p>
        )}
      </div>
    </section>
  );
}
