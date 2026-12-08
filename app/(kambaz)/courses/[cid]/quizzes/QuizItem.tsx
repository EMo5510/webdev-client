"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaBan, FaCheckCircle, FaRocket } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import {
  totalPoints,
  type Quiz,
  type QuizAttempt,
} from "../../../store/quizzesStore";

export type QuizSort = "name" | "due" | "available";
export type CourseOption = { _id: string; name: string };

const today = () => new Date().toISOString().slice(0, 10);
const availability = (quiz: Quiz) => {
  const now = today();
  if (quiz.until && now > quiz.until) return "Closed";
  if (quiz.available && now < quiz.available)
    return `Not available until ${quiz.available}`;
  return "Available";
};

const SORT_LABELS: Record<QuizSort, string> = {
  name: "Name",
  due: "Due date",
  available: "Available date",
};

const menuItem =
  "block w-full px-4 py-2 text-left text-sm text-neutral-800 hover:bg-neutral-100";

export default function QuizItem({
  cid,
  quiz,
  canEdit,
  lastAttempt,
  sortBy,
  onDelete,
  onTogglePublish,
  onSort,
}: {
  cid: string;
  quiz: Quiz;
  canEdit: boolean;
  lastAttempt?: QuizAttempt;
  sortBy: QuizSort | null;
  otherCourses: CourseOption[];
  onDelete: () => void;
  onTogglePublish: () => void;
  onSort: (sortBy: QuizSort) => void;
}) {
  const router = useRouter();
  const points = totalPoints(quiz);
  const detailsHref = `/courses/${cid}/quizzes/${quiz._id}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [submenu, setSubmenu] = useState<"sort" | "copy" | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the menu when clicking anywhere outside it.
  useEffect(() => {
    if (!menuOpen) return;
    const onMouseDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
        setSubmenu(null);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [menuOpen]);

  const run = (action: () => void) => {
    setMenuOpen(false);
    setSubmenu(null);
    action();
  };

  return (
    <li className="wd-quiz-list-item mb-3 flex gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3">
      <FaRocket className="mt-1 shrink-0 text-xl text-green-700" />
      <div>
        <Link
          href={detailsHref}
          className="wd-quiz-link font-semibold text-neutral-900 no-underline"
        >
          {quiz.title}
        </Link>
        <div className="mt-1 text-sm text-neutral-600">
          <b>{availability(quiz)}</b> | <b>Due</b> {quiz.due || "—"} | {points}{" "}
          pts | {quiz.questions.length} Questions
          {!canEdit && (
            <>
              {" "}
              | <b>Score</b>{" "}
              <span className="wd-quiz-score">
                {lastAttempt
                  ? `${lastAttempt.score}/${lastAttempt.total}`
                  : "Not taken"}
              </span>
            </>
          )}
        </div>
      </div>
      {canEdit && (
        <div className="ms-auto mt-1 flex shrink-0 items-start gap-3">
          <button
            type="button"
            className="wd-quiz-publish"
            onClick={onTogglePublish}
            title={
              quiz.published
                ? "Published (click to unpublish)"
                : "Unpublished (click to publish)"
            }
          >
            {quiz.published ? (
              <FaCheckCircle className="text-green-600" />
            ) : (
              <FaBan className="text-neutral-500" />
            )}
          </button>
          <div ref={menuRef} className="relative">
            <IoEllipsisVertical
              className="wd-quiz-context-menu-toggle"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title="Quiz options"
              onClick={() => {
                setMenuOpen(!menuOpen);
                setSubmenu(null);
              }}
            />
            {menuOpen && (
              <div
                role="menu"
                className="wd-quiz-context-menu absolute right-0 z-20 mt-1 w-48 rounded border border-neutral-300 bg-white py-1 shadow-lg"
              >
                <button
                  type="button"
                  role="menuitem"
                  className={`wd-quiz-edit ${menuItem}`}
                  onClick={() => run(() => router.push(detailsHref))}
                >
                  Edit
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`wd-quiz-delete ${menuItem} text-red-600`}
                  onClick={() => run(onDelete)}
                >
                  Delete
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`wd-quiz-publish-toggle ${menuItem}`}
                  onClick={() => run(onTogglePublish)}
                >
                  {quiz.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`wd-quiz-sort ${menuItem}`}
                  onClick={() => setSubmenu(submenu === "sort" ? null : "sort")}
                >
                  Sort {submenu === "sort" ? "▾" : "▸"}
                </button>
                {submenu === "sort" &&
                  (Object.keys(SORT_LABELS) as QuizSort[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      role="menuitem"
                      className={`${menuItem} ps-8 ${sortBy === key ? "font-semibold" : ""}`}
                      onClick={() => run(() => onSort(key))}
                    >
                      {SORT_LABELS[key]}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
