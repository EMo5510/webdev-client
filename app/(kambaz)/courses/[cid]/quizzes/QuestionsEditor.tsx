"use client";

import { useState } from "react";
import { FaCheck, FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import type { Question } from "../../../store/quizzesStore";

type QuestionType = Question["type"];

export const QUESTION_TYPES: {
  value: QuestionType;
  label: string;
  hint: string;
}[] = [
  {
    value: "MULTIPLE_CHOICE",
    label: "Multiple Choice",
    hint: "Enter your question and multiple answers, then select the one correct answer.",
  },
  {
    value: "TRUE_FALSE",
    label: "True/False",
    hint: "Enter your question text, then select if True or False is the correct answer.",
  },
  {
    value: "FILL_IN_BLANK",
    label: "Fill in the Blank",
    hint: "Enter your question text, then define every possible correct answers for the blank. Students will see the question followed by a small text box to type their answer.",
  },
];

const newId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `Q${Date.now()}${Math.random().toString(36).slice(2, 8)}`;

const withType = (q: Question, type: QuestionType): Question => {
  const base = {
    _id: q._id,
    type,
    title: q.title,
    points: q.points,
    question: q.question,
  };
  if (type === "TRUE_FALSE") {
    return {
      ...base,
      correctAnswer:
        typeof q.correctAnswer === "boolean" ? q.correctAnswer : true,
    };
  }
  if (type === "FILL_IN_BLANK") {
    return {
      ...base,
      possibleAnswers: q.possibleAnswers?.length ? q.possibleAnswers : [""],
    };
  }
  const choices = q.choices?.length ? q.choices : ["", ""];
  return {
    ...base,
    choices,
    correctAnswer:
      typeof q.correctAnswer === "string" ? q.correctAnswer : choices[0],
  };
};

export const newQuestion = (number: number): Question =>
  withType(
    {
      _id: newId(),
      type: "MULTIPLE_CHOICE",
      title: `Question ${number}`,
      points: 1,
      question: "",
    },
    "MULTIPLE_CHOICE",
  );

const validate = (q: Question, correctIndex: number) => {
  if (!q.title.trim()) return "Give the question a title.";
  if (!(q.points >= 0)) return "Points must be 0 or more.";
  if (!q.question.trim()) return "Enter the question text.";
  if (q.type === "MULTIPLE_CHOICE") {
    const choices = (q.choices ?? []).map((c) => c.trim());
    if (choices.length < 2) return "Add at least two choices.";
    if (choices.some((c) => !c)) return "Fill in or remove the empty choices.";
    if (new Set(choices).size !== choices.length)
      return "Each choice must be different.";
    if (correctIndex < 0) return "Select the correct choice.";
  }
  if (q.type === "FILL_IN_BLANK") {
    const answers = (q.possibleAnswers ?? [])
      .map((a) => a.trim())
      .filter(Boolean);
    if (answers.length === 0)
      return "Add at least one possible correct answer.";
  }
  return "";
};

const inputClass = "w-full rounded border border-neutral-300 px-3 py-2";

function QuestionForm({
  question,
  onSave,
  onCancel,
}: {
  question: Question;
  onSave: (q: Question) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Question>(question);
  const [correctIndex, setCorrectIndex] = useState(() =>
    Math.max(
      0,
      (question.choices ?? []).indexOf(String(question.correctAnswer)),
    ),
  );
  const [error, setError] = useState("");
  const set = (changes: Partial<Question>) =>
    setDraft({ ...draft, ...changes });
  const choices = draft.choices ?? [];
  const answers = draft.possibleAnswers ?? [];
  const hint = QUESTION_TYPES.find((t) => t.value === draft.type)?.hint;
  const id = (name: string) => `wd-question-${name}-${draft._id}`;

  const save = () => {
    const message = validate(
      draft,
      draft.type === "MULTIPLE_CHOICE" ? correctIndex : 0,
    );
    if (message) {
      setError(message);
      return;
    }
    const clean: Question = { ...draft, title: draft.title.trim() };
    if (draft.type === "MULTIPLE_CHOICE") {
      clean.choices = choices.map((c) => c.trim());
      clean.correctAnswer = clean.choices[correctIndex];
    }
    if (draft.type === "FILL_IN_BLANK") {
      clean.possibleAnswers = answers.map((a) => a.trim()).filter(Boolean);
    }
    onSave(clean);
  };

  const removeChoice = (index: number) => {
    set({ choices: choices.filter((_, i) => i !== index) });
    if (index === correctIndex) setCorrectIndex(0);
    else if (index < correctIndex) setCorrectIndex(correctIndex - 1);
  };

  return (
    <div className="wd-question-editor rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 bg-neutral-50 p-3">
        <input
          id={id("title")}
          aria-label="Question title"
          value={draft.title}
          onChange={(e) => set({ title: e.target.value })}
          className="w-48 rounded border border-neutral-300 px-2 py-1"
        />
        <select
          id={id("type")}
          aria-label="Question type"
          value={draft.type}
          onChange={(e) => {
            setDraft(withType(draft, e.target.value as QuestionType));
            setCorrectIndex(0);
          }}
          className="rounded border border-neutral-300 px-2 py-1"
        >
          {QUESTION_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <label htmlFor={id("points")} className="ms-auto">
          pts:
        </label>
        <input
          id={id("points")}
          type="number"
          min={0}
          value={draft.points}
          onChange={(e) => set({ points: Number(e.target.value) })}
          className="w-20 rounded border border-neutral-300 px-2 py-1"
        />
      </div>

      <div className="p-4">
        {hint && <p className="mb-3 text-sm text-neutral-600">{hint}</p>}
        <p className="mb-1 font-semibold">Question:</p>
        <div className="mb-4">
          <textarea
            id={id("text")}
            rows={4}
            value={draft.question}
            onChange={(e) => set({ question: e.target.value })}
            className={inputClass}
          />
        </div>

        <p className="mb-2 font-semibold">Answers:</p>

        {draft.type === "MULTIPLE_CHOICE" && (
          <div className="wd-choices">
            {choices.map((choice, index) => {
              const correct = index === correctIndex;
              return (
                <div key={index} className="mb-2 flex items-start gap-2">
                  <input
                    type="radio"
                    name={id("correct")}
                    id={id(`correct-${index}`)}
                    checked={correct}
                    onChange={() => setCorrectIndex(index)}
                    className="mt-3"
                  />
                  <label
                    htmlFor={id(`correct-${index}`)}
                    className={`mt-2 w-32 shrink-0 text-sm ${correct ? "font-semibold text-green-700" : "text-neutral-600"}`}
                  >
                    {correct ? "Correct Answer" : "Possible Answer"}
                  </label>
                  <textarea
                    aria-label={`Choice ${index + 1}`}
                    rows={2}
                    value={choice}
                    onChange={(e) =>
                      set({
                        choices: choices.map((c, i) =>
                          i === index ? e.target.value : c,
                        ),
                      })
                    }
                    className={`${inputClass} ${correct ? "border-green-600" : ""}`}
                  />
                  <button
                    type="button"
                    title="Remove choice"
                    aria-label={`Remove choice ${index + 1}`}
                    disabled={choices.length <= 2}
                    onClick={() => removeChoice(index)}
                    className="mt-2 text-red-600 disabled:text-neutral-300"
                  >
                    <FaTrash />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => set({ choices: [...choices, ""] })}
              className="ms-auto flex items-center gap-1 text-sm text-red-600"
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {draft.type === "TRUE_FALSE" && (
          <div className="wd-true-false flex flex-col gap-2">
            {[true, false].map((value) => {
              const correct = draft.correctAnswer === value;
              return (
                <label
                  key={String(value)}
                  className={`flex items-center gap-2 ${correct ? "font-semibold text-green-700" : ""}`}
                >
                  <input
                    type="radio"
                    name={id("tf")}
                    checked={correct}
                    onChange={() => set({ correctAnswer: value })}
                  />
                  {value ? "True" : "False"}
                </label>
              );
            })}
          </div>
        )}

        {draft.type === "FILL_IN_BLANK" && (
          <div className="wd-blanks">
            {answers.map((answer, index) => (
              <div key={index} className="mb-2 flex items-center gap-2">
                <label
                  htmlFor={id(`blank-${index}`)}
                  className="w-36 shrink-0 text-sm text-neutral-600"
                >
                  Possible Answer
                </label>
                <input
                  id={id(`blank-${index}`)}
                  value={answer}
                  onChange={(e) =>
                    set({
                      possibleAnswers: answers.map((a, i) =>
                        i === index ? e.target.value : a,
                      ),
                    })
                  }
                  className={inputClass}
                />
                <button
                  type="button"
                  title="Remove answer"
                  aria-label={`Remove answer ${index + 1}`}
                  disabled={answers.length <= 1}
                  onClick={() =>
                    set({
                      possibleAnswers: answers.filter((_, i) => i !== index),
                    })
                  }
                  className="text-red-600 disabled:text-neutral-300"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => set({ possibleAnswers: [...answers, ""] })}
              className="flex items-center gap-1 text-sm text-red-600"
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="wd-question-cancel rounded border border-neutral-300 bg-neutral-100 px-3 py-2"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            className="wd-question-update rounded bg-red-600 px-3 py-2 text-white"
          >
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}

function QuestionPreview({
  question,
  number,
  onEdit,
  onDelete,
}: {
  question: Question;
  number: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const type = QUESTION_TYPES.find((t) => t.value === question.type)?.label;
  const correct = (value: string | boolean) => question.correctAnswer === value;
  return (
    <div className="wd-question-preview rounded border border-neutral-300 bg-white">
      <div className="flex items-center gap-2 border-b border-neutral-300 bg-neutral-50 px-3 py-2">
        <b>{question.title || `Question ${number}`}</b>
        <span className="text-sm text-neutral-500">· {type}</span>
        <span className="ms-auto text-sm">{question.points} pts</span>
        <button
          type="button"
          title="Edit question"
          onClick={onEdit}
          className="wd-question-edit ms-2 text-neutral-700"
        >
          <FaPencilAlt />
        </button>
        <button
          type="button"
          title="Delete question"
          onClick={onDelete}
          className="wd-question-delete text-red-600"
        >
          <FaTrash />
        </button>
      </div>
      <div className="p-4">
        <p className="mb-3 whitespace-pre-wrap">{question.question}</p>
        {question.type === "MULTIPLE_CHOICE" && (
          <ul className="m-0 list-none p-0">
            {(question.choices ?? []).map((choice, index) => (
              <li
                key={index}
                className={`flex items-center gap-2 ${correct(choice) ? "font-semibold text-green-700" : ""}`}
              >
                {correct(choice) ? (
                  <FaCheck />
                ) : (
                  <span className="inline-block w-[14px]" />
                )}
                {choice}
              </li>
            ))}
          </ul>
        )}
        {question.type === "TRUE_FALSE" && (
          <ul className="m-0 list-none p-0">
            {[true, false].map((value) => (
              <li
                key={String(value)}
                className={`flex items-center gap-2 ${correct(value) ? "font-semibold text-green-700" : ""}`}
              >
                {correct(value) ? (
                  <FaCheck />
                ) : (
                  <span className="inline-block w-[14px]" />
                )}
                {value ? "True" : "False"}
              </li>
            ))}
          </ul>
        )}
        {question.type === "FILL_IN_BLANK" && (
          <p className="m-0 text-sm">
            Accepted answers:{" "}
            <span className="font-semibold text-green-700">
              {(question.possibleAnswers ?? []).join(", ")}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

export default function QuestionsEditor({
  questions,
  editing,
  onChange,
  onEditingChange,
}: {
  questions: Question[];
  editing: string[];
  onChange: (questions: Question[]) => void;
  onEditingChange: (editing: string[]) => void;
}) {
  const [fresh, setFresh] = useState<string[]>([]);
  const stopEditing = (id: string) => {
    onEditingChange(editing.filter((e) => e !== id));
    setFresh(fresh.filter((f) => f !== id));
  };

  const addQuestion = () => {
    const created = newQuestion(questions.length + 1);
    onChange([...questions, created]);
    onEditingChange([...editing, created._id]);
    setFresh([...fresh, created._id]);
  };

  return (
    <div id="wd-quiz-questions-editor">
      {questions.length === 0 ? (
        <p className="text-neutral-600">This quiz has no questions yet.</p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-4 p-0">
          {questions.map((question, index) => (
            <li key={question._id}>
              {editing.includes(question._id) ? (
                <QuestionForm
                  question={question}
                  onCancel={() => {
                    if (fresh.includes(question._id)) {
                      onChange(questions.filter((q) => q._id !== question._id));
                    }
                    stopEditing(question._id);
                  }}
                  onSave={(saved) => {
                    onChange(
                      questions.map((q) => (q._id === saved._id ? saved : q)),
                    );
                    stopEditing(question._id);
                  }}
                />
              ) : (
                <QuestionPreview
                  question={question}
                  number={index + 1}
                  onEdit={() => onEditingChange([...editing, question._id])}
                  onDelete={() => {
                    onChange(questions.filter((q) => q._id !== question._id));
                    stopEditing(question._id);
                  }}
                />
              )}
            </li>
          ))}
        </ol>
      )}
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          id="wd-quiz-new-question"
          onClick={addQuestion}
          className="flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
        >
          <FaPlus /> New Question
        </button>
      </div>
    </div>
  );
}
