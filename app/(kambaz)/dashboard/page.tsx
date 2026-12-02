"use client";

import { useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import { emptyCourse, type Course } from "../store/coursesStore";
import * as client from "../courses/client";
import * as enrollmentsClient from "../enrollments/client";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
import { useAccountContext } from "../account/AccountContext";

export default function Dashboard() {
  const { currentUser } = useAccountContext();
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  useEffect(() => {
    if (!currentUser) return;
    enrollmentsClient
      .findMyEnrollments()
      .then((data) => setEnrollments(data))
      .catch(() => {});
  }, [currentUser, setEnrollments]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadCourses() {
    try {
      setCourses(await client.fetchAllCourses());
    } catch {
      setCourses([]);
    }
  }

  useEffect(() => {
    // The published list lives on Express, so the first paint requests it.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load replaces the empty list
    void loadCourses();
  }, []);

  async function addCourse() {
    try {
      await client.createCourse(course);
      setErrorMessage(null);
      await loadCourses();
    } catch {
      setErrorMessage("Sign in to add a course.");
    }
  }

  async function updateCourse() {
    await client.updateCourse(course);
    await loadCourses();
  }

  async function deleteCourse(courseId: string) {
    await client.deleteCourse(courseId);
    await loadCourses();
  }

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      <h5 className="flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          onClick={addCourse}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          onClick={updateCourse}
        >
          Update
        </button>
      </h5>
      {errorMessage && (
        <p id="wd-dashboard-error" className="text-red-700">
          {errorMessage}
        </p>
      )}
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
      <h2 id="wd-dashboard-published">Published Courses ({courses.length})</h2>
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {courses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={() => setCourse(c)}
            onDelete={() => deleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}