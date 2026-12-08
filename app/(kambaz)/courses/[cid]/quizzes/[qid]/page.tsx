"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  canEditQuizzes,
  labelFor,
  totalPoints,
  useQuizzesStore,
  type AttemptsResponse,
  type Quiz,
} from "../../../../store/quizzesStore";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../../../client";
import QuizResults from "../QuizResults";
import { FaPencilAlt } from "react-icons/fa";

const yesNo = (value: boolean) => (value ? "Yes" : "No");
const today = () => new Date().toISOString().slice(0, 10);

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const canEdit = canEditQuizzes(currentUser?.role);
  const fromStore = useQuizzesStore((state) => state.findQuiz(qid));
  const addQuiz = useQuizzesStore((state) => state.addQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const [quiz, setQuiz] = useState<Quiz | undefined>(fromStore);
  const [attempt, setAttempt] = useState<AttemptsResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .findQuizById(qid)
      .then((data: Quiz) => {
        setQuiz(data);
        // Keep the store current so the breadcrumb can show the title.
        if (useQuizzesStore.getState().findQuiz(data._id)) updateQuiz(data);
        else addQuiz(data);
      })
      .catch(() => setError("Could not load this quiz from the server."));
    if (currentUser && !canEditQuizzes(currentUser.role)) {
      client
        .findMyQuizAttempts(qid)
        .then((data: AttemptsResponse) => setAttempt(data))
        .catch(() => {});
    }
  }, [qid, currentUser, addQuiz, updateQuiz]);

  if (!quiz) {
    return <p className="text-red-600">{error || "Loading quiz…"}</p>;
  }

  const points = totalPoints(quiz);
  const used = attempt?.attempts.length ?? 0;
  const allowed =
    attempt?.attemptsAllowed ??
    (quiz.multipleAttempts ? quiz.howManyAttempts : 1);
  const lastAttempt = attempt?.attempts.at(-1);
  const now = today();
  const open =
    (!quiz.available || now >= quiz.available) &&
    (!quiz.until || now <= quiz.until);

  const rows: [string, string][] = [
    ["Quiz Type", labelFor(QUIZ_TYPES, quiz.quizType)],
    ["Points", String(points)],
    ["Assignment Group", labelFor(ASSIGNMENT_GROUPS, quiz.assignmentGroup)],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    [
      "How Many Attempts",
      String(quiz.multipleAttempts ? quiz.howManyAttempts : 1),
    ],
    [
      "Show Correct Answers",
      labelFor(SHOW_CORRECT_ANSWERS, quiz.showCorrectAnswers),
    ],
    [
      "Access Code",
      canEdit
        ? quiz.accessCode || ""
        : quiz.requiresAccessCode
          ? "Required"
          : "(none)",
    ],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];

  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {canEdit && (
        <div className="mb-4 flex justify-center gap-2">
          <Link
            id="wd-quiz-preview-btn"
            href={`/courses/${cid}/quizzes/${qid}/preview`}
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-black no-underline"
          >
            Preview
          </Link>
          <Link
            id="wd-quiz-edit-btn"
            href={`/courses/${cid}/quizzes/${qid}/edit`}
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-black no-underline"
          >
            <FaPencilAlt />
            {" "}
            Edit
          </Link>
        </div>
      )}
      <hr className="mb-4" />
      <h2 id="wd-quiz-details-title" className="mb-4 text-2xl font-semibold">
        {quiz.title}
      </h2>
      {quiz.description && (
        <p className="mb-4 whitespace-pre-wrap">{quiz.description}</p>
      )}

      <dl className="mb-6 grid grid-cols-12 gap-x-4 gap-y-1">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="col-span-6 text-right font-semibold md:col-span-5">
              {label}
            </dt>
            <dd className="col-span-6 md:col-span-7">{value}</dd>
          </div>
        ))}
      </dl>

      <table className="mb-6 w-full border-collapse text-left">
        <thead>
          <tr className="border-b">
            <th className="py-1">Due</th>
            <th className="py-1">For</th>
            <th className="py-1">Available from</th>
            <th className="py-1">Until</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="py-1">{quiz.due || "—"}</td>
            <td className="py-1">Everyone</td>
            <td className="py-1">{quiz.available || "—"}</td>
            <td className="py-1">{quiz.until || "—"}</td>
          </tr>
        </tbody>
      </table>

      {!canEdit && (
        <div id="wd-quiz-student-panel">
          {!currentUser ? (
            <p>
              <Link href="/account/signin">Sign in</Link> to take this quiz.
            </p>
          ) : (
            <>
              <p className="mb-2">
                Attempts: <b>{used}</b> of <b>{allowed}</b>
                {lastAttempt && (
                  <>
                    {" "}
                    | Final grade:{" "}
                    <b id="wd-quiz-grade">
                      {lastAttempt.score} / {lastAttempt.total}
                    </b>
                  </>
                )}
              </p>
              {!open ? (
                <p className="text-neutral-600">
                  This quiz is not available right now.
                </p>
              ) : used < allowed ? (
                <Link
                  id="wd-quiz-start-btn"
                  href={`/courses/${cid}/quizzes/${qid}/take`}
                  className="inline-block rounded bg-red-600 px-4 py-2 text-white no-underline"
                >
                  {used === 0 ? "Start Quiz" : "Retake Quiz"}
                </Link>
              ) : (
                <p className="text-neutral-600">
                  All attempts used.
                </p>
              )}
              {lastAttempt && (
                <QuizResults
                  quiz={quiz}
                  attempt={lastAttempt}
                  correctAnswers={attempt?.correctAnswers ?? null}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
