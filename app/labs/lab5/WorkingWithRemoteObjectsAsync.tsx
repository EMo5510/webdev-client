"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function WorkingWithRemoteObjectsAsync() {
  const [assignment, setAssignment] = useState({
    id: 0,
    title: "",
    description: "",
    due: "",
    completed: false,
    score: 0,
  });
  const updateTitle = async () => {
    setAssignment(await client.updateTitle(assignment.title));
  };
  useEffect(() => {
    client.fetchAssignment().then((data) => setAssignment(data));
  }, []);
  return (
    <div id="wd-remote-objects-async" className="py-6">
      <h4 className="mb-4 text-xl font-bold">
        Working with Objects Asynchronously
      </h4>
      <h5 className="mb-2 text-lg font-semibold">Assignment</h5>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <input
          id="wd-assignment-title-async"
          className="w-60 rounded border border-neutral-300 px-2 py-1"
          value={assignment.title}
          onChange={(e) =>
            setAssignment({ ...assignment, title: e.target.value })
          }
        />
        <button
          type="button"
          id="wd-update-title"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          onClick={updateTitle}
        >
          Update Title
        </button>
      </div>
      <pre className="rounded bg-neutral-100 p-2 text-sm">
        {JSON.stringify(assignment, null, 2)}
      </pre>
      <hr className="mt-6" />
    </div>
  );
}
