const { spawn } = require("node:child_process");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const commands = [
  { name: "web", file: "apps/web/dev-server.js" },
  { name: "api", file: "apps/api/src/server.js" }
];
const children = commands.map(({ name, file }) => {
  const child = spawn(process.execPath, [path.join(root, file)], { cwd: root, stdio: "inherit", env: process.env });
  child.on("exit", (code) => {
    if (code && code !== 0) console.error(`[${name}] exited with code ${code}`);
  });
  return child;
});
function stop() {
  for (const child of children) if (!child.killed) child.kill("SIGTERM");
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
