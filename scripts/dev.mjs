import { spawn } from "node:child_process";
import { resolve } from "node:path";

const api = spawn(process.execPath, ["apps/api/server.mjs"], { stdio: "inherit" });
const web = spawn(
  process.execPath,
  [resolve("node_modules/vite/bin/vite.js"), "--host", "127.0.0.1"],
  { cwd: resolve("apps/web"), stdio: "inherit", windowsHide: true },
);

function stopChildren() {
  api.kill();
  web.kill();
}

process.on("SIGINT", stopChildren);
process.on("SIGTERM", stopChildren);

api.on("exit", (code) => {
  if (code && code !== 0) process.exitCode = code;
});

web.on("exit", (code) => {
  if (code && code !== 0) process.exitCode = code;
});
