"use client";

import { useState } from "react";

export default function QueryParameters() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div id="wd-query-parameters" className="py-6">
      <h4 className="mb-4 text-xl font-bold">Query Parameters</h4>
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          className="w-40 rounded-md border border-neutral-300 px-2 py-1"
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <input
          type="number"
          className="w-40 rounded-md border border-neutral-300 px-2 py-1"
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          id="wd-query-parameter-add"
          className="rounded-md bg-blue-600 px-2 py-2 text-white underline"
          href={`${HTTP_SERVER}/lab5/calculator?operation=add&a=${a}&b=${b}`}
        >
          Add {a} + {b}
        </a>
        <a
          id="wd-query-parameter-subtract"
          className="rounded-md bg-red-600 px-2 py-2 text-white underline"
          href={`${HTTP_SERVER}/lab5/calculator?operation=subtract&a=${a}&b=${b}`}
        >
          Subtract {a} - {b}
        </a>
        <a
          id="wd-query-parameter-multiply"
          className="rounded-md bg-green-700 px-2 py-2 text-white underline"
          href={`${HTTP_SERVER}/lab5/calculator?operation=multiply&a=${a}&b=${b}`}
        >
          Multiply {a} × {b}
        </a>
        <a
          id="wd-query-parameter-divide"
          className="rounded-md bg-yellow-600 px-2 py-2 text-white underline"
          href={`${HTTP_SERVER}/lab5/calculator?operation=divide&a=${a}&b=${b}`}
        >
          Divide {a} ÷ {b}
        </a>
      </div>
    </div>
  );
}
