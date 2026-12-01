"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import * as client from "./client";
import { FaTrash } from "react-icons/fa6";
import { FaPencilAlt, FaPlusCircle } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";

type Todo = {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  editing?: boolean;
};

export default function WorkingWithRemoteArraysAsync() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const removeTodo = async (todo: Todo) => {
    setTodos(await client.removeTodo(todo));
  };
  const createNewTodo = async () => {
    setTodos(await client.createNewTodo());
  };
  const postNewTodo = async () => {
    const newTodo = await client.postNewTodo({
      title: "New Posted Todo",
      completed: false,
    });
    setTodos([...todos, newTodo]);
  };
  const deleteTodo = async (todo: Todo) => {
    try {
      await client.deleteTodo(todo);
      setTodos(todos.filter((t) => t.id !== todo.id));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErrorMessage(error.response?.data.message);
      }
    }
  };
  const editTodo = (todo: Todo) => {
    setTodos(
      todos.map((t) => (t.id === todo.id ? { ...todo, editing: true } : t)),
    );
  };
  const updateTodo = async (todo: Todo) => {
    try {
      await client.updateTodo(todo);
      setTodos(todos.map((t) => (t.id === todo.id ? todo : t)));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErrorMessage(error.response?.data.message);
      }
    }
  };
  useEffect(() => {
    client.fetchTodos().then((data) => setTodos(data));
  }, []);
  return (
    <div id="wd-remote-arrays-async" className="py-6">
      <h4 className="mb-4 flex items-center gap-3 text-xl font-bold">
        Working with Arrays Asynchronously
        <FaPlusCircle
          onClick={createNewTodo}
          id="wd-create-todo"
          className="cursor-pointer text-green-600"
          title="Create todo (GET)"
        />
        <FaPlusCircle
          onClick={postNewTodo}
          id="wd-post-todo"
          className="cursor-pointer text-blue-600"
          title="Post todo (POST)"
        />
      </h4>
      {errorMessage && (
        <p
          id="wd-todo-error-message"
          className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}
      <h5 className="mb-2 text-lg font-semibold">Todos</h5>
      <ul id="wd-todos" className="w-full max-w-lg rounded border border-neutral-300">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center gap-2 border-b border-neutral-300 px-3 py-2 last:border-b-0"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={(e) =>
                updateTodo({ ...todo, completed: e.target.checked })
              }
            />
            {todo.editing ? (
              <input
                className="flex-1 rounded border border-neutral-300 px-2 py-1"
                value={todo.title}
                onChange={(e) =>
                  setTodos(
                    todos.map((t) =>
                      t.id === todo.id ? { ...todo, title: e.target.value } : t,
                    ),
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    updateTodo({ ...todo, editing: false });
                  }
                }}
              />
            ) : (
              <span
                className={`flex-1 ${todo.completed ? "line-through" : ""}`}
              >
                {todo.title}
              </span>
            )}
            <FaPencilAlt
              onClick={() => editTodo(todo)}
              className="cursor-pointer text-blue-600"
              title="Edit"
            />
            <TiDelete
              onClick={() => deleteTodo(todo)}
              id="wd-delete-todo"
              className="cursor-pointer text-2xl text-red-600"
              title="Delete (DELETE)"
            />
            <FaTrash
              onClick={() => removeTodo(todo)}
              id="wd-remove-todo"
              className="cursor-pointer text-red-600"
              title="Remove (GET)"
            />
          </li>
        ))}
      </ul>
      <hr className="mt-6" />
    </div>
  );
}
