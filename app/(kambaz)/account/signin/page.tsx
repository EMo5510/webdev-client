"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();
  const signin = async () => {
    const user = await client.signin(credentials);
    if (!user) return;
    setCurrentUser(user);
    router.push("/dashboard");
  };
  return (
    <div id="wd-signin-screen">
      <h3>Sign in</h3>
      <div className="ms-auto mt-1 flex shrink-0 items-start gap-3">
        <input
          placeholder="username"
          id="wd-username"
          value={credentials.username}
          onChange={(e) =>
            setCredentials({ ...credentials, username: e.target.value })
          }
        />
      </div>
      <div>
        <input
          placeholder="password"
          type="password"
          id="wd-password"
          value={credentials.password}
          onChange={(e) =>
            setCredentials({ ...credentials, password: e.target.value })
          }
        />
      </div>
      <div className="ms-auto mt-1 flex shrink-0 items-start gap-3">
        <button type="button" onClick={signin} id="wd-signin-btn">
          Sign in
        </button>
        <Link href="/account/signup" id="wd-signup-link">
          Sign up
        </Link>
      </div>
    </div>
  );
}
