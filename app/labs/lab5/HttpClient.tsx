"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HttpClient() {
  const [welcomeOnClick, setWelcomeOnClick] = useState("");
  const [welcomeOnLoad, setWelcomeOnLoad] = useState("");
  const fetchWelcomeOnClick = async () => {
    const message = await client.fetchWelcomeMessage();
    setWelcomeOnClick(message);
  };
  useEffect(() => {
    client.fetchWelcomeMessage().then((welcome) => setWelcomeOnLoad(welcome));
  }, []);
  return (
    <div id="wd-http-client" className="py-6">
      <h4 className="mb-4 text-xl font-bold">HTTP Client</h4>
      <h5 className="mb-2 text-lg font-semibold">Requesting on Click</h5>
      <button
        type="button"
        id="wd-fetch-welcome"
        className="mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        onClick={fetchWelcomeOnClick}
      >
        Fetch Welcome
      </button>
      <p>
        Response from server: <b>{welcomeOnClick}</b>
      </p>
      <h5 className="mt-4 mb-2 text-lg font-semibold">Requesting on Load</h5>
      <p>
        Response from server: <b>{welcomeOnLoad}</b>
      </p>
      <hr className="mt-6" />
    </div>
  );
}
