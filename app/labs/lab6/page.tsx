import Connection from "./Connection";
import Todos from "./Todos";
import Users from "./Users";

export default function Lab6() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  return (
    <div id="wd-lab6" className="space-y-4">
      <h2 className="text-2xl font-semibold">Lab 6</h2>
      <Connection />
      <Todos />
      <Users />
    </div>
  );
}
