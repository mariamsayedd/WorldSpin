import QuizOptionButton from './QuizOptionButton';
import QuizProgress from './QuizProgress';
import type { QuizQuestion as QuizQuestionType } from '@/app/types/quiz';

type QuizQuestionProps = {
  question: QuizQuestionType;
  currentIndex: number;
  totalQuestions: number;
  onSelectAnswer: (answer: string) => void;
  selectedAnswer: string | null;
  isAnswered: boolean;
};

const optionLabels = ['A', 'B', 'C', 'D'];

export default function QuizQuestion({
  question,
  currentIndex,
  totalQuestions,
  onSelectAnswer,
  selectedAnswer,
  isAnswered,
}: QuizQuestionProps) {
  return (
    <section className="mx-auto w-full max-w-3xl rounded-2xl border border-white/20 bg-white/10 p-6 text-white backdrop-blur-md sm:p-8">
      <QuizProgress current={currentIndex + 1} total={totalQuestions} />

      {question.type === 'flag' && question.flagUrl ? (
        <div className="mb-6 flex justify-center">
          <img
            src={question.flagUrl}
            alt="Country flag"
            className="h-[133px] w-[200px] rounded-lg object-cover shadow-lg"
          />
        </div>
      ) : null}

      <p className="mb-6 text-center text-xl font-semibold">{question.question}</p>

      <div className="space-y-3">
        {question.options.map((option, index) => (
          <QuizOptionButton
            key={`${question.id}-${option}`}
            label={optionLabels[index] ?? `${index + 1}`}
            text={option}
            selected={selectedAnswer === option}
            disabled={isAnswered}
            onClick={() => onSelectAnswer(option)}
          />
        ))}
      </div>
    </section>
  );
}
