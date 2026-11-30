// Set API_BASE_URL to your separately deployed API project when deploying.
// Example: window.REELFORGE_CONFIG = { API_BASE_URL: "https://your-api.vercel.app" };
window.REELFORGE_CONFIG = window.REELFORGE_CONFIG || {
  API_BASE_URL: window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" ? "http://localhost:4100" : "https://reelforge-api-faithinators-projects.vercel.app"
};

// Load the optional Unsplash photo-library enhancement without changing the core app shell.
document.addEventListener("DOMContentLoaded", () => {
  const script = document.createElement("script");
  script.src = "/unsplash.js";
  script.defer = true;
  document.body.appendChild(script);
}, { once: true });
