"use client";

import { useState } from "react";

export default function WorkingWithRemoteObjects() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const [assignment, setAssignment] = useState({
    id: 1,
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10",
    completed: false,
    score: 0,
  });
  const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
  const [module, setModule] = useState({
    id: 1,
    name: "NodeJS Module",
    description: "Create a NodeJS server with ExpressJS",
    course: "Webdev",
  });
  const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;
  return (
    <div id="wd-lab5-remote-objects" className="py-6">
      <h4 className="mb-4 text-xl font-bold">Retrieving Objects</h4>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          id="wd-retrieve-assignments"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${HTTP_SERVER}/lab5/assignment`}
        >
          Get Assignment
        </a>
        <a
          id="wd-retrieve-assignment-title"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${HTTP_SERVER}/lab5/assignment/title`}
        >
          Get Title
        </a>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          id="wd-update-assignment-title"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${ASSIGNMENT_API_URL}/title/${assignment.title}`}
        >
          Update Title
        </a>
        <input
          id="wd-assignment-title"
          value={assignment.title}
          onChange={(e) =>
            setAssignment({ ...assignment, title: e.target.value })
          }
        />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          id="wd-update-assignment-score"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}
        >
          Update Score
        </a>
        <input
          id="wd-assignment-score"
          type="number"
          value={assignment.score}
          onChange={(e) =>
            setAssignment({ ...assignment, score: parseInt(e.target.value) })
          }
        />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          id="wd-update-assignment-completion"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}
        >
          Update Completed
        </a>
        <input
          id="wd-assignment-completion"
          type="checkbox"
          checked={assignment.completed}
          onChange={(e) =>
            setAssignment({ ...assignment, completed: e.target.checked })
          }
        />
      </div>
      <h5 className="mb-4 text-xl font-bold">Module</h5>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          id="wd-retrieve-modules"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${HTTP_SERVER}/lab5/module`}
        >
          Get Module
        </a>
        <a
          id="wd-retrieve-module-name"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${HTTP_SERVER}/lab5/module/name`}
        >
          Get Module Name
        </a>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          id="wd-update-module-name"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${MODULE_API_URL}/name/${module.name}`}
        >
          Update Module Name
        </a>
        <input
          id="wd-module-name"
          value={module.name}
          onChange={(e) =>
            setModule({ ...module, name: e.target.value })
          }
        />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          id="wd-update-module-description"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${MODULE_API_URL}/description/${module.description}`}
        >
          Update Module Description
        </a>
        <input
          id="wd-module-description"
          value={module.description}
          onChange={(e) =>
            setModule({ ...module, description: e.target.value })
          }
        />
      </div>
    </div>
  );
}
