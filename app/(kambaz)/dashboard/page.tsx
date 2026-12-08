"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import { canEditCourse } from "../account/roles";
import * as client from "../courses/client";

// Explain why a request failed, so problems like a blocked cookie are visible.
const reasonFor = (e: unknown) => {
  if (!axios.isAxiosError(e)) return "";
  if (!e.response) return "The server could not be reached (or blocked this site's address).";
  if (e.response.status === 401)
    return "The server doesn't see you as signed in. Sign in again; if this keeps happening, your browser may be blocking the server's cookie.";
  return e.response.data?.message ?? `(error ${e.response.status})`;
};

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");
  const { currentUser } = useAccountContext();
  const isFaculty = canEditCourse(currentUser?.role);

  // "My courses": created (faculty) or enrolled (students).
  const loadMine = () =>
    client
      .findDashboardCourses()
      .then((data: Course[]) => setCourses(data))
      .catch(() => setCourses([]));

  useEffect(() => {
    if (!currentUser) return;
    client
      .findDashboardCourses()
      .then((data: Course[]) => setCourses(data))
      .catch(() => setCourses([]));
  }, [currentUser, setCourses]);

  // Students browse every course to enroll.
  useEffect(() => {
    if (!showAll) return;
    client
      .fetchAllCourses()
      .then((data: Course[]) => setAllCourses(data))
      .catch(() => setError("Could not load the course catalog."));
  }, [showAll]);

  const run = async (action: () => Promise<unknown>, failure: string) => {
    setError("");
    try {
      await action();
      await loadMine();
    } catch (e) {
      setError(`${failure} ${reasonFor(e)}`);
    }
  };

  const onAddCourse = () =>
    run(() => client.createCourse(course), "Could not add the course.");
  const onUpdateCourse = () =>
    run(() => client.updateCourse(course), "Could not update the course.");
  const onDeleteCourse = (courseId: string) =>
    run(() => client.deleteCourse(courseId), "Could not delete the course.");
  const onEnroll = (courseId: string) =>
    run(() => client.enrollIntoCourse("current", courseId), "Could not enroll.");
  const onUnenroll = (courseId: string) =>
    run(() => client.unenrollFromCourse("current", courseId), "Could not unenroll.");

  if (!currentUser) {
    return (
      <div id="wd-dashboard">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        <hr />
        <p className="mt-3">
          <Link href="/account/signin">Sign in</Link> to see your courses.
        </p>
      </div>
    );
  }

  const enrolledIds = courses.map((c) => c._id);
  const shown = showAll ? allCourses : courses;

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title" className="flex items-center justify-between">
        Dashboard
        {!isFaculty && (
          <button
            type="button"
            id="wd-enrollments-toggle"
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "My Courses" : "Enrollments"}
          </button>
        )}
      </h1>
      <hr />
      {error && <p className="mt-2 text-red-600">{error}</p>}
      {isFaculty && (
        <>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>
          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) => setCourse({ ...course, name: e.target.value })}
            id="wd-course-name"
          />
          <textarea
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) =>
              setCourse({ ...course, description: e.target.value })
            }
            id="wd-course-description"
          />
          <hr />
        </>
      )}
      <h2 id="wd-dashboard-published">
        {showAll ? "All Courses" : isFaculty ? "My Courses" : "Enrolled Courses"} ({shown.length})
      </h2>
      <hr />
      {shown.length === 0 && (
        <p className="mt-3 text-neutral-600">
          {isFaculty
            ? "You have not created any courses yet. Fill in the form above and click Add."
            : showAll
              ? "No courses are available."
              : "You are not enrolled in any courses yet. Click Enrollments to find one."}
        </p>
      )}
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {shown.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            canEdit={isFaculty}
            enrolled={isFaculty ? null : enrolledIds.includes(c._id)}
            onEnroll={() => onEnroll(c._id)}
            onUnenroll={() => onUnenroll(c._id)}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
