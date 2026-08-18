const form = document.getElementById("settings-form");
const playlistInput = document.getElementById("playlist-name");
const addButton = document.getElementById("add-now");
const shortcutSettingsButton = document.getElementById("shortcut-settings");
const status = document.getElementById("status");

function setStatus(message, tone = "default") {
  status.textContent = message;
  status.dataset.tone = tone;
}

async function loadSettings() {
  const { targetPlaylist = "" } = await chrome.storage.sync.get({
    targetPlaylist: "",
  });
  playlistInput.value = targetPlaylist;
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

void loadSettings();

