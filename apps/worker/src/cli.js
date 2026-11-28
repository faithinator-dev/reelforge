#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { renderJob } = require("./render");

async function main() {
  const [command, jobFile] = process.argv.slice(2);
  if (!command || command === "help" || command === "--help") {
    console.log("ReelForge local renderer\n\nCommands:\n  node apps/worker/src/cli.js check\n  node apps/worker/src/cli.js render <job.json>");
    return;
  }
  if (command === "check") {
    const result = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
    if (result.error || result.status !== 0) {
      console.error("FFmpeg was not found. Install FFmpeg and make sure the ffmpeg command is available on PATH.");
      process.exitCode = 1;
      return;
    }
    console.log(result.stdout.split("\n")[0]);
    const probe = spawnSync("ffprobe", ["-version"], { encoding: "utf8" });
    console.log(probe.error || probe.status !== 0 ? "ffprobe: not found (recommended for future QC checks)" : probe.stdout.split("\n")[0]);
    return;
  }
  if (command === "render") {
    if (!jobFile) throw new Error("Provide a path to a render job JSON file.");
    const absoluteJob = path.resolve(jobFile);
    const job = JSON.parse(fs.readFileSync(absoluteJob, "utf8"));
    const result = await renderJob(job, path.dirname(absoluteJob));
    console.log(`Render complete: ${result.output}`);
    return;
  }
  throw new Error(`Unknown command: ${command}`);
}

main().catch((error) => {
  console.error(`Render failed: ${error.message}`);
  process.exitCode = 1;
});
