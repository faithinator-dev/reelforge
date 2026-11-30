(() => {
  const STORAGE_KEY = "reelforge.projects.v1";
  const $ = (selector) => document.querySelector(selector);
  const form = $("#new-project-form");
  const topicInput = $("#topic-input");
  const projectList = $("#project-list");
  const dialog = $("#brief-dialog");
  let activeBrief = null;

  const readProjects = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };

  const saveProjects = (projects) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    renderProjects();
  };

  const formatDate = (value) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(value));
  const safeText = (value) => String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);

  function renderProjects() {
    const projects = readProjects();
    $("#project-count").textContent = String(projects.length);
    $("#recent-count").textContent = `${projects.length} TOTAL`;
    if (!projects.length) {
      projectList.innerHTML = `<div class="empty-state"><div class="empty-art"><span class="empty-play">▶</span><span class="empty-orbit orbit-one"></span><span class="empty-orbit orbit-two"></span></div><strong>No projects in the forge yet</strong><p>Your production history will appear here. Start with an idea above.</p><button class="small-outline-button" id="empty-create">＋ Create your first brief</button></div>`;
      $("#empty-create")?.addEventListener("click", () => topicInput.focus());
      return;
    }
    projectList.innerHTML = projects.slice(0, 5).map((project) => `
      <article class="project-row">
        <div class="project-thumbnail ${safeText(project.style)}"><span>RF</span><i>▶</i></div>
        <div class="project-info"><strong>${safeText(project.topic)}</strong><span>${safeText(project.styleLabel)} · ${safeText(project.duration)} sec · ${formatDate(project.createdAt)}</span></div>
        <span class="project-status">BRIEF READY</span>
        <button class="row-more" data-copy="${safeText(project.id)}" aria-label="Copy project brief">↗</button>
      </article>`).join("");
    projectList.querySelectorAll("[data-copy]").forEach((button) => button.addEventListener("click", () => {
      const chosen = readProjects().find((item) => item.id === button.dataset.copy);
      if (chosen) copyText(JSON.stringify(chosen, null, 2), "Project brief copied");
    }));
  }

  function buildBrief(topic, style, duration, format) {
    const styleLabels = { "neon-cut": "Neon cut", cinematic: "Cinematic", editorial: "Editorial" };
    const safeTopic = topic.trim();
    return {
      id: `rf_${Date.now().toString(36)}`,
      topic: safeTopic,
      style,
      styleLabel: styleLabels[style] || "Neon cut",
      duration: Number(duration),
      format,
      status: "brief-ready",
      createdAt: new Date().toISOString(),
      sourcePolicy: "owned-or-licensed-only",
      publishing: "manual-only",
      narration: { mode: "user-recorded", script: "" },
      scenes: [
        { role: "hook", targetSeconds: 4, searchTerms: [safeTopic, "close up detail"] },
        { role: "context", targetSeconds: Math.round(Number(duration) * 0.28), searchTerms: [safeTopic, "person working"] },
        { role: "main-points", targetSeconds: Math.round(Number(duration) * 0.46), searchTerms: [safeTopic, "hands on demonstration"] },
        { role: "closing", targetSeconds: Math.max(4, Math.round(Number(duration) * 0.14)), searchTerms: [safeTopic, "finished result"] }
      ],
      notes: ["Replace generic search phrases with specific visual concepts.", "Verify the license and source for every third-party asset.", "Review the full render before manually uploading it."]
    };
  }

  function showToast(message, kind = "success") {
    const node = document.createElement("div");
    node.className = `toast ${kind}`;
    node.textContent = message;
    $("#toast-region").append(node);
    window.setTimeout(() => node.remove(), 3200);
  }

  async function copyText(text, successMessage) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage);
    } catch {
      showToast("Clipboard access is unavailable in this browser.", "error");
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const topic = topicInput.value.trim();
    if (!topic) return;
    const brief = buildBrief(topic, $("#style-select").value, $("#duration-select").value, $("#format-select").value);
    const projects = readProjects();
    projects.unshift(brief);
    try {
      saveProjects(projects);
    } catch {
      showToast("Browser storage is full. Remove old projects and try again.", "error");
      return;
    }
    activeBrief = brief;
    $("#dialog-title").textContent = "Your next edit has a plan.";
    $("#brief-summary").innerHTML = `
      <div><span>PROJECT</span><strong>${safeText(brief.topic)}</strong></div>
      <div class="summary-grid"><div><span>STYLE</span><strong>${safeText(brief.styleLabel)}</strong></div><div><span>LENGTH</span><strong>${brief.duration} sec</strong></div><div><span>FORMAT</span><strong>${brief.format}</strong></div></div>
      <div class="summary-next"><span>✦</span><p><strong>Next checkpoint:</strong> add a narration script and collect owned or licensed clips. The project brief is ready to copy as JSON.</p></div>`;
    dialog.showModal();
    topicInput.value = "";
    $("#topic-count").textContent = "0/180";
  });

  topicInput.addEventListener("input", () => { $("#topic-count").textContent = `${topicInput.value.length}/180`; });
  $("#copy-brief").addEventListener("click", () => activeBrief && copyText(JSON.stringify(activeBrief, null, 2), "Brief JSON copied"));
  $("#close-brief").addEventListener("click", () => dialog.close());
  $("#empty-create")?.addEventListener("click", () => topicInput.focus());

  const placeholderCopy = {
    queue: ["Render queue", "A clear view of local render jobs, progress, errors, and exports."],
    templates: ["Style presets", "Reusable visual systems for consistent short-form edits."],
    settings: ["Studio settings", "Your brand kit, export defaults, provider settings, and local worker configuration."]
  };

  function switchView(view, label) {
    const dashboard = $("#dashboard-view");
    const library = $("#library-view");
    const placeholder = $("#placeholder-view");
    dashboard.hidden = view === "library" || (view !== "overview" && view !== "projects");
    library.hidden = view !== "library";
    placeholder.hidden = view === "library" || view === "overview" || view === "projects";
    $("#current-section").textContent = label;
    if (view === "library") renderSavedAssets();
    if (view === "projects") projectList.scrollIntoView({ behavior: "smooth", block: "center" });
    if (view === "overview") window.scrollTo({ top: 0, behavior: "smooth" });
    if (placeholderCopy[view]) {
      $("#placeholder-title").textContent = placeholderCopy[view][0];
      $("#placeholder-description").textContent = placeholderCopy[view][1];
    }
  }

  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
    const view = button.dataset.view;
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item === button));
    switchView(view, button.textContent.trim().replace(/\s+[⌘0-9]+$/, ""));
    $("#sidebar").classList.remove("open");
  }));

  const API_BASE = String(window.REELFORGE_CONFIG?.API_BASE_URL || "").replace(/\/$/, "");
  const ASSET_KEY = "reelforge.assets.v1";
  const readAssets = () => {
    try { const assets = JSON.parse(localStorage.getItem(ASSET_KEY) || "[]"); return Array.isArray(assets) ? assets : []; }
    catch { return []; }
  };
  const safeHttpsUrl = (value) => {
    try { const url = new URL(value); return url.protocol === "https:" ? url.href : ""; }
    catch { return ""; }
  };
  function renderSavedAssets() {
    const assets = readAssets();
    $("#saved-asset-count").textContent = String(assets.length);
    $("#saved-result-count").textContent = `${assets.length} SAVED`;
    if (!assets.length) {
      $("#saved-assets").innerHTML = `<div class="saved-empty">No saved candidates yet. Search for clips and save the ones that fit your edit.</div>`;
      return;
    }
    $("#saved-assets").innerHTML = assets.map((asset) => `
      <div class="saved-asset-row">
        <img src="${safeHttpsUrl(asset.thumbnail)}" alt="" loading="lazy" />
        <div class="saved-asset-copy"><strong>${safeText(asset.creator)} · ${asset.duration ? `${safeText(asset.duration)} sec` : "Image"}</strong><span>${safeText(asset.sourceUrl)}</span></div>
        <a href="${safeHttpsUrl(asset.sourceUrl)}" target="_blank" rel="noreferrer">SOURCE ↗</a>
      </div>`).join("");
  }

  function renderClipResults(videos, providerUrl, mediaType = "video") {
    if (!videos.length) {
      $("#clip-results").innerHTML = `<div class="panel clip-empty"><strong>No matching clips found</strong><p>Try a broader visual phrase or use your local footage.</p></div>`;
      return;
    }
    const savedIds = new Set(readAssets().map((asset) => `${asset.provider || "Pexels"}:${asset.id}`));
    $("#clip-results").innerHTML = videos.map((video) => {
      const thumbnail = safeHttpsUrl(video.thumbnail);
      const source = safeHttpsUrl(video.sourceUrl) || providerUrl;
      const alreadySaved = savedIds.has(`${video.provider || "Pexels"}:${video.id}`);
      return `<article class="clip-card" data-clip-id="${safeText(video.id)}">
        <img src="${thumbnail}" alt="${mediaType === "image" ? "Image" : "Video"} candidate by ${safeText(video.creator)}" loading="lazy" />
        <div class="clip-card-body"><div class="clip-card-title">${safeText(video.creator)} <span class="asset-provider">${safeText(video.provider || "Pexels")}</span></div><div class="clip-card-meta">${mediaType === "video" ? `${safeText(video.duration || "—")} sec · ` : ""}${safeText(video.width)} × ${safeText(video.height)}</div>
          <div class="clip-source"><a href="${source}" target="_blank" rel="noreferrer">View source ↗</a><button class="save-candidate ${alreadySaved ? "saved" : ""}" data-save="${safeText(video.id)}" ${alreadySaved ? "disabled" : ""}>${alreadySaved ? "✓ Saved" : "+ Save"}</button></div></div>
      </article>`;
    }).join("");
    $("#clip-results").querySelectorAll("[data-save]").forEach((button) => button.addEventListener("click", () => {
      const video = videos.find((item) => String(item.id) === button.dataset.save);
      if (!video) return;
      const assets = readAssets();
      if (assets.some((item) => String(item.id) === String(video.id) && item.provider === (video.provider || "Pexels"))) return;
      assets.unshift({
        id: String(video.id), provider: video.provider || "Pexels", creator: video.creator, creatorUrl: video.creatorUrl,
        sourceUrl: video.sourceUrl, thumbnail: video.thumbnail, duration: video.duration,
        licenseName: video.provider === "Pixabay" ? "Pixabay Content License — verify current terms before use" : "Pexels License — verify current terms before use", licenseUrl: video.provider === "Pixabay" ? "https://pixabay.com/service/license-summary/" : "https://www.pexels.com/license/",
        savedAt: new Date().toISOString(), downloadUrl: video.downloadUrl || null
      });
      try { localStorage.setItem(ASSET_KEY, JSON.stringify(assets)); }
      catch { showToast("Browser storage is full; candidate was not saved.", "error"); return; }
      button.textContent = "✓ Saved";
      button.classList.add("saved");
      button.disabled = true;
      renderSavedAssets();
      showToast("Source reference saved. Open Pixabay to download the original before adding it to a project.");
    }));
  }

  $("#clip-search-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = $("#clip-query").value.trim();
    if (query.length < 2) return;
    const submit = $("#clip-search-form button[type=submit]");
    submit.disabled = true;
    submit.textContent = "Searching…";
    $("#clip-result-count").textContent = "SEARCHING";
    $("#clip-results").innerHTML = `<div class="panel clip-empty"><strong>Looking for suitable footage…</strong><p>Searching the connected stock provider.</p></div>`;
    try {
      if (!API_BASE) throw new Error("Configure the API_BASE_URL in apps/web/config.js first.");
      const mediaType = $("#media-type").value;
      const params = new URLSearchParams({ q: query, orientation: $("#clip-orientation").value, per_page: "9", type: mediaType });
      const endpoint = mediaType === "image" ? "/api/pixabay/search" : "/api/clips/search";
      const response = await fetch(`${API_BASE}${endpoint}?${params.toString()}`, { signal: AbortSignal.timeout(15000) });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || "Media search is unavailable.");
      renderClipResults(data.videos || data.images || [], data.providerUrl || "https://pixabay.com/", mediaType);
      $("#clip-result-count").textContent = `${data.totalResults || (data.videos || data.images || []).length} MATCHES`;
    } catch (error) {
      const message = error?.message || "Clip search failed.";
      $("#clip-results").innerHTML = `<div class="panel clip-empty"><strong>${safeText(message)}</strong><p>Clip search is optional. You can continue with footage you own or have permission to use.</p></div>`;
      $("#clip-result-count").textContent = "PROVIDER UNAVAILABLE";
      showToast(message, "info");
    } finally {
      submit.disabled = false;
      submit.innerHTML = "Search clips <span>↗</span>";
    }
  });

  async function checkApiHealth() {
    if (!API_BASE) return;
    try {
      const response = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(4000) });
      const data = await response.json();
      if (data.ok && (data.features?.pexelsSearch || data.features?.pixabaySearch)) {
        const providers = [data.features?.pexelsSearch && "Pexels", data.features?.pixabaySearch && "Pixabay"].filter(Boolean).join(" + ");
        $("#clip-api-status").textContent = `${providers} media search configured`;
        $("#clip-api-badge").textContent = "READY";
        $("#clip-api-badge").classList.remove("muted-state");
      }
    } catch { /* API health is informational; the local workspace remains available. */ }
  }
  checkApiHealth();

  $("#mobile-menu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $("#theme-toggle").addEventListener("click", () => {
    document.body.classList.toggle("soft-contrast");
    localStorage.setItem("reelforge.softContrast", document.body.classList.contains("soft-contrast") ? "1" : "0");
  });
  if (localStorage.getItem("reelforge.softContrast") === "1") document.body.classList.add("soft-contrast");

  const day = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date()).toUpperCase();
  $("#today-label").textContent = `SESSION · ${day}`;
  renderProjects();
})();
