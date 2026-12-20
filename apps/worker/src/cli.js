#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { renderJob } = require("./render");

function runCommand(command, args) {
  return spawnSync(command, args, {
    encoding: "utf8",
    windowsHide: true,
    timeout: 5000
  });
}

function printToolStatus(name, command, args, required = false) {
  const result = runCommand(command, args);
  const available = !result.error && result.status === 0;
  const version = available
    ? (result.stdout || result.stderr).split("\n")[0].trim()
    : "";

  console.log(
    `${available ? "✓" : required ? "✗" : "○"} ${name}: ${available ? version : "not installed"}`
  );

  return available;
}

function checkEngines() {
  console.log("ReelForge local engine check\n");

  const hasFfmpeg = printToolStatus("FFmpeg", "ffmpeg", ["-version"], true);
  const hasFfprobe = printToolStatus("FFprobe", "ffprobe", ["-version"], true);
  printToolStatus("Python", "python", ["--version"]);
  printToolStatus("Ollama", "ollama", ["--version"]);

  const whisper = runCommand("python", [
    "-c",
    "import faster_whisper; print('faster-whisper is ready')"
  ]);
  const hasWhisper = !whisper.error && whisper.status === 0;

  console.log(
    `${hasWhisper ? "✓" : "○"} Whisper: ${hasWhisper ? "faster-whisper is ready" : "faster-whisper not installed"}`
  );

  console.log("\nRequired for local video rendering: FFmpeg and FFprobe.");
  console.log("Optional AI tools can be installed later; ReelForge still opens without them.");

  if (!hasFfmpeg || !hasFfprobe) {
    console.log("\nInstall FFmpeg and add its bin folder to your PATH.");
    process.exitCode = 1;
  }
}

async function main() {
  const [command, jobFile] = process.argv.slice(2);

  if (!command || command === "help" || command === "--help") {
    console.log(
      "ReelForge local tools\n\nCommands:\n  node apps/worker/src/cli.js check\n  node apps/worker/src/cli.js transcribe <video-or-audio> [transcript.json]\n  node apps/worker/src/cli.js render <job.json>"
    );
    return;
  }

  if (command === "check") {
    checkEngines();
    return;
  }

  if (command === "transcribe") {
    const inputFile = process.argv[3];

    if (!inputFile) {
      throw new Error("Provide a video or audio file to transcribe.");
    }

    const absoluteInput = path.resolve(inputFile);
    const outputFile = path.resolve(
      process.argv[4] || path.join(path.dirname(absoluteInput), "transcript.json")
    );
    const script = path.resolve(__dirname, "../python/transcribe.py");
    const result = spawnSync("python", [script, absoluteInput, outputFile], {
      stdio: "inherit",
      windowsHide: true
    });

    if (result.error) {
      throw new Error(`Unable to start Python: ${result.error.message}`);
    }

    if (result.status !== 0) {
      throw new Error("Transcription did not complete. Check the Python message above.");
    }

    return;
  }

  if (command === "render") {
    if (!jobFile) {
      throw new Error("Provide a path to a render job JSON file.");
    }

    const absoluteJob = path.resolve(jobFile);
    const job = JSON.parse(fs.readFileSync(absoluteJob, "utf8"));
    const result = await renderJob(job, path.dirname(absoluteJob));

    console.log(`Render complete: ${result.output}`);
    return;
  }

  throw new Error(`Unknown command: ${command}`);
}

main().catch((error) => {
  console.error(`ReelForge error: ${error.message}`);
  process.exitCode = 1;
});
