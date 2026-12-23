(function () {
  "use strict";

  const STORAGE_KEY = "stillframe.deck.v1";
  const VALID_MOODS = new Set(["Dusk", "Lantern", "Overcast", "Static"]);

  const MOOD_PROMPTS = {
    Dusk: "dramatic dusk twilight ridge, large pale sun on horizon, cinematic monochrome film still, high contrast",
    Lantern: "moody night station building with warm glowing window, perspective lines, atmospheric cinema still",
    Overcast: "empty bus stop in soft falling rain under overcast sky, minimalist atmospheric cinema still",
    Static: "gritty analog monochrome film grain, dramatic chiaroscuro horizon silhouette, cinema storyboard still",
  };

  /* Crisp monochrome SVG storyboard scenes matching the Figma frames */
  function createMoodSvg(mood) {
    if (mood === "Lantern") {
      return `
        <svg class="frame-svg" viewBox="0 0 640 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="640" height="260" fill="#D9D9D9"/>
          <rect y="182" width="640" height="78" fill="#A8A8A8"/>
          <line x1="0" y1="205" x2="640" y2="205" stroke="#DCDCDC" stroke-width="1.5"/>
          <line x1="320" y1="182" x2="170" y2="260" stroke="#EFEFEF" stroke-width="1.5"/>
          <line x1="320" y1="182" x2="470" y2="260" stroke="#EFEFEF" stroke-width="1.5"/>
          <line x1="210" y1="234" x2="430" y2="234" stroke="#E5E5E5" stroke-width="1.5"/>
          <rect x="210" y="96" width="220" height="92" fill="#7D7D7D" stroke="#5E5E5E" stroke-width="2"/>
          <polygon points="188,98 228,64 412,64 452,98" fill="#636363"/>
          <rect x="242" y="122" width="38" height="36" fill="#686868" stroke="#5A5A5A" stroke-width="1.5"/>
          <rect x="304" y="118" width="32" height="70" fill="#666666"/>
          <rect x="358" y="120" width="44" height="40" fill="#FFFFFF" stroke="#5E5E5E" stroke-width="2"/>
          <line x1="380" y1="120" x2="380" y2="160" stroke="#8C8C8C" stroke-width="1.5"/>
          <line x1="358" y1="140" x2="402" y2="140" stroke="#8C8C8C" stroke-width="1.5"/>
          <rect x="352" y="114" width="56" height="52" fill="#FFFFFF" opacity="0.18"/>
        </svg>`;
    }

    if (mood === "Overcast") {
      return `
        <svg class="frame-svg" viewBox="0 0 640 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="640" height="260" fill="#E3E3E3"/>
          <path d="M0 150 Q160 110 340 142 T640 132 L640 260 L0 260 Z" fill="#D4D4D4"/>
          <rect y="190" width="640" height="70" fill="#B6B6B6"/>
          <line x1="0" y1="224" x2="640" y2="224" stroke="#E8E8E8" stroke-width="3" stroke-dasharray="36 28"/>
          <g stroke="#707070" stroke-width="2.5" fill="none">
            <line x1="226" y1="108" x2="226" y2="192"/>
            <line x1="398" y1="108" x2="398" y2="192"/>
            <line x1="208" y1="108" x2="416" y2="108" stroke-width="4"/>
            <line x1="226" y1="162" x2="398" y2="162" stroke-width="2"/>
            <rect x="260" y="166" width="104" height="6" fill="#787878" stroke="none"/>
            <line x1="274" y1="172" x2="274" y2="192"/>
            <line x1="350" y1="172" x2="350" y2="192"/>
            <line x1="448" y1="120" x2="448" y2="194"/>
            <rect x="438" y="108" width="20" height="22" rx="2" fill="#8C8C8C" stroke="#5E5E5E" stroke-width="2"/>
          </g>
          <g stroke="#FFFFFF" stroke-width="1.3" opacity="0.65">
            <line x1="70" y1="24" x2="60" y2="48"/>
            <line x1="145" y1="40" x2="135" y2="66"/>
            <line x1="190" y1="14" x2="180" y2="38"/>
            <line x1="295" y1="26" x2="285" y2="52"/>
            <line x1="365" y1="46" x2="355" y2="70"/>
            <line x1="490" y1="20" x2="480" y2="46"/>
            <line x1="560" y1="54" x2="550" y2="78"/>
            <line x1="110" y1="110" x2="100" y2="134"/>
            <line x1="520" y1="118" x2="510" y2="142"/>
          </g>
        </svg>`;
    }

    if (mood === "Static") {
      return `
        <svg class="frame-svg" viewBox="0 0 640 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="640" height="260" fill="#DCDCDC"/>
          <g stroke="#CFCFCF" stroke-width="1">
            <line x1="0" y1="16" x2="640" y2="16"/>
            <line x1="0" y1="36" x2="640" y2="36"/>
            <line x1="0" y1="56" x2="640" y2="56"/>
            <line x1="0" y1="76" x2="640" y2="76"/>
            <line x1="0" y1="96" x2="640" y2="96"/>
            <line x1="0" y1="116" x2="640" y2="116"/>
            <line x1="0" y1="136" x2="640" y2="136"/>
            <line x1="0" y1="156" x2="640" y2="156"/>
          </g>
          <rect y="166" width="640" height="94" fill="#9A9A9A"/>
          <rect y="182" width="640" height="78" fill="#707070"/>
          <line x1="320" y1="76" x2="320" y2="182" stroke="#5A5A5A" stroke-width="3"/>
          <line x1="278" y1="96" x2="362" y2="96" stroke="#5A5A5A" stroke-width="2"/>
          <circle cx="320" cy="76" r="5" fill="#FFFFFF" stroke="#5A5A5A" stroke-width="2"/>
          <path d="M0 166 L140 148 L260 166 L420 144 L640 166 Z" fill="#B5B5B5"/>
        </svg>`;
    }

    /* Default: Dusk (lone cyclist on ridge at last light) */
    return `
      <svg class="frame-svg" viewBox="0 0 640 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="640" height="260" fill="#EBEBEB"/>
        <circle cx="486" cy="96" r="36" fill="#FFFFFF"/>
        <path d="M0 156 L92 108 L194 142 L288 94 L390 138 L492 106 L640 152 L640 260 L0 260 Z" fill="#CFCFCF"/>
        <path d="M0 186 Q150 158 286 154 Q395 148 640 198 L640 260 L0 260 Z" fill="#9E9E9E"/>
        <path d="M0 218 Q180 186 360 192 Q490 198 640 226 L640 260 L0 260 Z" fill="#6F6F6F"/>
        <g transform="translate(362, 134) scale(0.85)" stroke="#111111" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="10" cy="24" r="9"/>
          <circle cx="42" cy="24" r="9"/>
          <polyline points="10,24 23,24 31,10 17,10 10,24"/>
          <line x1="31" y1="10" x2="42" y2="24"/>
          <line x1="28" y1="6" x2="36" y2="6"/>
          <line x1="22" y1="10" x2="26" y2="0"/>
          <circle cx="29" cy="-4" r="3.5" fill="#111111" stroke="none"/>
        </g>
      </svg>`;
  }

  /* Elements */
  const landingView = document.getElementById("landing-view");
  const appView = document.getElementById("app-view");
  const openDeckBtn = document.getElementById("open-deck-btn");
  const brandHomeBtn = document.getElementById("brand-home-btn");

  const previewFrameDusk = document.getElementById("preview-frame-dusk");
  const previewFrameLantern = document.getElementById("preview-frame-lantern");

  const deckView = document.getElementById("deck-view");
  const exportView = document.getElementById("export-view");
  const exportBackBtn = document.getElementById("export-back-btn");
  const exportStatusText = document.getElementById("export-status-text");
  const exportPercent = document.getElementById("export-percent");
  const exportProgressTrack = document.getElementById("export-progress-track");
  const exportProgressFill = document.getElementById("export-progress-fill");
  const exportFinishedBlock = document.getElementById("export-finished-block");

  const beatForm = document.getElementById("beat-form");
  const premiseInput = document.getElementById("premise-input");
  const moodSelect = document.getElementById("mood-select");
  const noteInput = document.getElementById("note-input");
  const errorAlert = document.getElementById("error-alert");
  const errorAlertText = document.getElementById("error-alert-text");
  const errorRetryBtn = document.getElementById("error-retry-btn");

  const frameCountEl = document.getElementById("frame-count");
  const exportBtn = document.getElementById("export-btn");
  const resetBtn = document.getElementById("reset-btn");
  const deckEl = document.getElementById("deck");

  const toastEl = document.getElementById("toast");
  const toastText = document.getElementById("toast-text");

  let toastTimer = null;
  let exportInterval = null;
  let deck = loadDeck();

  /* Render Landing Preview Art */
  function initLandingPreviews() {
    if (previewFrameDusk) {
      previewFrameDusk.innerHTML =
        createMoodSvg("Dusk") +
        '<span class="crop-mark crop-tl"></span><span class="crop-mark crop-tr"></span><span class="crop-mark crop-bl"></span><span class="crop-mark crop-br"></span>';
    }
    if (previewFrameLantern) {
      previewFrameLantern.innerHTML =
        createMoodSvg("Lantern") +
        '<span class="crop-mark crop-tl"></span><span class="crop-mark crop-tr"></span><span class="crop-mark crop-bl"></span><span class="crop-mark crop-br"></span>';
    }
  }

  function showLanding() {
    landingView.hidden = false;
    appView.hidden = true;
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function showDeckApp() {
    landingView.hidden = true;
    appView.hidden = false;
    exportView.hidden = true;
    deckView.hidden = false;
    renderDeck();
    if (premiseInput) {
      premiseInput.focus();
    }
  }

  function showError(message) {
    errorAlertText.textContent = message;
    errorAlert.hidden = false;
  }

  function clearError() {
    errorAlert.hidden = true;
  }

  function showToast(message, durationMs) {
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
      toastTimer = null;
    }
    toastText.textContent = message;
    toastEl.hidden = false;

    if (typeof durationMs === "number" && durationMs > 0) {
      toastTimer = window.setTimeout(() => {
        toastEl.hidden = true;
        toastTimer = null;
      }, durationMs);
    }
  }

  function createSeed(fallbackString) {
    if (typeof fallbackString === "string" && fallbackString.length > 0) {
      let hash = 0;
      for (let i = 0; i < fallbackString.length; i += 1) {
        hash = (hash * 31 + fallbackString.charCodeAt(i)) >>> 0;
      }
      return (hash % 999999) + 1;
    }
    return Math.floor(Math.random() * 999999) + 1;
  }

  function buildImageUrl(beat) {
    const moodStyle = MOOD_PROMPTS[beat.mood] || MOOD_PROMPTS.Dusk;
    const camera = beat.note && beat.note.trim() ? `, ${beat.note.trim()}` : "";
    const prompt = `cinematic storyboard frame, ${beat.premise}${camera}, ${moodStyle}, widescreen 16:9 composition, no text, no watermark`;
    const seed = Number.isFinite(beat.seed) ? beat.seed : createSeed(beat.id);
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=420&nologo=true&seed=${seed}`;
  }

  function loadDeck() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.premise === "string" && item.premise.trim().length > 0)
        .map((item) => {
          const id = typeof item.id === "string" ? item.id : createId();
          return {
            id,
            premise: item.premise,
            mood: VALID_MOODS.has(item.mood) ? item.mood : "Dusk",
            note: typeof item.note === "string" ? item.note : "",
            seed: Number.isFinite(item.seed) ? item.seed : createSeed(id),
          };
        });
    } catch (_err) {
      return [];
    }
  }

  function saveDeck() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deck));
    } catch (_err) {
      showError("Could not save frame — local storage is unavailable.");
    }
  }

  function createId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function updateFrameCount() {
    const count = deck.length;
    frameCountEl.textContent = count === 1 ? "1 frame" : `${count} frames`;
  }

  function createActionButton(label, disabled, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-card";
    btn.textContent = label;
    btn.disabled = Boolean(disabled);
    btn.addEventListener("click", onClick);
    return btn;
  }

  function renderDeck() {
    updateFrameCount();
    deckEl.replaceChildren();

    /* 03 · Empty State */
    if (deck.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `
        <svg class="empty-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="7" y="4" width="14" height="11" rx="2"></rect>
          <path d="M5 8H4a1 1 0 0 0-1 1v9a2 2 0 0 0 2 2h12a1 1 0 0 0 1-1v-1"></path>
        </svg>
        <p class="empty-title">No frames yet &mdash; add your first scene beat above</p>
      `;
      deckEl.appendChild(empty);
      return;
    }

    /* 02 · Storyboard Cards */
    deck.forEach((beat, index) => {
      const card = document.createElement("article");
      card.className = "beat-card";

      const frame = document.createElement("div");
      frame.className = "card-frame";
      frame.innerHTML =
        createMoodSvg(beat.mood) +
        '<span class="crop-mark crop-tl"></span>' +
        '<span class="crop-mark crop-tr"></span>' +
        '<span class="crop-mark crop-bl"></span>' +
        '<span class="crop-mark crop-br"></span>';

      const statusBadge = document.createElement("span");
      statusBadge.className = "frame-status";
      statusBadge.textContent = "Generating...";
      frame.appendChild(statusBadge);

      const regenBtn = document.createElement("button");
      regenBtn.type = "button";
      regenBtn.className = "frame-regen-btn";
      regenBtn.textContent = "Regenerate";
      regenBtn.addEventListener("click", () => regenerateImage(index));
      frame.appendChild(regenBtn);

      const img = document.createElement("img");
      img.className = "frame-img";
      img.alt = beat.premise;
      img.loading = "lazy";
      img.decoding = "async";

      img.addEventListener("load", () => {
        frame.classList.add("is-loaded");
        statusBadge.hidden = true;
      });

      img.addEventListener("error", () => {
        frame.classList.remove("is-loaded");
        statusBadge.hidden = true;
      });

      img.src = buildImageUrl(beat);
      frame.appendChild(img);

      const body = document.createElement("div");
      body.className = "card-body";

      const metaRow = document.createElement("div");
      metaRow.className = "card-meta-row";

      const indexLabel = document.createElement("span");
      indexLabel.className = "frame-index";
      indexLabel.textContent = `#${index + 1}`;

      const moodBadge = document.createElement("span");
      moodBadge.className = "frame-mood";
      moodBadge.textContent = beat.mood;

      metaRow.appendChild(indexLabel);
      metaRow.appendChild(moodBadge);

      const contentRow = document.createElement("div");
      contentRow.className = "card-content-row";

      const copy = document.createElement("div");
      copy.className = "card-copy";

      const premiseEl = document.createElement("p");
      premiseEl.className = "card-premise";
      premiseEl.textContent = beat.premise;

      const noteEl = document.createElement("p");
      const trimmedNote = beat.note.trim();
      noteEl.className = trimmedNote ? "card-note" : "card-note is-empty";
      noteEl.textContent = trimmedNote || "No camera note yet.";

      copy.appendChild(premiseEl);
      copy.appendChild(noteEl);

      const actions = document.createElement("div");
      actions.className = "card-actions";
      actions.appendChild(createActionButton("Up", index === 0, () => moveBeat(index, -1)));
      actions.appendChild(createActionButton("Down", index === deck.length - 1, () => moveBeat(index, 1)));
      actions.appendChild(createActionButton("Edit", false, () => editNote(index)));
      actions.appendChild(createActionButton("Delete", false, () => deleteBeat(index)));

      contentRow.appendChild(copy);
      contentRow.appendChild(actions);

      body.appendChild(metaRow);
      body.appendChild(contentRow);

      card.appendChild(frame);
      card.appendChild(body);
      deckEl.appendChild(card);
    });
  }

  function addBeat(event) {
    event.preventDefault();

    const premise = premiseInput.value.trim();
    if (!premise) {
      showError("Could not save frame — enter a premise first");
      premiseInput.focus();
      return;
    }

    clearError();

    const mood = VALID_MOODS.has(moodSelect.value) ? moodSelect.value : "Dusk";
    const note = noteInput.value.trim();

    deck.push({
      id: createId(),
      premise,
      mood,
      note,
      seed: createSeed(),
    });

    saveDeck();
    premiseInput.value = "";
    noteInput.value = "";
    moodSelect.value = "Dusk";
    premiseInput.focus();
    renderDeck();
  }

  function regenerateImage(index) {
    const beat = deck[index];
    if (!beat) return;
    beat.seed = createSeed();
    saveDeck();
    renderDeck();
    showToast(`Regenerating frame #${index + 1}...`, 2200);
  }

  function moveBeat(index, delta) {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= deck.length) return;
    clearError();
    const temp = deck[index];
    deck[index] = deck[targetIndex];
    deck[targetIndex] = temp;
    saveDeck();
    renderDeck();
  }

  function editNote(index) {
    const beat = deck[index];
    if (!beat) return;
    clearError();
    const updated = window.prompt("Update camera note:", beat.note);
    if (updated === null) return;
    beat.note = updated.trim();
    saveDeck();
    renderDeck();
  }

  function deleteBeat(index) {
    if (index < 0 || index >= deck.length) return;
    clearError();
    deck.splice(index, 1);
    saveDeck();
    renderDeck();
  }

  function downloadMarkdownFile() {
    const lines = ["# Storyboard"];
    deck.forEach((beat, index) => {
      lines.push("");
      lines.push(`## Scene ${index + 1} (${beat.mood})`);
      lines.push(beat.premise);
      if (beat.note.trim()) {
        lines.push("");
        lines.push(`*Camera:* ${beat.note.trim()}`);
      }
    });

    const markdown = `${lines.join("\n")}\n`;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "storyboard.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /* 04 · Loading & Finished States for Export */
  function startExportFlow() {
    if (deck.length === 0) {
      showError("Add at least one scene beat before exporting.");
      premiseInput.focus();
      return;
    }

    clearError();
    if (exportInterval !== null) {
      window.clearInterval(exportInterval);
      exportInterval = null;
    }

    deckView.hidden = true;
    exportView.hidden = false;
    exportFinishedBlock.hidden = true;

    let pct = 18;
    exportStatusText.textContent = "Exporting storyboard.md...";
    exportPercent.textContent = `${pct}%`;
    exportProgressTrack.setAttribute("aria-valuenow", String(pct));
    exportProgressFill.style.width = `${pct}%`;

    exportInterval = window.setInterval(() => {
      pct = Math.min(100, pct + 22);
      exportPercent.textContent = `${pct}%`;
      exportProgressTrack.setAttribute("aria-valuenow", String(pct));
      exportProgressFill.style.width = `${pct}%`;

      if (pct >= 100) {
        window.clearInterval(exportInterval);
        exportInterval = null;
        downloadMarkdownFile();
        exportFinishedBlock.hidden = false;
        showToast("Storyboard Exported!", 2800);
      }
    }, 160);
  }

  function resetDeck() {
    if (!window.confirm("Clear all beats from your storyboard deck?")) return;
    clearError();
    deck = [];
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {
      showError("Could not clear local storage.");
    }
    exportView.hidden = true;
    deckView.hidden = false;
    renderDeck();
    showToast("Deck cleared.", 2200);
  }

  /* Events */
  if (openDeckBtn) {
    openDeckBtn.addEventListener("click", showDeckApp);
  }
  if (brandHomeBtn) {
    brandHomeBtn.addEventListener("click", showLanding);
  }
  if (exportBackBtn) {
    exportBackBtn.addEventListener("click", () => {
      if (exportInterval !== null) {
        window.clearInterval(exportInterval);
        exportInterval = null;
      }
      exportView.hidden = true;
      deckView.hidden = false;
    });
  }
  if (errorRetryBtn) {
    errorRetryBtn.addEventListener("click", () => {
      clearError();
      premiseInput.focus();
    });
  }

  premiseInput.addEventListener("input", () => {
    if (!errorAlert.hidden && premiseInput.value.trim().length > 0) {
      clearError();
    }
  });

  beatForm.addEventListener("submit", addBeat);
  exportBtn.addEventListener("click", startExportFlow);
  resetBtn.addEventListener("click", resetDeck);

  initLandingPreviews();
  renderDeck();
})();
