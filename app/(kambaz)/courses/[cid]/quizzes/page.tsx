"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaPlus, FaSearch } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import QuizItem, { type CourseOption, type QuizSort } from "./QuizItem";
import {
  canEditQuizzes,
  emptyQuiz,
  useQuizzesStore,
  type Quiz,
  type QuizAttempt,
} from "../../../store/quizzesStore";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "../../client";

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const courseId = String(cid);
  const { currentUser } = useAccountContext();
  const canEdit = canEditQuizzes(currentUser?.role);
  const allQuizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const addQuiz = useQuizzesStore((state) => state.addQuiz);
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [sortBy, setSortBy] = useState<QuizSort | null>(null);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const otherCourses = courses.filter((c) => c._id !== courseId);

  // Empty dates sort last.
  const compare = (a: Quiz, b: Quiz) => {
    if (sortBy === "name") return a.title.localeCompare(b.title);
    if (!sortBy) return 0;
    const x = a[sortBy] || "\uffff";
    const y = b[sortBy] || "\uffff";
    return x.localeCompare(y);
  };

  const quizzes = allQuizzes
    .filter((quiz) => quiz.course === courseId)
    .filter((quiz) => canEdit || quiz.published)
    .filter((quiz) => quiz.title.toLowerCase().includes(search.toLowerCase()))
    .sort(compare);

  const lastAttemptFor = (quizId: string) =>
    attempts.filter((a) => a.quiz === quizId).at(-1);

  useEffect(() => {
    client
      .findQuizzesForCourse(courseId)
      .then((data: Quiz[]) => {
        setQuizzes(data);
        setError("");
      })
      .catch(() => setError("Could not load quizzes from the server; showing sample data."));
    if (currentUser && !canEditQuizzes(currentUser.role)) {
      client
        .findMyQuizAttemptsForCourse(courseId)
        .then((data: QuizAttempt[]) => setAttempts(data))
        .catch(() => {});
    }
  }, [courseId, setQuizzes, currentUser]);

  useEffect(() => {
    if (!canEdit) return;
    client
      .findDashboardCourses()
      .then((data: CourseOption[]) => setCourses(data))
      .catch(() => {});
  }, [canEdit]);

  const onAddQuiz = async () => {
    try {
      const created: Quiz = await client.createQuizForCourse(courseId, emptyQuiz);
      addQuiz(created);
      router.push(`/courses/${cid}/quizzes/${created._id}/edit`);
    } catch {
      setError("Could not create the quiz.");
    }
  };

  const onDeleteQuiz = async (quizId: string) => {
    if (!confirm("Delete this quiz and all of its attempts?")) return;
    try {
      await client.deleteQuiz(quizId);
      deleteQuiz(quizId);
    } catch {
      setError("Could not delete the quiz.");
    }
  };

  const onTogglePublish = async (quiz: Quiz) => {
    try {
      const updated = await client.updateQuiz({ ...quiz, published: !quiz.published });
      updateQuiz(updated);
    } catch {
      setError("Could not update the quiz.");
    }
  };

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search for Quiz"
            id="wd-search-quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {canEdit && (
          <button
            type="button"
            id="wd-add-quiz"
            onClick={onAddQuiz}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        )}
        <IoEllipsisVertical />
      </div>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <h3
        id="wd-quizzes-title"
        className="mb-3 rounded bg-neutral-200 p-3 text-lg"
      >
        Assignment Quizzes
      </h3>
      {quizzes.length === 0 ? (
        <p id="wd-quizzes-empty" className="text-neutral-600">
          {canEdit ? (
            <>No quizzes yet. Click <b>+ Quiz</b> to create one.</>
          ) : (
            "No quizzes are available yet."
          )}
        </p>
      ) : (
        <ul id="wd-quiz-list" className="m-0 list-none p-0">
          {quizzes.map((quiz) => (
            <QuizItem
              key={quiz._id}
              cid={cid}
              quiz={quiz}
              canEdit={canEdit}
              lastAttempt={lastAttemptFor(quiz._id)}
              sortBy={sortBy}
              otherCourses={otherCourses}
              onSort={setSortBy}
              onDelete={() => onDeleteQuiz(quiz._id)}
              onTogglePublish={() => onTogglePublish(quiz)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
