"use client";

import { create } from "zustand";
import quizzesJson from "../database/quizzes.json";

export type QuizType =
  | "GRADED_QUIZ"
  | "PRACTICE_QUIZ"
  | "GRADED_SURVEY"
  | "UNGRADED_SURVEY";
export type AssignmentGroup = "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
export type ShowCorrectAnswers =
  | "IMMEDIATELY"
  | "AFTER_LAST_ATTEMPT"
  | "AFTER_DUE_DATE"
  | "NEVER";

export type Question = {
  _id: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
  title: string;
  points: number;
  question: string;
  choices?: string[];
  correctAnswer?: string | boolean;
  possibleAnswers?: string[];
};

export type Quiz = {
  _id: string;
  title: string;
  course: string;
  description: string;
  published: boolean;
  quizType: QuizType;
  points: number;
  assignmentGroup: AssignmentGroup;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: ShowCorrectAnswers;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  due: string;
  available: string;
  until: string;
  questions: Question[];
  // Sent to students instead of accessCode.
  requiresAccessCode?: boolean;
};

export type QuizResult = {
  questionId: string;
  answer?: string | boolean;
  correct: boolean;
  earned: number;
  points: number;
};
export type QuizAttempt = {
  _id?: string;
  quiz?: string;
  attempt: number;
  score: number;
  total: number;
  results: QuizResult[];
  submittedAt?: string;
  preview?: boolean;
};
export type AttemptsResponse = {
  attempts: QuizAttempt[];
  attemptsAllowed: number;
  correctAnswers: Record<string, string | boolean | string[]> | null;
};
export type SubmitResponse = {
  attempt: QuizAttempt;
  attemptsAllowed: number;
  correctAnswers: Record<string, string | boolean | string[]> | null;
};

// Only faculty (and admins) create, edit, preview, and delete quizzes.
export const canEditQuizzes = (role?: string | null) =>
  role === "FACULTY" || role === "ADMIN";

export const labelFor = <T extends string>(
  options: { value: T; label: string }[],
  value: T,
) => options.find((o) => o.value === value)?.label ?? value;

export const QUIZ_TYPES: { value: QuizType; label: string }[] = [
  { value: "GRADED_QUIZ", label: "Graded Quiz" },
  { value: "PRACTICE_QUIZ", label: "Practice Quiz" },
  { value: "GRADED_SURVEY", label: "Graded Survey" },
  { value: "UNGRADED_SURVEY", label: "Ungraded Survey" },
];
export const ASSIGNMENT_GROUPS: { value: AssignmentGroup; label: string }[] = [
  { value: "QUIZZES", label: "QUIZZES" },
  { value: "EXAMS", label: "EXAMS" },
  { value: "ASSIGNMENTS", label: "ASSIGNMENTS" },
  { value: "PROJECT", label: "PROJECT" },
];
export const SHOW_CORRECT_ANSWERS: { value: ShowCorrectAnswers; label: string }[] = [
  { value: "IMMEDIATELY", label: "Immediately after submission" },
  { value: "AFTER_LAST_ATTEMPT", label: "After the last attempt" },
  { value: "AFTER_DUE_DATE", label: "After the due date" },
  { value: "NEVER", label: "Never" },
];

// Points is the sum of the points of all questions in the quiz.
export const totalPoints = (quiz: Pick<Quiz, "questions">) =>
  (quiz.questions ?? []).reduce((sum, q) => sum + (q.points ?? 0), 0);

export const emptyQuiz: Omit<Quiz, "_id" | "course"> = {
  title: "New Quiz",
  description: "",
  published: false,
  quizType: "GRADED_QUIZ",
  points: 0,
  assignmentGroup: "QUIZZES",
  shuffleAnswers: true,
  timeLimit: 20,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "AFTER_DUE_DATE",
  accessCode: "",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  due: "",
  available: "",
  until: "",
  questions: [],
};

type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
  findQuiz: (quizId: string) => Quiz | undefined;
};

export const useQuizzesStore = create<QuizzesStore>((set, get) => ({
  quizzes: quizzesJson as Quiz[],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)),
    })),
  deleteQuiz: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.filter((q) => q._id !== quizId),
    })),
  findQuiz: (quizId) => get().quizzes.find((q) => q._id === quizId),
}));
