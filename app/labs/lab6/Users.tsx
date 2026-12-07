"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const USERS_API = `${HTTP_SERVER}/api/users`;

type User = {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const findUsers = (r: string, n: string) => {
    const params: Record<string, string> = {};
    if (r) params.role = r;
    if (n) params.name = n;
    return axios.get(USERS_API, { params }).then(({ data }) => data as User[]);
  };

  useEffect(() => {
    findUsers(role, name)
      .then((data) => {
        setUsers(data);
        setError("");
      })
      .catch(() => setError(`Could not load ${USERS_API}`));
  }, [role, name]);

  const createUser = async () => {
    const stamp = Date.now();
    try {
      await axios.post(USERS_API, {
        username: `user${stamp}`,
        password: "password123",
        firstName: "New",
        lastName: `User ${stamp % 1000}`,
        email: `user${stamp}@example.com`,
        role: role || "STUDENT",
      });
      setUsers(await findUsers(role, name));
    } catch {
      setError("Could not create user");
    }
  };

  return (
    <div id="wd-lab6-users">
      <h3 className="text-xl font-semibold">Users</h3>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          id="wd-lab6-create-user"
          className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          onClick={createUser}
        >
          + Users
        </button>
        <select
          id="wd-lab6-filter-role"
          className="rounded border px-2 py-1"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
        <input
          id="wd-lab6-filter-name"
          className="rounded border px-2 py-1"
          placeholder="Search people"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <a className="text-sm text-blue-600 underline" href={USERS_API}>
          GET /api/users
        </a>
      </div>
      {error && <p className="mt-2 text-red-600">{error}</p>}
      <table id="wd-lab6-users-table" className="mt-2 w-full max-w-2xl border-collapse text-left">
        <thead>
          <tr className="border-b">
            <th className="py-1">Name</th>
            <th className="py-1">Role</th>
            <th className="py-1">Email</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="border-b">
              <td className="py-1">
                <a className="text-blue-600 underline" href={`${USERS_API}/${user._id}`}>
                  {user.firstName} {user.lastName}
                </a>
              </td>
              <td className="py-1">{user.role}</td>
              <td className="py-1">{user.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
