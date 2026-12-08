"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { FaPencilAlt } from "react-icons/fa";
import {
  canEditQuizzes,
  totalPoints,
  type Question,
  type Quiz,
  type SubmitResponse,
} from "../../../store/quizzesStore";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "../../client";
import QuizResults from "./QuizResults";

type Answers = Record<string, string | boolean>;

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

function QuestionInput({
  question,
  value,
  onChange,
}: {
  question: Question;
  value: string | boolean | undefined;
  onChange: (value: string | boolean) => void;
}) {
  const name = `wd-question-${question._id}`;
  if (question.type === "TRUE_FALSE") {
    return (
      <div className="flex flex-col gap-1">
        {[true, false].map((option) => (
          <label key={String(option)} className="flex items-center gap-2">
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            {option ? "True" : "False"}
          </label>
        ))}
      </div>
    );
  }
  if (question.type === "FILL_IN_BLANK") {
    return (
      <input
        id={name}
        className="w-full rounded border border-neutral-300 px-3 py-2"
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return (
    <div className="flex flex-col gap-1">
      {(question.choices ?? []).map((choice) => (
        <label key={choice} className="flex items-center gap-2">
          <input type="radio" name={name} checked={value === choice} onChange={() => onChange(choice)} />
          {choice}
        </label>
      ))}
    </div>
  );
}

export default function QuizTaker({ preview }: { preview: boolean }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const canEdit = canEditQuizzes(currentUser?.role);
  const editHref = `/courses/${cid}/quizzes/${qid}/edit?tab=questions`;
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const answersRef = useRef<Answers>({});
  const [index, setIndex] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [accessCode, setAccessCode] = useState("");
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);

  useEffect(() => {
    client
      .findQuizById(qid)
      .then((data: Quiz) => {
        const questions = data.shuffleAnswers
          ? data.questions.map((q) => (q.choices ? { ...q, choices: shuffle(q.choices) } : q))
          : data.questions;
        setQuiz({ ...data, questions });
      })
      .catch(() => setError("Could not load this quiz."));
  }, [qid]);

  const submit = async () => {
    if (!quiz || submittingRef.current) return;
    submittingRef.current = true;
    setError("");
    try {
      const body = { answers: answersRef.current };
      const response: SubmitResponse = preview
        ? await client.previewQuiz(qid, body)
        : await client.submitQuizAttempt(qid, { ...body, accessCode });
      setResult(response);
    } catch (e) {
      submittingRef.current = false;
      setError(
        axios.isAxiosError(e) ? e.response?.data?.message ?? "Could not submit the quiz." : "Could not submit the quiz.",
      );
    }
  };

  const answer = (questionId: string, value: string | boolean) => {
    const next = { ...answers, [questionId]: value };
    answersRef.current = next;
    setAnswers(next);
  };

  if (!preview && canEdit) {
    return (
      <p>
        Faculty preview quizzes instead of taking them.{" "}
        <Link href={`/courses/${cid}/quizzes/${qid}/preview`}>Open the preview</Link>.
      </p>
    );
  }
  if (preview && !canEdit) {
    return <p className="text-red-600">Only faculty can preview quizzes.</p>;
  }
  if (!quiz) return <p className={error ? "text-red-600" : ""}>{error || "Loading quiz…"}</p>;

  if (result) {
    return (
      <div id="wd-quiz-taker" className="max-w-3xl">
        {preview && <PreviewBanner editHref={editHref} />}
        <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-2">Submitted.</p>
        <QuizResults quiz={quiz} attempt={result.attempt} correctAnswers={result.correctAnswers} />
        <div className="mt-4 flex gap-2">
          <Link
            href={`/courses/${cid}/quizzes/${qid}`}
            className="rounded border border-neutral-300 bg-white px-3 py-2 text-black no-underline"
          >
            Back to quiz
          </Link>
          {preview && (
            <Link
              href={editHref}
              className="rounded bg-red-600 px-3 py-2 text-white no-underline"
            >
              Edit Quiz
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div id="wd-quiz-taker" className="max-w-3xl">
        {preview && <PreviewBanner editHref={editHref} />}
        <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
        {quiz.description && <p className="mb-2 whitespace-pre-wrap">{quiz.description}</p>}
        <ul className="mb-4 list-disc ps-6 text-sm">
          <li>{quiz.questions.length} questions, {totalPoints(quiz)} points</li>
          {quiz.webcamRequired && <li><b>This quiz requires a webcam.</b></li>}
          {quiz.oneQuestionAtATime && <li>Questions are shown one at a time.</li>}
          {quiz.lockQuestionsAfterAnswering && <li>You cannot go back to a question after moving on.</li>}
        </ul>
        {!preview && quiz.requiresAccessCode && (
          <div className="mb-4">
            <label htmlFor="wd-quiz-access-code-input" className="mb-1 block font-semibold">
              Access Code
            </label>
            <input
              id="wd-quiz-access-code-input"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              className="rounded border border-neutral-300 px-3 py-2"
            />
          </div>
        )}
        {error && <p className="mb-2 text-red-600">{error}</p>}
        <button
          type="button"
          id="wd-quiz-begin"
          disabled={!preview && quiz.requiresAccessCode && !accessCode}
          onClick={() => setStarted(true)}
          className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Begin
        </button>
      </div>
    );
  }

  const questions = quiz.questions;
  const oneAtATime = quiz.oneQuestionAtATime && questions.length > 0;
  const visible = oneAtATime ? [questions[index]] : questions;
  const goTo = (next: number) => {
    setIndex(next);
    setFurthest(Math.max(furthest, next));
  };
  const canGoBack = index > 0 && !quiz.lockQuestionsAfterAnswering;

  return (
    <div id="wd-quiz-taker" className="max-w-3xl">
      {preview && <PreviewBanner editHref={editHref} />}
      <h2 className="mb-4 text-2xl font-semibold">{quiz.title}</h2>
      {visible.map((question) => {
        const number = questions.indexOf(question) + 1;
        return (
          <div key={question._id} className="mb-4 rounded border border-neutral-300">
            <div className="flex justify-between bg-neutral-100 px-3 py-2 font-semibold">
              <span>Question {number}</span>
              <span>{question.points} pts</span>
            </div>
            <div className="p-3">
              <p className="mb-3 whitespace-pre-wrap">{question.question}</p>
              <QuestionInput
                question={question}
                value={answers[question._id]}
                onChange={(value) => answer(question._id, value)}
              />
            </div>
          </div>
        );
      })}
      {error && <p className="mb-2 text-red-600">{error}</p>}
      <div className="flex justify-between">
        <div className="flex gap-2">
          {oneAtATime && canGoBack && (
            <button type="button" className="rounded border px-3 py-2" onClick={() => goTo(index - 1)}>
              Previous
            </button>
          )}
          {oneAtATime && index < questions.length - 1 && (
            <button type="button" className="rounded border px-3 py-2" onClick={() => goTo(index + 1)}>
              Next
            </button>
          )}
        </div>
        <button type="button" id="wd-quiz-submit" onClick={submit} className="rounded bg-red-600 px-4 py-2 text-white">
          Submit Quiz
        </button>
      </div>
      {oneAtATime && (
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {questions.map((q, i) => {
            const locked = quiz.lockQuestionsAfterAnswering && i < index;
            return (
              <button
                key={q._id}
                type="button"
                disabled={locked || i > furthest + 1}
                onClick={() => goTo(i)}
                className={
                  "rounded border px-2 py-1 disabled:opacity-40 " +
                  (i === index ? "bg-red-600 text-white" : answers[q._id] !== undefined ? "bg-neutral-200" : "")
                }
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PreviewBanner({ editHref }: { editHref: string }) {
  return (
    <div
      id="wd-quiz-preview-banner"
      className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded bg-red-100 p-2 text-red-800"
    >
      <span>This is a preview of the quiz</span>
      <Link
        id="wd-quiz-preview-edit"
        href={editHref}
        className="flex items-center gap-1 rounded bg-white px-3 py-1 text-sm text-black no-underline"
      >
        <FaPencilAlt /> Edit Quiz
      </Link>
    </div>
  );
}
