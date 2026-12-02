"use client";
import * as client from "./client";
import { useState } from "react";

export default function CalculatorNextWebApiClient() {
  const [result, setResult] = useState<number | null>(null);
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  const [operation, setOperation] = useState("add");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const calculate = async () => {
    try {
      const data = await client.fetchCalculator(a, b, operation);
      setResult(data.result);
      setErrorMessage(null);
    } catch (error) {
      setResult(null);
      setErrorMessage((error as Error).message);
    }
  };
  return (
    <div id="wd-calculator-route" className="py-6">
      <h4 className="mb-4 text-xl font-bold">Calculator (Next.js Web API)</h4>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        A:
        <input
          id="wd-calculator-a"
          type="number"
          className="w-32 rounded border border-neutral-300 px-2 py-1"
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        B:
        <input
          id="wd-calculator-b"
          type="number"
          className="w-32 rounded border border-neutral-300 px-2 py-1"
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        Operation:
        <select
          id="wd-calculator-operation"
          className="rounded border border-neutral-300 px-2 py-1"
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
        >
          <option value="add">+</option>
          <option value="subtract">−</option>
          <option value="multiply">×</option>
          <option value="divide">÷</option>
        </select>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          id="wd-calculator-calculate"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          onClick={calculate}
        >
          Calculate
        </button>
      </div>
      {result !== null && (
        <p id="wd-calculator-result">
          Result: <b>{result}</b>
        </p>
      )}
      {errorMessage && (
        <p
          id="wd-calculator-error"
          className="rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}
      <hr className="mt-6" />
    </div>
  );
}
