"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("STUDENT");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const signup = async () => {
    try {
      const current = await client.signup({ username, password, role });
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErrorMessage(error.response?.data.message ?? "Sign up failed");
      }
    }
  };

  return (
    <div id="wd-signup-screen">
      <h3>Sign up</h3>
      {errorMessage && (
        <p id="wd-signup-error" className="text-red-700">
          {errorMessage}
        </p>
      )}
      <div className="ms-auto mt-1 flex items-start gap-3">
        <input
          id="wd-username"
          placeholder="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>
      <div>
        <input
          id="wd-password"
          placeholder="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div className="ms-auto mt-1 flex items-start gap-3">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          id="wd-role"
          className="mb-2 rounded border px-1 py-1"
        >
          <option value="FACULTY">Faculty</option>
          <option value="STUDENT">Student</option>
        </select>
      </div>
      <div className="ms-auto mt-1 flex shrink-0 items-start gap-3">
        <button type="button" onClick={signup} id="wd-signup-btn">
          Sign up
        </button>{" "}
        <Link href="/account/signin" id="wd-signin-link">
          Sign in
        </Link>
      </div>
    </div>
  );
}
