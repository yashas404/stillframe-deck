(function () {
  "use strict";

  const STORAGE_KEY = "stillframe.deck.v1";
  const VALID_MOODS = new Set(["Dusk", "Lantern", "Overcast", "Static"]);

  const landingHero = document.getElementById("landing-hero");
  const heroDismissBtn = document.getElementById("hero-dismiss-btn");
  const openDeckBtn = document.getElementById("open-deck-btn");

  const errorAlert = document.getElementById("error-alert");
  const errorAlertText = document.getElementById("error-alert-text");
  const errorDismissBtn = document.getElementById("error-dismiss-btn");

  const toastEl = document.getElementById("toast");
  const toastText = document.getElementById("toast-text");

  const composerSection = document.getElementById("composer-section");
  const beatForm = document.getElementById("beat-form");
  const premiseInput = document.getElementById("premise-input");
  const moodSelect = document.getElementById("mood-select");
  const noteInput = document.getElementById("note-input");
  const frameCountEl = document.getElementById("frame-count");
  const exportBtn = document.getElementById("export-btn");
  const resetBtn = document.getElementById("reset-btn");
  const deckEl = document.getElementById("deck");

  let toastTimer = null;
  let exportTimer = null;
  let deck = loadDeck();

  function showError(message) {
    errorAlertText.textContent = message;
    errorAlert.hidden = false;
  }

  function clearError() {
    errorAlertText.textContent = "";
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

  function dismissHero() {
    if (landingHero) {
      landingHero.hidden = true;
    }
  }

  function openStoryboardDeck() {
    dismissHero();
    if (composerSection && typeof composerSection.scrollIntoView === "function") {
      composerSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (premiseInput) {
      premiseInput.focus();
    }
  }

  function loadDeck() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.premise === "string" && item.premise.trim().length > 0)
        .map((item) => ({
          id: typeof item.id === "string" ? item.id : createId(),
          premise: item.premise,
          mood: VALID_MOODS.has(item.mood) ? item.mood : "Dusk",
          note: typeof item.note === "string" ? item.note : "",
        }));
    } catch (_err) {
      showError("Could not read saved storyboard data from local storage.");
      return [];
    }
  }

  function saveDeck() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deck));
    } catch (_err) {
      showError("Could not save changes to local storage. Check available browser storage.");
    }
  }

  function createId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function updateFrameCount() {
    const count = deck.length;
    frameCountEl.textContent = count === 1 ? "1 frame" : `${count} frames`;
  }

  function createActionButton(label, extraClass, disabled, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = extraClass ? `btn btn-card ${extraClass}` : "btn btn-card";
    btn.textContent = label;
    btn.disabled = Boolean(disabled);
    btn.addEventListener("click", onClick);
    return btn;
  }

  function renderDeck() {
    updateFrameCount();
    deckEl.replaceChildren();

    if (deck.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";

      const title = document.createElement("p");
      title.className = "empty-title";
      title.textContent = "Your deck is empty.";

      const hint = document.createElement("p");
      hint.textContent = "Add a premise and mood above to frame your first storyboard card.";

      empty.appendChild(title);
      empty.appendChild(hint);
      deckEl.appendChild(empty);
      return;
    }

    deck.forEach((beat, index) => {
      const card = document.createElement("article");
      card.className = "beat-card";

      const frame = document.createElement("div");
      const moodKey = VALID_MOODS.has(beat.mood) ? beat.mood.toLowerCase() : "dusk";
      frame.className = `card-frame mood-${moodKey}`;

      const indexLabel = document.createElement("span");
      indexLabel.className = "frame-index";
      indexLabel.textContent = `#${index + 1}`;

      const moodBadge = document.createElement("span");
      moodBadge.className = "frame-mood";
      moodBadge.textContent = beat.mood;

      frame.appendChild(indexLabel);
      frame.appendChild(moodBadge);

      const body = document.createElement("div");
      body.className = "card-body";

      const premiseEl = document.createElement("p");
      premiseEl.className = "card-premise";
      premiseEl.textContent = beat.premise;

      const noteEl = document.createElement("p");
      const trimmedNote = beat.note.trim();
      noteEl.className = trimmedNote ? "card-note" : "card-note is-empty";
      noteEl.textContent = trimmedNote || "No camera note yet.";

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const moveGroup = document.createElement("div");
      moveGroup.className = "card-actions-group";
      moveGroup.appendChild(
        createActionButton("Up", "", index === 0, () => moveBeat(index, -1))
      );
      moveGroup.appendChild(
        createActionButton("Down", "", index === deck.length - 1, () => moveBeat(index, 1))
      );

      const editGroup = document.createElement("div");
      editGroup.className = "card-actions-group";
      editGroup.appendChild(
        createActionButton("Edit", "", false, () => editNote(index))
      );
      editGroup.appendChild(
        createActionButton("Delete", "btn-delete", false, () => deleteBeat(index))
      );

      actions.appendChild(moveGroup);
      actions.appendChild(editGroup);

      body.appendChild(premiseEl);
      body.appendChild(noteEl);
      body.appendChild(actions);

      card.appendChild(frame);
      card.appendChild(body);
      deckEl.appendChild(card);
    });
  }

  function addBeat(event) {
    event.preventDefault();

    const premise = premiseInput.value.trim();
    if (!premise) {
      showError("Please enter a scene premise before adding a beat.");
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
    });

    saveDeck();
    premiseInput.value = "";
    noteInput.value = "";
    moodSelect.value = "Dusk";
    premiseInput.focus();
    renderDeck();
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

  function exportMarkdown() {
    if (deck.length === 0) {
      showError("Add at least one storyboard beat before exporting.");
      premiseInput.focus();
      return;
    }

    clearError();
    if (exportTimer !== null) {
      window.clearTimeout(exportTimer);
      exportTimer = null;
    }

    exportBtn.disabled = true;
    showToast("Exporting storyboard.md...", 0);

    exportTimer = window.setTimeout(() => {
      try {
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

        showToast("Finished: storyboard.md downloaded.", 3000);
      } catch (_err) {
        toastEl.hidden = true;
        showError("Export failed. Please try again.");
      } finally {
        exportBtn.disabled = false;
        exportTimer = null;
      }
    }, 250);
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
    renderDeck();
    showToast("Deck cleared.", 2200);
  }

  if (heroDismissBtn) {
    heroDismissBtn.addEventListener("click", dismissHero);
  }
  if (openDeckBtn) {
    openDeckBtn.addEventListener("click", openStoryboardDeck);
  }
  if (errorDismissBtn) {
    errorDismissBtn.addEventListener("click", clearError);
  }

  premiseInput.addEventListener("input", () => {
    if (!errorAlert.hidden && premiseInput.value.trim().length > 0) {
      clearError();
    }
  });

  beatForm.addEventListener("submit", addBeat);
  exportBtn.addEventListener("click", exportMarkdown);
  resetBtn.addEventListener("click", resetDeck);

  renderDeck();
})();
