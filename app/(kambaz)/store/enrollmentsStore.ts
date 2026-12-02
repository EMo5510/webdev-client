"use client";

import { create } from "zustand";
import enrollmentsJson from "../database/enrollments.json";

export type Enrollment = {
  _id: string;
  user: string;
  course: string;
};

const emptyEnrollment: Enrollment = {
  _id: "0",
  user: "No user",
  course: "New Course",
};

type EnrollmentsStore = {
  enrollments: Enrollment[];
  enroll: (userId: string, courseId: string) => void;
  unenroll: (userId: string, courseId: string) => void;
  addEnrollment: (enrollment: Enrollment) => void;
  setEnrollments: (enrollments: Enrollment[]) => void;
};

export const useEnrollmentsStore = create<EnrollmentsStore>((set) => ({
  enrollments: enrollmentsJson,
  enroll: (userId, courseId) =>
    set((state) => ({
      enrollments: [
        ...state.enrollments,
        { _id: crypto.randomUUID(), user: userId, course: courseId },
      ],
    })),
  unenroll: (userId, courseId) =>
    set((state) => ({
      enrollments: state.enrollments.filter((e) => !(e.user === userId && e.course === courseId)),
    })),
  addEnrollment: (enrollment) =>
    set((state) => ({
      enrollments: [...state.enrollments, enrollment],
    })),
  setEnrollments: (enrollments) => set({ enrollments }),
}));

export { emptyEnrollment };