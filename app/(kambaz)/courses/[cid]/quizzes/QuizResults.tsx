import { FaCheck, FaTimes } from "react-icons/fa";
import type { Quiz, QuizAttempt } from "../../../store/quizzesStore";

const show = (value: unknown) => {
  if (value === undefined || value === null || value === "") return "(no answer)";
  if (Array.isArray(value)) return value.join(" / ");
  if (typeof value === "boolean") return value ? "True" : "False";
  return String(value);
};

export default function QuizResults({
  quiz,
  attempt,
  correctAnswers,
}: {
  quiz: Quiz;
  attempt: QuizAttempt;
  correctAnswers: Record<string, string | boolean | string[]> | null;
}) {
  const survey = quiz.quizType.includes("SURVEY");
  return (
    <div id="wd-quiz-results" className="mt-4">
      <h4 className="mb-2 text-lg font-semibold">
        {attempt.preview ? "Preview score" : `Attempt ${attempt.attempt} score`}:{" "}
        <span id="wd-quiz-final-score">
          {attempt.score} / {attempt.total}
        </span>
      </h4>
      {attempt.submittedAt && (
        <p id="wd-quiz-submitted-at" className="mb-2 text-sm text-neutral-600">
          Submitted {new Date(attempt.submittedAt).toLocaleString()}
        </p>
      )}
      {!correctAnswers && !survey && (
        <p className="mb-2 text-sm text-neutral-600">
          The correct answers are not shown yet for this quiz.
        </p>
      )}
      <ol className="list-decimal ps-6">
        {quiz.questions.map((question) => {
          const result = attempt.results.find((r) => r.questionId === question._id);
          // Right/wrong is always shown; the correct answer only when the quiz allows it.
          const marked = !survey && result;
          const tone = !marked
            ? "border-neutral-300"
            : result.correct
              ? "border-green-600 bg-green-50"
              : "border-red-600 bg-red-50";
          return (
            <li key={question._id} className={`wd-quiz-result mb-3 rounded border-l-4 p-2 ${tone}`}>
              <div className="flex items-center gap-2 font-semibold">
                {question.title}
                <span className="text-sm font-normal text-neutral-600">
                  ({result?.earned ?? 0}/{question.points} pts)
                </span>
                {marked &&
                  (result.correct ? (
                    <FaCheck className="text-green-600" title="Correct" />
                  ) : (
                    <FaTimes className="text-red-600" title="Incorrect" />
                  ))}
              </div>
              <div className="whitespace-pre-wrap">{question.question}</div>
              <div className="text-sm">
                Your answer: <b>{show(result?.answer)}</b>
              </div>
              {!survey && correctAnswers && (
                <div className="text-sm text-green-700">
                  Correct answer: {show(correctAnswers[question._id])}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
