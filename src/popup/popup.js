const form = document.getElementById("settings-form");
const playlistInput = document.getElementById("playlist-name");
const addButton = document.getElementById("add-now");
const recordShortcutButton = document.getElementById("record-shortcut");
const shortcutSettingsButton = document.getElementById("shortcut-settings");
const status = document.getElementById("status");
const shortcutHelpers = globalThis.YtmShortcut;
let currentLocalShortcut = { ...shortcutHelpers.DEFAULT_SHORTCUT };
let isRecordingShortcut = false;

function setStatus(message, tone = "default") {
  status.textContent = message;
  status.dataset.tone = tone;
}

async function loadSettings() {
  const { targetPlaylist = "", localShortcut } = await chrome.storage.sync.get({
    targetPlaylist: "",
    localShortcut: shortcutHelpers.DEFAULT_SHORTCUT,
  });
  playlistInput.value = targetPlaylist;
  currentLocalShortcut = shortcutHelpers.normalizeShortcut(localShortcut);
  renderShortcut();
}

function renderShortcut() {
  recordShortcutButton.textContent = isRecordingShortcut
    ? "Apasă…"
    : shortcutHelpers.formatShortcut(currentLocalShortcut);
  recordShortcutButton.dataset.recording = String(isRecordingShortcut);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const targetPlaylist = playlistInput.value.trim();
  await chrome.storage.sync.set({ targetPlaylist });
  setStatus(
    targetPlaylist
      ? `Playlist favorit: ${targetPlaylist}`
      : "Selectorul de playlist va fi deschis la fiecare folosire.",
    "success",
  );
});

addButton.addEventListener("click", async () => {
  addButton.disabled = true;
  setStatus("Deschid selectorul în YouTube Music…");

  try {
    const result = await chrome.runtime.sendMessage({
      type: "TRIGGER_PLAYLIST_SHORTCUT",
    });

    if (result?.ok) {
      setStatus("Gata — verifică fila YouTube Music.", "success");
    } else if (result?.reason === "opened-youtube-music") {
      setStatus("Am deschis YouTube Music. Pornește o melodie.");
    } else {
      setStatus(
        result?.message || "Reîncarcă fila YouTube Music și încearcă din nou.",
        "error",
      );
    }
  } catch {
    setStatus("Extensia nu a putut comunica cu pagina.", "error");
  } finally {
    addButton.disabled = false;
  }
});

shortcutSettingsButton.addEventListener("click", () => {
  void chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
});

recordShortcutButton.addEventListener("click", () => {
  isRecordingShortcut = true;
  renderShortcut();
  setStatus("Apasă tasta sau combinația dorită. Escape anulează.");
});

window.addEventListener(
  "keydown",
  async (event) => {
    if (!isRecordingShortcut) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    if (event.code === "Escape") {
      isRecordingShortcut = false;
      renderShortcut();
      setStatus("Schimbarea tastei a fost anulată.");
      return;
    }

    const capturedShortcut = shortcutHelpers.fromKeyboardEvent(event);
    if (!capturedShortcut) {
      setStatus("Apasă și o tastă care nu este doar modificator.");
      return;
    }

    currentLocalShortcut = capturedShortcut;
    isRecordingShortcut = false;
    await chrome.storage.sync.set({ localShortcut: currentLocalShortcut });
    renderShortcut();
    setStatus(
      `Tasta a fost setată: ${shortcutHelpers.formatShortcut(currentLocalShortcut)}`,
      "success",
    );
  },
  true,
);

void loadSettings();
