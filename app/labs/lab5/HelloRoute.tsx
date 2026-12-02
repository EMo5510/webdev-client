"use client";
import * as client from "./client";
import { useEffect, useState } from "react";

export default function HelloRoute() {
  const [hello, setHello] = useState<{ message?: string }>({});
  useEffect(() => {
    client.fetchHello().then(setHello);
  }, []);
  return (
    <div id="wd-hello-route" className="py-6">
      <p>
        Response: <b>{hello.message}</b>
      </p>
      <hr className="mt-6" />
    </div>
  );
}
