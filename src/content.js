(function initializePlaylistShortcut() {
  const automation = globalThis.YtmPlaylistAutomation;
  const shortcutHelpers = globalThis.YtmShortcut;
  let localShortcut = { ...shortcutHelpers.DEFAULT_SHORTCUT };
  let isRunning = false;

  const MENU_BUTTON_SELECTORS = [
    "ytmusic-player-bar tp-yt-paper-icon-button#menu",
    "ytmusic-player-bar yt-icon-button#menu",
    "ytmusic-player-bar #menu",
    "ytmusic-player-bar [aria-label*='More actions']",
    "ytmusic-player-bar [aria-label*='Mai multe acțiuni']",
  ];
  const MENU_ITEM_SELECTORS = [
    "ytmusic-menu-navigation-item-renderer",
    "ytmusic-menu-service-item-renderer",
    "tp-yt-paper-item",
  ];

  function showToast(message, tone = "default") {
    document.getElementById("ytm-playlist-shortcut-toast")?.remove();

    const host = document.createElement("div");
    host.id = "ytm-playlist-shortcut-toast";
    host.style.cssText = [
      "all: initial",
      "position: fixed",
      "z-index: 2147483647",
      "left: 50%",
      "bottom: 104px",
      "transform: translateX(-50%)",
    ].join(";");

    const shadow = host.attachShadow({ mode: "closed" });
    const toast = document.createElement("div");
    toast.textContent = message;
    toast.style.cssText = [
      "box-sizing: border-box",
      "max-width: min(520px, calc(100vw - 32px))",
      "padding: 12px 18px",
      "border: 1px solid rgba(255,255,255,.16)",
      "border-radius: 12px",
      "background: " + (tone === "error" ? "#4b1618" : "#242424"),
      "box-shadow: 0 12px 32px rgba(0,0,0,.4)",
      "color: #fff",
      "font: 500 14px/1.4 Arial, sans-serif",
      "text-align: center",
    ].join(";");

    shadow.append(toast);
    document.documentElement.append(host);
    setTimeout(() => host.remove(), tone === "error" ? 5000 : 2800);
  }

  function getCurrentSongTitle() {
    return (
      document.querySelector(
        "ytmusic-player-bar .title, ytmusic-player-bar yt-formatted-string.title",
      )?.textContent?.trim() || "melodia curentă"
    );
  }

  async function openPlaylistPicker() {
    const menuButton = automation.findVisible(document, MENU_BUTTON_SELECTORS);
    if (!menuButton) {
      throw new Error(
        "Nu am găsit o melodie activă. Pornește o melodie și încearcă din nou.",
      );
    }

    menuButton.click();

    const saveItem = await automation.waitFor(() =>
      automation.findVisibleByText(
        document,
        MENU_ITEM_SELECTORS,
        automation.SAVE_TO_PLAYLIST_LABELS,
      ),
    );
    saveItem.click();

    return automation.waitFor(() =>
      automation.findVisible(document, [
        "ytmusic-playlist-add-to-option-renderer",
      ]),
    );
  }

  async function runShortcut() {
    if (isRunning) {
      return { ok: false, reason: "already-running" };
    }

    isRunning = true;
    try {
      const { targetPlaylist = "" } = await chrome.storage.sync.get({
        targetPlaylist: "",
      });
      const firstOption = await openPlaylistPicker();

      if (!targetPlaylist.trim()) {
        firstOption.focus();
        showToast("Alege playlistul — selectorul este deja deschis.");
        return { ok: true, mode: "picker" };
      }

      const option = automation.findPlaylistOption(document, targetPlaylist);
      if (!option) {
        showToast(
          `Playlistul „${targetPlaylist}” nu a fost găsit. Alege-l manual.`,
          "error",
        );
        firstOption.focus();
        return { ok: false, reason: "playlist-not-found" };
      }

      if (automation.isPlaylistSelected(option)) {
        showToast(`„${getCurrentSongTitle()}” este deja în ${targetPlaylist}.`);
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
        return { ok: true, mode: "already-added" };
      }

      option.click();
      showToast(`Adăugat în ${targetPlaylist}: „${getCurrentSongTitle()}”`);
      return { ok: true, mode: "automatic" };
    } catch (error) {
      const message = error?.message || "Acțiunea nu a putut fi finalizată.";
      showToast(message, "error");
      return { ok: false, reason: "automation-error", message };
    } finally {
      isRunning = false;
    }
  }

  async function loadLocalShortcut() {
    const { localShortcut: savedShortcut } = await chrome.storage.sync.get({
      localShortcut: shortcutHelpers.DEFAULT_SHORTCUT,
    });
    localShortcut = shortcutHelpers.normalizeShortcut(savedShortcut);
  }

  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.repeat ||
        shortcutHelpers.isEditableTarget(event.target) ||
        !shortcutHelpers.matchesEvent(event, localShortcut)
      ) {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();
      void runShortcut();
    },
    true,
  );

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "sync" && changes.localShortcut) {
      localShortcut = shortcutHelpers.normalizeShortcut(
        changes.localShortcut.newValue,
      );
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type !== "ADD_CURRENT_SONG_TO_PLAYLIST") {
      return false;
    }

    runShortcut().then(sendResponse);
    return true;
  });

  void loadLocalShortcut();
})();
