"use client";

import { useState } from "react";
import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const STATUS_URL = `${HTTP_SERVER}/lab6/status`;

type Status = {
  mongo: boolean;
  state: string;
  database?: string;
  connectionString: string;
  note: string;
};

export default function Connection() {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState("");

  const readStatus = async () => {
    setError("");
    try {
      const { data } = await axios.get(STATUS_URL);
      setStatus(data);
    } catch {
      setStatus(null);
      setError(`Could not reach ${STATUS_URL}`);
    }
  };

  return (
    <div id="wd-lab6-connection">
      <h3 className="text-xl font-semibold">MongoDB connection</h3>
      <p>
        Students set <code>DATABASE_CONNECTION_STRING</code> on Express. This
        demo checks the server&apos;s database connection status.
      </p>
      <button
        type="button"
        id="wd-lab6-read-status"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
        onClick={readStatus}
      >
        Read connection status
      </button>{" "}
      <a id="wd-lab6-status-link" className="text-blue-600 underline" href={STATUS_URL}>
        {STATUS_URL}
      </a>
      {!status && !error && <p className="mt-2">Click to read the connection status.</p>}
      {error && <p className="mt-2 text-red-600">{error}</p>}
      {status && (
        <div id="wd-lab6-status" className="mt-2">
          <p>
            <span className={status.mongo ? "text-green-700" : "text-red-600"}>
              {status.mongo ? "Connected" : "Not connected"}
            </span>{" "}
            ({status.state}
            {status.database ? `, database "${status.database}"` : ""}).{" "}
            {status.note}
          </p>
          <pre className="mt-1 rounded bg-neutral-100 p-2 text-sm">
            {JSON.stringify(status, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
