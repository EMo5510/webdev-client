"use client";

import { useState } from "react";

export default function WorkingWithRemoteArrays() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const API = `${HTTP_SERVER}/lab5/todos`;
  const [todo, setTodo] = useState({
    id: "1",
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    completed: true,
  });
  return (
    <div id="wd-lab5-remote-arrays" className="py-6">
      <h4 className="mb-4 text-xl font-bold">Retrieving Arrays</h4>
      <div className="mb-2">
        <a
          id="wd-retrieve-todos"
          className="inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={API}
        >
          Get Todos
        </a>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <a
          id="wd-retrieve-todo-by-id"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${API}/${todo.id}`}
        >
          Get Todo by ID
        </a>
        <input
          id="wd-todo-id"
          className="w-24 rounded border border-neutral-300 px-2 py-1"
          value={todo.id}
          onChange={(e) => setTodo({ ...todo, id: e.target.value })}
        />
      </div>
      <div className="mb-2">
        <a
          id="wd-retrieve-completed-todos"
          className="inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${API}?completed=true`}
        >
          Get Completed Todos
        </a>
      </div>
      <div className="mb-2">
        <a
          id="wd-create-todo"
          className="inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${API}/create`}
        >
          Create Todo
        </a>
      </div>
      <div className="mb-2">
        <a
          id="wd-remove-todo"
          className="inline-block rounded bg-red-600 px-3 py-1.5 text-sm text-white"
          href={`${API}/${todo.id}/delete`}
        >
          Remove Todo with ID = {todo.id}
        </a>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <a
          id="wd-update-todo-title"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${API}/${todo.id}/title/${todo.title}`}
        >
          Update Todo
        </a>
        <input
          className="w-24 rounded border border-neutral-300 px-2 py-1"
          value={todo.id}
          onChange={(e) => setTodo({ ...todo, id: e.target.value })}
        />
        <input
          className="w-60 rounded border border-neutral-300 px-2 py-1"
          value={todo.title}
          onChange={(e) => setTodo({ ...todo, title: e.target.value })}
        />
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <a
          id="wd-update-todo-complete"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${API}/${todo.id}/completed/${todo.completed}`}
        >
          Complete Todo ID = {todo.id}
        </a>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={(e) =>
            setTodo({ ...todo, completed: e.target.checked })
          }
        />
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <a
          id="wd-update-todo-description"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${API}/${todo.id}/description/${todo.description}`}
        >
          Describe Todo ID = {todo.id}
        </a>
        <input
          className="w-60 rounded border border-neutral-300 px-2 py-1"
          value={todo.description}
          onChange={(e) => setTodo({ ...todo, description: e.target.value })}
        />
      </div>
      <hr className="mt-6" />
    </div>
  );
}
