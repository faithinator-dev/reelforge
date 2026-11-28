(() => {
  const API_BASE = String(window.REELFORGE_CONFIG?.API_BASE_URL || "").replace(/\/$/, "");
  const STORAGE_KEY = "reelforge.assets.v1";
  const $ = (selector) => document.querySelector(selector);
  const safeText = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
  const safeUrl = (value) => {
    try { const url = new URL(value); return url.protocol === "https:" ? url.href : ""; }
    catch { return ""; }
  };
  const readAssets = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  };
  const notify = (message, kind = "success") => {
    const region = $("#toast-region");
    if (!region) return;
    const node = document.createElement("div");
    node.className = `toast ${kind}`;
    node.textContent = message;
    region.append(node);
    window.setTimeout(() => node.remove(), 3200);
  };

  function mount() {
    const library = $("#library-view");
    if (!library || $("#unsplash-panel")) return;
    const section = document.createElement("section");
    section.id = "unsplash-panel";
    section.className = "unsplash-panel";
    section.innerHTML = `
      <div class="section-row unsplash-title-row">
        <div><div class="section-overline">PHOTO DISCOVERY</div><h2>Find photos for your edit</h2></div>
        <span class="unsplash-brand">UNSPLASH</span>
      </div>
      <form id="unsplash-search-form" class="unsplash-search-form">
        <label for="unsplash-query">DESCRIBE THE IMAGE YOU NEED</label>
        <div class="unsplash-search-controls">
          <input id="unsplash-query" maxlength="90" minlength="2" required placeholder="e.g. Lagos skyline at sunset" />
          <select id="unsplash-orientation" aria-label="Photo orientation">
            <option value="landscape">Landscape</option><option value="portrait">Portrait</option><option value="squarish">Square</option>
          </select>
          <button class="primary-button" type="submit">Search photos <span>↗</span></button>
        </div>
        <div class="unsplash-helper">Photos are served directly from Unsplash. Photographer credit is included with every saved asset.</div>
      </form>
      <div class="section-row unsplash-results-heading"><div><div class="section-overline">PHOTO RESULTS</div><h2>Choose your frames</h2></div><span class="subtle-count" id="unsplash-result-count">READY TO SEARCH</span></div>
      <div class="unsplash-results" id="unsplash-results"><div class="panel clip-empty"><strong>Search for a photo idea</strong><p>Find still images to use in your next edit.</p></div></div>`;
    const existing = library.querySelector(".library-grid");
    if (existing) library.insertBefore(section, existing);
    else library.prepend(section);

    $("#unsplash-search-form").addEventListener("submit", searchPhotos);
  }

  async function searchPhotos(event) {
    event.preventDefault();
    const query = $("#unsplash-query").value.trim();
    if (query.length < 2) return;
    const button = $("#unsplash-search-form button[type=submit]");
    button.disabled = true;
    button.textContent = "Searching…";
    $("#unsplash-result-count").textContent = "SEARCHING";
    $("#unsplash-results").innerHTML = '<div class="panel clip-empty"><strong>Finding photo options…</strong><p>Searching Unsplash.</p></div>';
    try {
      if (!API_BASE) throw new Error("Set API_BASE_URL in the web config first.");
      const params = new URLSearchParams({
        q: query, orientation: $("#unsplash-orientation").value, per_page: "9"
      });
      const response = await fetch(`${API_BASE}/api/photos/search?${params}`, {
        signal: AbortSignal.timeout(15000)
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || "Photo search is unavailable.");
      renderPhotos(data.photos || []);
      $("#unsplash-result-count").textContent = `${data.totalResults || (data.photos || []).length} MATCHES`;
    } catch (error) {
      const message = error?.message || "Photo search failed.";
      $("#unsplash-results").innerHTML = `<div class="panel clip-empty"><strong>${safeText(message)}</strong><p>Check that UNSPLASH_ACCESS_KEY is configured on the ReelForge API project.</p></div>`;
      $("#unsplash-result-count").textContent = "SEARCH UNAVAILABLE";
      notify(message, "error");
    } finally {
      button.disabled = false;
      button.innerHTML = 'Search photos <span>↗</span>';
    }
  }

  function renderPhotos(photos) {
    if (!photos.length) {
      $("#unsplash-results").innerHTML = '<div class="panel clip-empty"><strong>No photos found</strong><p>Try a different phrase or orientation.</p></div>';
      return;
    }
    const savedIds = new Set(readAssets().map((asset) => String(asset.id)));
    $("#unsplash-results").innerHTML = photos.map((photo) => {
      const saved = savedIds.has(`unsplash:${photo.id}`);
      return `
        <article class="unsplash-card">
          <img src="${safeUrl(photo.thumbnail)}" alt="${safeText(photo.description)}" loading="lazy" />
          <div class="unsplash-card-body">
            <p>${safeText(photo.description)}</p>
            <div class="unsplash-credit">Photo by <a href="${safeUrl(photo.creatorUrl)}" target="_blank" rel="noopener noreferrer">${safeText(photo.creator)}</a> on <a href="${safeUrl(photo.sourceUrl)}" target="_blank" rel="noopener noreferrer">Unsplash</a></div>
            <button class="save-candidate ${saved ? "saved" : ""}" data-unsplash-save="${safeText(photo.id)}" ${saved ? "disabled" : ""}>${saved ? "✓ Added to library" : "+ Add to project"}</button>
          </div>
        </article>`;
    }).join("");

    $("#unsplash-results").querySelectorAll("[data-unsplash-save]").forEach((button) => {
      button.addEventListener("click", async () => {
        const photo = photos.find((item) => item.id === button.dataset.unsplashSave);
        if (!photo) return;
        const assets = readAssets();
        if (assets.some((item) => String(item.id) === `unsplash:${photo.id}`)) return;
        button.disabled = true;
        button.textContent = "Adding…";
        try {
          const trackResponse = await fetch(`${API_BASE}/api/photos/download`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ photoId: photo.id }),
            signal: AbortSignal.timeout(12000)
          });
          const trackData = await trackResponse.json();
          if (!trackResponse.ok || !trackData.ok) throw new Error("Could not register this photo selection with Unsplash. Please try again.");
          assets.unshift({
            id: `unsplash:${photo.id}`, provider: "Unsplash", creator: photo.creator,
            creatorUrl: photo.creatorUrl, sourceUrl: photo.sourceUrl, thumbnail: photo.thumbnail,
            imageUrl: photo.imageUrl, description: photo.description, width: photo.width, height: photo.height,
            licenseName: "Unsplash API — follow API guidelines", licenseUrl: "https://unsplash.com/license",
            savedAt: new Date().toISOString()
          });
          localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
          button.textContent = "✓ Added to project";
          button.classList.add("saved");
          notify("Photo added to your media library with photographer credit.");
          const count = $("#saved-asset-count");
          if (count) count.textContent = String(assets.length);
          const savedCount = $("#saved-result-count");
          if (savedCount) savedCount.textContent = `${assets.length} SAVED`;
        } catch (error) {
          button.disabled = false;
          button.textContent = "+ Add to project";
          notify(error?.message || "Could not save this photo.", "error");
        }
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();
