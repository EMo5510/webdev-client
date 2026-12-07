"use client";

import { useState } from "react";
import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;

type Todo = { _id: string; title: string; description?: string; completed: boolean };

const buttonClass = "rounded px-3 py-1.5 text-sm font-medium text-white";

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("New Todo");
  const [completedOnly, setCompletedOnly] = useState(false);
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch {
      setError(`Request to ${TODOS_API} failed`);
    }
  };

  const fetchTodos = async (onlyCompleted = completedOnly) => {
    const params = onlyCompleted ? { completed: true } : {};
    const { data } = await axios.get(TODOS_API, { params });
    setTodos(data);
  };
  const findAll = () =>
    run(async () => {
      setCompletedOnly(false);
      await fetchTodos(false);
    });
  const findCompleted = () =>
    run(async () => {
      setCompletedOnly(true);
      await fetchTodos(true);
    });
  const createTodo = () =>
    run(async () => {
      await axios.post(TODOS_API, { title, completed: false });
      await fetchTodos();
    });
  const toggleTodo = (todo: Todo) =>
    run(async () => {
      await axios.put(`${TODOS_API}/${todo._id}`, { completed: !todo.completed });
      await fetchTodos();
    });
  const renameTodo = (todo: Todo, newTitle: string) =>
    setTodos(todos.map((t) => (t._id === todo._id ? { ...t, title: newTitle } : t)));
  const saveTodo = (todo: Todo) =>
    run(async () => {
      await axios.put(`${TODOS_API}/${todo._id}`, { title: todo.title });
    });
  const deleteTodo = (todo: Todo) =>
    run(async () => {
      await axios.delete(`${TODOS_API}/${todo._id}`);
      await fetchTodos();
    });

  return (
    <div id="wd-lab6-todos">
      <h3 className="text-xl font-semibold">Lab 6 todos (Mongoose CRUD)</h3>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" id="wd-lab6-find-all-todos" className={`${buttonClass} bg-blue-600`} onClick={findAll}>
          Find all
        </button>
        <button type="button" id="wd-lab6-find-completed-todos" className={`${buttonClass} bg-blue-600`} onClick={findCompleted}>
          Find completed
        </button>
        <input
          id="wd-lab6-todo-title"
          className="rounded border px-2 py-1"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="button" id="wd-lab6-create-todo" className={`${buttonClass} bg-green-600`} onClick={createTodo}>
          Create
        </button>
      </div>
      <div className="mt-1 flex gap-3 text-sm">
        <a className="text-blue-600 underline" href={TODOS_API}>GET /lab6/todos</a>
        <a className="text-blue-600 underline" href={`${TODOS_API}?completed=true`}>GET /lab6/todos?completed=true</a>
      </div>
      {error && <p className="mt-2 text-red-600">{error}</p>}
      <ul id="wd-lab6-todo-list" className="mt-2 max-w-xl">
        {todos.map((todo) => (
          <li key={todo._id} className="flex items-center gap-2 border-b py-1">
            <input type="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo)} />
            <input
              className={"flex-1 rounded border px-2 py-0.5 " + (todo.completed ? "line-through" : "")}
              value={todo.title}
              onChange={(e) => renameTodo(todo, e.target.value)}
              onBlur={() => saveTodo(todo)}
            />
            <button type="button" className={`${buttonClass} bg-red-600`} onClick={() => deleteTodo(todo)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
