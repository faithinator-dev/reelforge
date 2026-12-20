(() => {
  const STORAGE_KEY = "reelforge.projects.v1";
  const $ = (selector) => document.querySelector(selector);
  const form = $("#new-project-form");
  const topicInput = $("#topic-input");
  const projectList = $("#project-list");
  const dialog = $("#brief-dialog");
  let activeBrief = null;
  let selectedProject = null;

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
    renderAllProjects();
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
        <button class="row-more" data-copy="${safeText(project.id)}" aria-label="Copy project brief">↗</button><button class="project-open-editor" data-open-editor="${safeText(project.id)}" type="button">Edit ↗</button>
      </article>`).join("");
    projectList.querySelectorAll("[data-copy]").forEach((button) => button.addEventListener("click", () => {
      const chosen = readProjects().find((item) => item.id === button.dataset.copy);
      if (chosen) copyText(JSON.stringify(chosen, null, 2), "Project brief copied");
    }));
    projectList.querySelectorAll("[data-open-editor]").forEach((button) => button.addEventListener("click", () => {
      selectedProject = readProjects().find((item) => item.id === button.dataset.openEditor) || null;
      switchView("editor", "Video editor");
    }));
  }

  function renderAllProjects(query = "") {
    const root=$("#all-projects-grid");if(!root)return;
    const projects=readProjects();
    const filtered=projects.filter(project=>String(project.topic||"").toLowerCase().includes(query.toLowerCase()));
    $("#all-projects-count").textContent=`${filtered.length} / ${projects.length} PROJECTS`;
    if(!filtered.length){root.innerHTML=`<div class="panel projects-empty"><strong>${projects.length?"No projects match that search.":"Your project library is empty."}</strong><p>${projects.length?"Try another project name.":"Create a project from Home or start with the AI co-editor."}</p><button class="secondary-button" type="button" data-project-ai>Start with AI ↗</button></div>`;return;}
    root.innerHTML=filtered.map(project=>`<article class="project-library-card"><div class="project-library-art">RF</div><div class="project-library-copy"><strong>${safeText(project.topic)}</strong><p>${safeText(project.contentType||"general")} · ${safeText(project.styleLabel||"Custom")} · ${safeText(project.duration||"—")} sec</p><p>Updated ${formatDate(project.createdAt)}</p><div class="project-library-actions"><button type="button" data-project-open="${safeText(project.id)}">Open in studio ↗</button><button type="button" data-project-duplicate="${safeText(project.id)}">Duplicate</button></div></div></article>`).join("");
  }


  function buildBrief(topic, style, duration, format, contentType = "general") {
    const styleLabels = { "neon-cut": "Neon cut", cinematic: "Cinematic", editorial: "Editorial" };
    const safeTopic = topic.trim();
    return {
      id: `rf_${Date.now().toString(36)}`,
      topic: safeTopic,
      style,
      styleLabel: styleLabels[style] || "Neon cut",
      duration: Number(duration),
      format,
      contentType,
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
    const brief = buildBrief(topic, $("#style-select").value, $("#duration-select").value, $("#format-select").value, $("#content-type-select")?.value || "general");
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
  const aiPrompt=$("#ai-prompt");
  aiPrompt?.addEventListener("input",()=>$("#ai-prompt-count").textContent=`${aiPrompt.value.length} / 2000`);
  document.querySelectorAll("[data-ai-prompt]").forEach(button=>button.addEventListener("click",()=>{
    if(!aiPrompt)return;aiPrompt.value=button.dataset.aiPrompt;aiPrompt.dispatchEvent(new Event("input"));aiPrompt.focus();
  }));
  $("#ai-prepare-brief")?.addEventListener("click",()=>{
    const prompt=aiPrompt?.value.trim();if(!prompt){showToast("Describe the video or editing task first.","info");aiPrompt?.focus();return;}
    const brief=buildBrief(prompt.slice(0,180),"cinematic",60,"16:9","general");
    brief.aiPrompt=prompt;brief.aiStatus="provider-required";brief.status="ai-brief-draft";
    const projects=readProjects();projects.unshift(brief);
    try{saveProjects(projects);}catch{showToast("Could not save this brief. Browser storage may be full.","error");return;}
    selectedProject=brief;showToast("Project brief saved. Connect an AI provider in Settings to generate an AI edit plan.","info");
    document.querySelectorAll(".nav-item").forEach(item=>item.classList.toggle("active",item.dataset.view==="editor"));
    switchView("editor","Studio");
  });
  const settingsKey="reelforge.studio.settings.v1";
  const readStudioSettings=()=>{try{return JSON.parse(localStorage.getItem(settingsKey)||"{}");}catch{return {};}};
  const studioSettings=readStudioSettings();
  if($("#ai-provider-select"))$("#ai-provider-select").value=studioSettings.aiProvider||"none";
  if($("#default-format"))$("#default-format").value=studioSettings.format||"9:16";
  if($("#default-quality"))$("#default-quality").value=studioSettings.quality||"1080";
  $("#ai-provider-select")?.addEventListener("change",event=>{
    const names={none:"No AI provider configured",ollama:"Ollama selected · local worker connection required",openai:"OpenAI-compatible provider selected · worker connection required",gemini:"Gemini selected · worker connection required",custom:"Custom endpoint selected · worker connection required"};
    $("#ai-provider-status").textContent=names[event.target.value]||names.none;
  });
  if($("#ai-provider-select"))$("#ai-provider-select").dispatchEvent(new Event("change"));

  $("#save-studio-settings")?.addEventListener("click",()=>{
    const value={aiProvider:$("#ai-provider-select").value,format:$("#default-format").value,quality:$("#default-quality").value};
    try{localStorage.setItem(settingsKey,JSON.stringify(value));showToast("Preferences saved on this device. Provider runtime still needs worker setup.");}
    catch{showToast("Could not save preferences in this browser.","error");}
  });
  $("#placeholder-view")?.addEventListener("click",event=>{
    if(event.target.closest("[data-open-studio]")){document.querySelector('[data-view="editor"]')?.click();return;}
    const button=event.target.closest("[data-template]");if(!button)return;
    const style=button.dataset.template;
    const styleSelect=$("#style-select");if(styleSelect)styleSelect.value=style;
    showToast(`${style==="neon-cut"?"High energy":style[0].toUpperCase()+style.slice(1)} style selected for your next brief.`);
    document.querySelector('[data-view="overview"]')?.click();
  });

  $("#copy-brief").addEventListener("click", () => activeBrief && copyText(JSON.stringify(activeBrief, null, 2), "Brief JSON copied"));
  $("#close-brief").addEventListener("click", () => dialog.close());
  $("#open-editor-from-brief").addEventListener("click", () => { selectedProject = activeBrief; dialog.close(); switchView("editor", "Video editor"); document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === "editor")); });
  $("#empty-create")?.addEventListener("click", () => topicInput.focus());

  const placeholderCopy = {
    queue: ["Render queue", "A clear view of local render jobs, progress, errors, and exports."],
    templates: ["Style presets", "Reusable visual systems for consistent short-form edits."],
    settings: ["Studio settings", "Your brand kit, export defaults, provider settings, and local worker configuration."]
  };

  function switchView(view, label) {
    const dashboard=$("#dashboard-view"), projectsView=$("#projects-view"), library=$("#library-view"), editor=$("#editor-view");
    const ai=$("#ai-view"), settings=$("#settings-view"), placeholder=$("#placeholder-view");
    dashboard.hidden=view!=="overview"; projectsView.hidden=view!=="projects";
    library.hidden=view!=="library"; editor.hidden=view!=="editor";
    ai.hidden=view!=="ai"; settings.hidden=view!=="settings";
    placeholder.hidden=!(view==="queue"||view==="templates");
    $("#current-section").textContent=label;
    if(view==="library") renderSavedAssets();
    if(view==="editor") {
      $("#editor-project-title").textContent=selectedProject?.topic||"Untitled edit";
      $("#editor-project-format").textContent=`${selectedProject?.format||"9:16"} · ${selectedProject?.format==="16:9"?"1920 × 1080":selectedProject?.format==="1:1"?"1080 × 1080":"1080 × 1920"}`;
    }
    if(view==="projects") renderAllProjects($("#project-search")?.value||"");
    if(view==="overview") window.scrollTo({top:0,behavior:"smooth"});
    if(view==="queue") {
      $("#placeholder-view").innerHTML=`<div class="eyebrow"><span class="eyebrow-line"></span> DELIVERY WORKSPACE</div><h1>Exports & <span>render queue.</span></h1><p class="welcome-sub">Track finished renders, review output files and keep delivery under your control.</p><div class="panel placeholder-panel"><span class="mini-label">LOCAL RENDER STATUS</span><strong>No render jobs have been submitted.</strong><p>Your local FFmpeg worker will appear here when the browser-to-worker connection is configured. Rendering stays on your computer; no serverless video rendering.</p><button class="secondary-button" type="button" data-open-studio>Open video studio ↗</button></div>`;
    }
    if(view==="templates") {
      $("#placeholder-view").innerHTML=`<div class="eyebrow"><span class="eyebrow-line"></span> CREATIVE STARTING POINTS</div><h1>Choose a visual <span>direction.</span></h1><p class="welcome-sub">Start with a look, then customise every title, cut and colour in the editor.</p><div class="template-grid">
        <article class="template-card"><div class="template-art">✦</div><div class="template-copy"><strong>Cinematic</strong><p>Atmospheric pacing, restrained titles and widescreen storytelling.</p><button type="button" data-template="cinematic">Use cinematic style</button></div></article>
        <article class="template-card"><div class="template-art editorial">▤</div><div class="template-copy"><strong>Editorial</strong><p>Clean typography, clear hierarchy and information-first cuts.</p><button type="button" data-template="editorial">Use editorial style</button></div></article>
        <article class="template-card"><div class="template-art cinema">⚡</div><div class="template-copy"><strong>High energy</strong><p>Fast hooks, bold captions and punchy social-first pacing.</p><button type="button" data-template="neon-cut">Use high energy</button></div></article>
      </div>`;
    }
  }


  $("#project-search")?.addEventListener("input",event=>renderAllProjects(event.target.value));
  $("#all-projects-grid")?.addEventListener("click",event=>{
    if(event.target.closest("[data-project-ai]")){document.querySelector(".nav-item[data-view=ai]")?.click();return;}
    const open=event.target.closest("[data-project-open]");
    if(open){selectedProject=readProjects().find(project=>project.id===open.dataset.projectOpen)||null;document.querySelectorAll(".nav-item").forEach(item=>item.classList.toggle("active",item.dataset.view==="editor"));switchView("editor","Studio");return;}
    const duplicate=event.target.closest("[data-project-duplicate]");
    if(duplicate){const original=readProjects().find(project=>project.id===duplicate.dataset.projectDuplicate);if(!original)return;const copy={...original,id:`rf_${Date.now().toString(36)}`,topic:`${original.topic} (copy)`,createdAt:new Date().toISOString()};const projects=readProjects();projects.unshift(copy);saveProjects(projects);showToast("Project duplicated.");}
  });
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
    const view = button.dataset.view;
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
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


  // Local editing workspace: media never leaves the browser.
  const editorState = { media: [], clips: [], selectedId: null, zoom: 100, history: [], redo: [] };
  const editorVideo = $("#editor-video");
  const editorImage = $("#editor-image");
  const previewPlaceholder = $(".preview-placeholder");
  const formatTime = (seconds) => { const value = Math.max(0, Math.floor(Number(seconds) || 0)); return `${String(Math.floor(value / 60)).padStart(2,"0")}:${String(value % 60).padStart(2,"0")}`; };
  const selectedClip = () => editorState.clips.find((clip) => clip.id === editorState.selectedId) || null;
  function snapshotTimeline() { editorState.history.push(JSON.stringify(editorState.clips)); if (editorState.history.length > 30) editorState.history.shift(); editorState.redo = []; }
  function renderMediaBin() {
    $("#editor-media-count").textContent = String(editorState.media.length);
    $("#editor-media-list").innerHTML = editorState.media.length ? editorState.media.map((item) => `<article class="media-bin-item"><div class="media-bin-thumb">${item.kind === "video" ? "▶" : item.kind === "audio" ? "♫" : "▧"}</div><div class="media-bin-copy"><strong>${safeText(item.file.name)}</strong><span>${item.kind.toUpperCase()} · ${item.duration ? formatTime(item.duration) : "LOCAL FILE"}</span></div><button class="media-bin-add" data-add-media="${item.id}" type="button" aria-label="Add to timeline">＋</button></article>`).join("") : '<div class="editor-empty-small">Import files from your device to start editing.</div>';
    $("#editor-media-list").querySelectorAll("[data-add-media]").forEach((button) => button.addEventListener("click", () => addMediaToTimeline(button.dataset.addMedia)));
  }
  function renderTimeline() {
    for (const track of ["video","text","audio"]) {
      const lane = document.querySelector(`.track-lane[data-track="${track}"]`);
      const clips = editorState.clips.filter((clip) => clip.track === track);
      lane.innerHTML = clips.length ? clips.map((clip) => `<button class="timeline-clip ${track}-clip ${clip.id === editorState.selectedId ? "selected" : ""}" data-select-clip="${clip.id}" type="button" style="width:${Math.max(100, Math.min(520, Math.max(.5, (clip.outPoint ?? clip.duration ?? 5) - (clip.inPoint || 0)) * editorState.zoom * 2.3))}px"><strong>${safeText(clip.name)}</strong><span>${formatTime(clip.duration || 5)}</span></button>`).join("") : `<div class="track-empty">${track === "video" ? "Add video or image clips here" : track === "audio" ? "Add music and narration" : "Titles and captions"}</div>`;
    }
    document.querySelectorAll("[data-select-clip]").forEach((button) => button.addEventListener("click", () => selectTimelineClip(button.dataset.selectClip)));
  }
  function selectTimelineClip(id) {
    editorState.selectedId = id;
    const clip = selectedClip();
    $("#inspector-empty").hidden = Boolean(clip);
    $("#inspector-controls").hidden = !clip;
    if (clip) {
      $("#inspector-clip-name").textContent = clip.name;
      $("#trim-start").value = String(clip.inPoint || 0);
      $("#trim-start").max = String(Math.max(0, clip.duration || 0));
      $("#trim-end").value = String(clip.outPoint ?? clip.duration ?? 0);
      $("#trim-end").max = String(Math.max(0, clip.duration || 0));
      $("#trim-start-value").textContent = `${Number($("#trim-start").value).toFixed(1)}s`;
      $("#trim-end-value").textContent = `${Number($("#trim-end").value).toFixed(1)}s`;
      $("#clip-volume").value = String(clip.volume ?? 100);
      $("#clip-volume-value").textContent = `${clip.volume ?? 100}%`;
      const media = editorState.media.find((item) => item.id === clip.mediaId);
      if (media) previewMedia(media);
      if (clip.track === "text") $("#preview-title-overlay").textContent = clip.name;
    }
    renderTimeline();
  }
  function previewMedia(item) {
    previewPlaceholder.hidden = true;
    editorVideo.hidden = true; editorImage.hidden = true;
    $("#preview-title-overlay").hidden = true;
    if (item.kind === "video") { editorVideo.src = item.url; editorVideo.hidden = false; $("#preview-resolution").textContent = "VIDEO PREVIEW"; }
    else if (item.kind === "image") { editorImage.src = item.url; editorImage.hidden = false; $("#preview-resolution").textContent = "IMAGE PREVIEW"; }
    else { previewPlaceholder.hidden = false; previewPlaceholder.querySelector("strong").textContent = item.file.name; previewPlaceholder.querySelector("p").textContent = "Audio selected · use the timeline to arrange it."; $("#preview-resolution").textContent = "AUDIO ASSET"; }
  }
  function addMediaToTimeline(id) {
    const item = editorState.media.find((entry) => entry.id === id);
    if (!item) return;
    snapshotTimeline();
    const track = item.kind === "audio" ? "audio" : "video";
    const clip = { id: `clip_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, mediaId: item.id, name: item.file.name, track, duration: item.duration || 5, inPoint: 0, outPoint: item.duration || 5, volume: 100 };
    editorState.clips.push(clip);
    editorState.selectedId = clip.id;
    renderTimeline(); selectTimelineClip(clip.id);
  }
  $("#editor-file-input").addEventListener("change", async (event) => {
    const files = [...event.target.files];
    for (const file of files) {
      const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("audio/") ? "audio" : file.type.startsWith("image/") ? "image" : null;
      if (!kind) continue;
      const item = { id: `media_${Date.now()}_${Math.random().toString(36).slice(2,7)}`, file, kind, url: URL.createObjectURL(file), duration: 0 };
      editorState.media.push(item);
      if (kind === "video" || kind === "audio") {
        const probe = document.createElement(kind);
        probe.preload = "metadata"; probe.src = item.url;
        await new Promise((resolve) => { probe.onloadedmetadata = () => { item.duration = Number.isFinite(probe.duration) ? probe.duration : 0; resolve(); }; probe.onerror = resolve; });
      }
    }
    renderMediaBin(); event.target.value = "";
    showToast(`${files.length} file(s) added to the local media bin.`);
  });
  const openFilePicker = () => $("#editor-file-input").click();
  $("#editor-import").addEventListener("click", openFilePicker);
  $("#editor-import-top").addEventListener("click", openFilePicker);
  $("#preview-play").addEventListener("click", () => {
    if (editorVideo.hidden || !editorVideo.src) return showToast("Add a video clip to preview playback.", "info");
    if (editorVideo.paused) { editorVideo.play(); $("#preview-play").textContent = "Ⅱ"; } else { editorVideo.pause(); $("#preview-play").textContent = "▶"; }
  });
  editorVideo.addEventListener("timeupdate", () => {
    $("#preview-time").textContent = `${formatTime(editorVideo.currentTime)} / ${formatTime(editorVideo.duration)}`;
    $("#preview-scrub").value = String(editorVideo.duration ? editorVideo.currentTime / editorVideo.duration * 100 : 0);
  });
  editorVideo.addEventListener("ended", () => { $("#preview-play").textContent = "▶"; });
  $("#preview-scrub").addEventListener("input", (event) => { if (editorVideo.duration) editorVideo.currentTime = editorVideo.duration * Number(event.target.value) / 100; });
  $("#preview-fit").addEventListener("click", () => $("#preview-stage").classList.toggle("preview-fit"));
  $("#trim-start").addEventListener("input", (event) => {
    const clip = selectedClip(); if (!clip) return;
    clip.inPoint = Math.min(Number(event.target.value), Number($("#trim-end").value) - .1);
    event.target.value = String(clip.inPoint); $("#trim-start-value").textContent = `${clip.inPoint.toFixed(1)}s`;
    if (editorVideo.src) editorVideo.currentTime = clip.inPoint;
  });
  $("#trim-end").addEventListener("input", (event) => {
    const clip = selectedClip(); if (!clip) return;
    clip.outPoint = Math.max(Number(event.target.value), Number($("#trim-start").value) + .1);
    event.target.value = String(clip.outPoint); $("#trim-end-value").textContent = `${clip.outPoint.toFixed(1)}s`;
  });
  $("#clip-volume").addEventListener("input", (event) => { const clip = selectedClip(); if (clip) { clip.volume = Number(event.target.value); $("#clip-volume-value").textContent = `${clip.volume}%`; editorVideo.volume = clip.volume / 100; } });
  $("#inspector-remove").addEventListener("click", () => { if (!selectedClip()) return; snapshotTimeline(); editorState.clips = editorState.clips.filter((clip) => clip.id !== editorState.selectedId); editorState.selectedId = null; $("#inspector-empty").hidden = false; $("#inspector-controls").hidden = true; renderTimeline(); });
  function addTitle() {
    const text = $("#editor-title-input").value.trim();
    if (!text) return showToast("Enter title text first.", "info");
    snapshotTimeline();
    const clip = { id: `title_${Date.now()}`, name: text, track: "text", duration: 4, inPoint: 0, outPoint: 4, volume: 100 };
    editorState.clips.push(clip); editorState.selectedId = clip.id;
    $("#preview-title-overlay").textContent = text; $("#preview-title-overlay").hidden = false;
    renderTimeline(); selectTimelineClip(clip.id);
  }
  $("#editor-add-title").addEventListener("click", addTitle);
  $("#timeline-add-title").addEventListener("click", () => { $("#editor-title-input").focus(); });
  $("#timeline-zoom-in").addEventListener("click", () => { editorState.zoom = Math.min(180, editorState.zoom + 20); $("#timeline-zoom-label").textContent = `${editorState.zoom}%`; renderTimeline(); });
  $("#timeline-zoom-out").addEventListener("click", () => { editorState.zoom = Math.max(40, editorState.zoom - 20); $("#timeline-zoom-label").textContent = `${editorState.zoom}%`; renderTimeline(); });
  $("#editor-undo").addEventListener("click", () => { if (!editorState.history.length) return; editorState.redo.push(JSON.stringify(editorState.clips)); editorState.clips = JSON.parse(editorState.history.pop()); editorState.selectedId = null; renderTimeline(); selectTimelineClip(""); });
  $("#editor-redo").addEventListener("click", () => { if (!editorState.redo.length) return; editorState.history.push(JSON.stringify(editorState.clips)); editorState.clips = JSON.parse(editorState.redo.pop()); renderTimeline(); });
  document.querySelectorAll("[data-editor-tool]").forEach((button) => button.addEventListener("click", () => {
    document.querySelectorAll("[data-editor-tool]").forEach((tool) => tool.classList.toggle("active", tool === button));
    if (button.dataset.editorTool === "text") $("#editor-title-input").focus();
    if (button.dataset.editorTool === "split") {
      const clip = selectedClip();
      if (!clip || clip.track === "text") return showToast("Select a video or audio clip to split.", "info");
      const start = Number(clip.inPoint || 0), end = Number(clip.outPoint ?? clip.duration ?? 0), middle = (start + end) / 2;
      if (end - start < .4) return showToast("This clip is too short to split again.", "info");
      snapshotTimeline();
      const second = { ...clip, id: `clip_${Date.now()}_split`, name: `${clip.name} · Part 2`, inPoint: middle, outPoint: end };
      clip.outPoint = middle;
      editorState.clips.splice(editorState.clips.indexOf(clip) + 1, 0, second);
      editorState.selectedId = second.id;
      renderTimeline(); selectTimelineClip(second.id);
      showToast("Clip split into two timeline segments.");
    }
  }));
  renderMediaBin(); renderTimeline();

  const day = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date()).toUpperCase();
  $("#today-label").textContent = `SESSION · ${day}`;
  renderProjects();
})();
