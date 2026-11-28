const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

function assEscape(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/{/g, "\\{").replace(/}/g, "\\}").replace(/\r?\n/g, "\\N");
}
function assTime(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const whole = Math.floor(safe % 60);
  const centiseconds = Math.floor((safe - Math.floor(safe)) * 100);
  return `${hours}:${String(minutes).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}
function makeAss(captions, width, height) {
  const header = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${width}\nPlayResY: ${height}\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,Arial,52,&H00FFFFFF,&H0000FFFF,&H00101018,&H88000000,1,0,0,0,100,100,0,0,1,3,1,2,70,70,190,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  const lines = (captions || []).map((caption) => `Dialogue: 0,${assTime(caption.start)},${assTime(caption.end)},Default,,0,0,0,,${assEscape(caption.text)}`);
  return header + lines.join("\n") + "\n";
}

function runFfmpeg(args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", args, { cwd, stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (chunk) => { stderr = (stderr + chunk.toString()).slice(-10000); });
    child.on("error", (error) => reject(new Error(`Unable to start FFmpeg: ${error.message}`)));
    child.on("close", (code) => code === 0 ? resolve() : reject(new Error(`FFmpeg exited with code ${code}. ${stderr.slice(-1800)}`)));
  });
}

async function renderJob(job, jobDirectory) {
  if (!job || !Array.isArray(job.clips) || job.clips.length === 0) throw new Error("A render job must contain at least one clip.");
  const width = Number(job.width) || 1080;
  const height = Number(job.height) || 1920;
  const fps = Number(job.fps) || 30;
  if (width < 240 || height < 240 || width > 3840 || height > 3840) throw new Error("Output dimensions are outside the supported range.");
  if (job.clips.length > 20) throw new Error("A single render is limited to 20 clips in this starter version.");

  const inputs = [];
  const args = ["-hide_banner", "-y"];
  for (const clip of job.clips) {
    if (!clip || typeof clip.path !== "string") throw new Error("Each clip needs a local file path.");
    const clipPath = path.resolve(jobDirectory, clip.path);
    if (!clipPath.startsWith(path.resolve(jobDirectory) + path.sep) && clipPath !== path.resolve(jobDirectory)) throw new Error("Clip paths must remain inside the job directory.");
    if (!fs.existsSync(clipPath)) throw new Error(`Clip not found: ${clip.path}`);
    const start = Math.max(0, Number(clip.start) || 0);
    const duration = Math.max(0.5, Math.min(120, Number(clip.duration) || 5));
    args.push("-ss", String(start), "-t", String(duration), "-i", clipPath);
    inputs.push({ start, duration });
  }

  const narrationIndex = inputs.length;
  let narrationPath = null;
  if (job.narration) {
    narrationPath = path.resolve(jobDirectory, job.narration);
    if (!narrationPath.startsWith(path.resolve(jobDirectory) + path.sep) || !fs.existsSync(narrationPath)) throw new Error("Narration must be an existing file inside the job directory.");
    args.push("-i", narrationPath);
  }
  const musicIndex = narrationIndex + (narrationPath ? 1 : 0);
  let musicPath = null;
  if (job.music) {
    musicPath = path.resolve(jobDirectory, job.music);
    if (!musicPath.startsWith(path.resolve(jobDirectory) + path.sep) || !fs.existsSync(musicPath)) throw new Error("Music must be an existing file inside the job directory.");
    args.push("-i", musicPath);
  }

  const filters = [];
  const totalDuration = inputs.reduce((sum, input) => sum + input.duration, 0);
  const videoLabels = inputs.map((_, index) => {
    const label = `v${index}`;
    filters.push(`[${index}:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},fps=${fps},setsar=1,format=yuv420p[${label}]`);
    return `[${label}]`;
  });
  filters.push(`${videoLabels.join("")}concat=n=${inputs.length}:v=1:a=0[vbase]`);

  let finalVideo = "vbase";
  const captions = Array.isArray(job.captions) ? job.captions : [];
  if (captions.length) {
    const captionsPath = path.join(jobDirectory, ".reelforge-captions.ass");
    fs.writeFileSync(captionsPath, makeAss(captions, width, height), "utf8");
    filters.push(`[vbase]subtitles=.reelforge-captions.ass[vcaptioned]`);
    finalVideo = "vcaptioned";
  }

  const audioLabels = [];
  if (narrationPath) {
    filters.push(`[${narrationIndex}:a]aresample=48000,volume=1.0[voice]`);
    audioLabels.push("[voice]");
  }
  if (musicPath) {
    filters.push(`[${musicIndex}:a]aresample=48000,volume=${Math.max(0, Math.min(0.35, Number(job.musicVolume) || 0.12))}[music]`);
    audioLabels.push("[music]");
  }
  if (audioLabels.length === 2) filters.push(`${audioLabels.join("")}amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.95[aout]`);
  else if (audioLabels.length === 1) filters.push(`${audioLabels[0]}alimiter=limit=0.95[aout]`);

  const output = path.resolve(jobDirectory, job.output || "output/reelforge-export.mp4");
  if (!output.startsWith(path.resolve(jobDirectory) + path.sep)) throw new Error("Output must be inside the job directory.");
  fs.mkdirSync(path.dirname(output), { recursive: true });
  args.push("-filter_complex", filters.join(";"), "-map", `[${finalVideo}]`);
  if (audioLabels.length) args.push("-map", "[aout]");
  args.push("-c:v", "libx264", "-preset", "veryfast", "-crf", String(Math.max(18, Math.min(30, Number(job.crf) || 23))), "-pix_fmt", "yuv420p", "-r", String(fps), "-movflags", "+faststart");
  if (audioLabels.length) args.push("-c:a", "aac", "-b:a", "192k");
  else args.push("-an");
  args.push("-t", totalDuration.toFixed(3), output);
  await runFfmpeg(args, jobDirectory);
  return { output, width, height, fps, clips: inputs.length };
}

module.exports = { renderJob, makeAss, assTime };
