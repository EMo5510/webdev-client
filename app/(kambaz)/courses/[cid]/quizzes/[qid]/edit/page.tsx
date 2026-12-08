"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  emptyQuiz,
  totalPoints,
  canEditQuizzes,
  useQuizzesStore,
  type Quiz,
} from "../../../../../store/quizzesStore";
import { useAccountContext } from "../../../../../account/AccountContext";
import * as client from "../../../../client";
import { FaBan, FaCheckCircle } from "react-icons/fa";
import QuestionsEditor from "../../QuestionsEditor";

type QuizDraft = Omit<Quiz, "_id"> & { _id?: string };

const inputClass = "w-full rounded border border-neutral-300 px-3 py-2";

function Row({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="mb-4 grid grid-cols-12 gap-4">
      <label htmlFor={htmlFor} className="col-span-12 pt-2 md:col-span-3 md:text-right">
        {label}
      </label>
      <div className="col-span-12 md:col-span-9">{children}</div>
    </div>
  );
}

function Check({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

export default function QuizEditorPage() {
  return (
    <Suspense fallback={<p>Loading quiz…</p>}>
      <QuizEditor />
    </Suspense>
  );
}

function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const canEdit = canEditQuizzes(currentUser?.role);
  const isNew = qid === "new";
  const existing = useQuizzesStore((state) => state.findQuiz(qid));
  const addQuiz = useQuizzesStore((state) => state.addQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const [quiz, setQuiz] = useState<QuizDraft>(existing ?? { ...emptyQuiz, course: cid });
  const [error, setError] = useState("");
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"details" | "questions">(
    searchParams.get("tab") === "questions" ? "questions" : "details",
  );
  const [editingQuestions, setEditingQuestions] = useState<string[]>([]);
  const listHref = `/courses/${cid}/quizzes`;

  useEffect(() => {
    if (isNew || existing) return;
    client
      .findQuizById(qid)
      .then((data: Quiz) => setQuiz(data))
      .catch(() => setError(`Quiz ${qid} was not found.`));
  }, [qid, isNew, existing]);

  const set = <K extends keyof QuizDraft>(key: K, value: QuizDraft[K]) =>
    setQuiz({ ...quiz, [key]: value });

  const points = totalPoints(quiz);

  const save = async (publish = false) => {
    if (!quiz.title.trim()) {
      setError("Give the quiz a title.");
      return;
    }
    if (
      editingQuestions.length > 0 &&
      !confirm(
        `${editingQuestions.length} question(s) are still being edited. Save the quiz without those unsaved question changes?`,
      )
    ) {
      setTab("questions");
      return;
    }
    const toSave = {
      ...quiz,
      ...(publish ? { published: true } : {}),
      points,
      howManyAttempts: quiz.multipleAttempts ? quiz.howManyAttempts : 1,
    };
    try {
      let savedId = qid;
      if (isNew) {
        const created = await client.createQuizForCourse(cid, toSave);
        addQuiz(created);
        savedId = created._id;
      } else {
        const saved = await client.updateQuiz({ ...toSave, _id: qid });
        if (existing) updateQuiz(saved);
        else addQuiz(saved);
      }
      router.push(publish ? listHref : `${listHref}/${savedId}`);
    } catch {
      setError("Could not save the quiz. Only faculty can save quizzes.");
    }
  };

  if (!canEdit) {
    return (
      <p id="wd-quiz-editor-forbidden" className="text-red-600">
        Only faculty can create or edit quizzes.
      </p>
    );
  }

  return (
    <div id="wd-quizzes-editor" className="max-w-3xl">
      {error && <p className="mb-3 text-red-600">{error}</p>}
      <div className="mb-2 flex items-center justify-end gap-4 text-sm">
        <span>
          Points <b id="wd-quiz-points">{points}</b>
        </span>
        <span className="flex items-center gap-1">
          {quiz.published ? (
            <><FaCheckCircle className="text-green-600" /> Published</>
          ) : (
            <><FaBan className="text-neutral-500" /> Not Published</>
          )}
        </span>
      </div>

      <div role="tablist" className="mb-4 flex border-b border-neutral-300">
        {(["details", "questions"] as const).map((t) => (
          <button
            key={t}
            id={`wd-quiz-tab-${t}`}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={
              "-mb-px rounded-t border px-4 py-2 " +
              (tab === t
                ? "border-neutral-300 border-b-white bg-white text-neutral-900"
                : "border-transparent text-red-600")
            }
          >
            {t === "details" ? "Details" : `Questions`}
          </button>
        ))}
      </div>

      {tab === "questions" ? (
        <QuestionsEditor
          questions={quiz.questions}
          editing={editingQuestions}
          onChange={(questions) => set("questions", questions)}
          onEditingChange={setEditingQuestions}
        />
      ) : (
      <div id="wd-quiz-details-tab">

      <label htmlFor="wd-quiz-title" className="mb-1 block font-semibold">
        Quiz Title
      </label>
      <input
        id="wd-quiz-title"
        value={quiz.title}
        onChange={(e) => set("title", e.target.value)}
        className={`mb-4 ${inputClass}`}
      />
      <label htmlFor="wd-quiz-description" className="mb-1 block">
        Quiz Instructions:
      </label>
      <textarea
        id="wd-quiz-description"
        rows={5}
        value={quiz.description}
        onChange={(e) => set("description", e.target.value)}
        className={`mb-4 ${inputClass}`}
      />

      <Row label="Quiz Type" htmlFor="wd-quiz-type">
        <select
          id="wd-quiz-type"
          value={quiz.quizType}
          onChange={(e) => set("quizType", e.target.value as Quiz["quizType"])}
          className={inputClass}
        >
          {QUIZ_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </Row>

      <Row label="Points" htmlFor="wd-quiz-points-total">
        <input id="wd-quiz-points-total" value={points} readOnly className={`${inputClass} bg-neutral-100`} />
        <p className="mt-1 text-sm text-neutral-600">
          Sum of the points of the {quiz.questions.length} question(s) in this quiz.
        </p>
      </Row>

      <Row label="Assignment Group" htmlFor="wd-quiz-group">
        <select
          id="wd-quiz-group"
          value={quiz.assignmentGroup}
          onChange={(e) => set("assignmentGroup", e.target.value as Quiz["assignmentGroup"])}
          className={inputClass}
        >
          {ASSIGNMENT_GROUPS.map((g) => (
            <option key={g.value} value={g.value}>{g.label}</option>
          ))}
        </select>
      </Row>

      <Row label="Options" htmlFor="wd-quiz-shuffle">
        <div className="rounded border border-neutral-300 p-4">
          <Check id="wd-quiz-shuffle" label="Shuffle Answers" checked={quiz.shuffleAnswers} onChange={(v) => set("shuffleAnswers", v)} />
          <div className="mb-2 flex items-center gap-2">
            <label htmlFor="wd-quiz-time-limit">Time Limit</label>
            <input
              id="wd-quiz-time-limit"
              type="number"
              min={1}
              value={quiz.timeLimit}
              onChange={(e) => set("timeLimit", Number(e.target.value))}
              className="w-20 rounded border border-neutral-300 px-2 py-1"
            />
            <span>Minutes</span>
          </div>
          <Check
            id="wd-quiz-multiple-attempts"
            label="Allow Multiple Attempts"
            checked={quiz.multipleAttempts}
            onChange={(v) => setQuiz({ ...quiz, multipleAttempts: v, howManyAttempts: v ? Math.max(quiz.howManyAttempts, 2) : 1 })}
          />
          {quiz.multipleAttempts && (
            <div className="mb-2 ms-6 flex items-center gap-2">
              <label htmlFor="wd-quiz-attempts">How Many Attempts</label>
              <input
                id="wd-quiz-attempts"
                type="number"
                min={1}
                value={quiz.howManyAttempts}
                onChange={(e) => set("howManyAttempts", Number(e.target.value))}
                className="w-20 rounded border border-neutral-300 px-2 py-1"
              />
            </div>
          )}
          <div className="mb-2">
            <label htmlFor="wd-quiz-show-answers" className="mb-1 block">Show Correct Answers</label>
            <select
              id="wd-quiz-show-answers"
              value={quiz.showCorrectAnswers}
              onChange={(e) => set("showCorrectAnswers", e.target.value as Quiz["showCorrectAnswers"])}
              className={inputClass}
            >
              {SHOW_CORRECT_ANSWERS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="mb-2">
            <label htmlFor="wd-quiz-access-code" className="mb-1 block">Access Code</label>
            <input
              id="wd-quiz-access-code"
              value={quiz.accessCode}
              placeholder="No code"
              onChange={(e) => set("accessCode", e.target.value)}
              className={inputClass}
            />
          </div>
          <Check id="wd-quiz-one-at-a-time" label="One Question at a Time" checked={quiz.oneQuestionAtATime} onChange={(v) => set("oneQuestionAtATime", v)} />
          <Check id="wd-quiz-webcam" label="Webcam Required" checked={quiz.webcamRequired} onChange={(v) => set("webcamRequired", v)} />
          <Check
            id="wd-quiz-lock-questions"
            label="Lock Questions After Answering"
            checked={quiz.lockQuestionsAfterAnswering}
            onChange={(v) => set("lockQuestionsAfterAnswering", v)}
          />
        </div>
      </Row>

      <Row label="Assign" htmlFor="wd-quiz-assign-to">
        <div className="rounded border border-neutral-300 p-4">
          <label htmlFor="wd-quiz-assign-to" className="mb-1 block font-semibold">Assign to</label>
          <select id="wd-quiz-assign-to" defaultValue="EVERYONE" className={`mb-4 ${inputClass}`}>
            <option value="EVERYONE">Everyone</option>
            <option value="INSTRUCTORS">Instructors</option>
            <option value="STUDENTS">Students</option>
          </select>
          <label htmlFor="wd-quiz-due-date" className="mb-1 block font-semibold">Due</label>
          <input
            id="wd-quiz-due-date"
            type="date"
            value={quiz.due}
            onChange={(e) => set("due", e.target.value)}
            className={`mb-4 ${inputClass}`}
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="wd-quiz-available-from" className="mb-1 block font-semibold">Available from</label>
              <input
                id="wd-quiz-available-from"
                type="date"
                value={quiz.available}
                onChange={(e) => set("available", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="wd-quiz-available-until" className="mb-1 block font-semibold">Until</label>
              <input
                id="wd-quiz-available-until"
                type="date"
                value={quiz.until}
                onChange={(e) => set("until", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </Row>
      </div>
      )}

      <hr className="mb-4" />
      <div className="flex justify-end gap-2">
        <Link
          href={listHref}
          id="wd-quiz-cancel"
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-black no-underline"
        >
          Cancel
        </Link>
        <button
          type="button"
          onClick={() => save(true)}
          id="wd-quiz-save-publish"
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-black"
        >
          Save and Publish
        </button>
        <button
          type="button"
          onClick={() => save()}
          id="wd-quiz-save"
          className="rounded bg-red-600 px-3 py-2 text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}
