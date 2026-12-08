"use client";

import { usePathname } from "next/navigation";
import { useQuizzesStore } from "../../store/quizzesStore";
import { useAssignmentsStore } from "../../store/assignmentsStore";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Labels for the action pages under a quiz (e.g. /quizzes/<id>/edit).
const ACTIONS: Record<string, string> = {
  edit: "Edit",
  preview: "Preview",
  take: "Take Quiz",
};

export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  // /courses/<cid>/<section>/<id>/<action>
  const [, , , section = "", id, action] = pathname.split("/");
  const quizzes = useQuizzesStore((state) => state.quizzes);
  const assignments = useAssignmentsStore((state) => state.assignments);

  const sectionLabel = section === "table" ? "People" : capitalize(section);

  let itemLabel = "";
  if (id && section === "quizzes") {
    itemLabel =
      id === "new"
        ? "New Quiz"
        : quizzes.find((q) => q._id === id)?.title ?? "Quiz";
  } else if (id && section === "assignments") {
    itemLabel =
      id === "new"
        ? "New Assignment"
        : assignments.find((a) => a._id === id)?.title ?? "Assignment";
  }

  const parts = [
    course?.name,
    sectionLabel,
    itemLabel,
    action ? ACTIONS[action] ?? capitalize(action) : "",
  ].filter(Boolean);

  return <span>{parts.join(" > ")}</span>;
}
