(function initializePlaylistShortcut() {
  const automation = globalThis.YtmPlaylistAutomation;
  const shortcutHelpers = globalThis.YtmShortcut;
  let localShortcut = { ...shortcutHelpers.DEFAULT_SHORTCUT };
  let isRunning = false;

  const MENU_ITEM_SELECTORS = [
    "ytmusic-menu-navigation-item-renderer",
    "ytmusic-menu-service-item-renderer",
    "tp-yt-paper-item",
  ];

  function showToast(message, tone = "default", durationMs) {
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
    setTimeout(
      () => host.remove(),
      durationMs ?? (tone === "error" ? 5000 : 3600),
    );
  }

  function delay(milliseconds) {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  function getCurrentSongTitle() {
    return (
      document.querySelector(
        "ytmusic-player-bar .title, ytmusic-player-bar yt-formatted-string.title",
      )?.textContent?.trim() || "melodia curentă"
    );
  }

  async function openPlaylistPicker() {
    const menuButton = automation.findPlayerMenuButton(document);
    if (!menuButton) {
      throw new Error(
        "Nu am găsit butonul ⋮ al playerului. Reîncarcă pagina și încearcă din nou.",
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

  async function completeAddAndSkip({
    option,
    playlistName,
    songTitle,
    alreadyAdded = false,
  }) {
    if (!alreadyAdded) {
      await automation
        .waitFor(
          () =>
            automation.isPlaylistSelected(option) || !option.isConnected,
          1600,
        )
        .catch(() => null);
    }

    const nextButton = automation.findNextTrackButton(document);
    if (!nextButton) {
      showToast(
        `✓ „${songTitle}” a fost adăugată în ${playlistName}, dar nu am găsit butonul Următoarea.`,
        "error",
      );
      return { skipped: false };
    }

    showToast(
      alreadyAdded
        ? `✓ „${songTitle}” era deja în ${playlistName}. Trec la următoarea melodie…`
        : `✓ „${songTitle}” a fost adăugată în ${playlistName}. Trec la următoarea melodie…`,
    );
    await delay(450);
    nextButton.click();
    return { skipped: true };
  }

  function watchManualPlaylistSelection(songTitle) {
    const timeout = setTimeout(stopWatching, 20000);

    function stopWatching() {
      clearTimeout(timeout);
      document.removeEventListener("click", handlePlaylistClick, true);
    }

    function handlePlaylistClick(event) {
      const option = event
        .composedPath()
        .find(
          (element) =>
            element?.matches?.("ytmusic-playlist-add-to-option-renderer"),
        );
      if (
        !option ||
        automation.isNewPlaylistOption(option) ||
        automation.isPlaylistSelected(option)
      ) {
        return;
      }

      const playlistName = automation.getPlaylistOptionName(option);
      stopWatching();
      void completeAddAndSkip({ option, playlistName, songTitle });
    }

    document.addEventListener("click", handlePlaylistClick, true);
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
      const songTitle = getCurrentSongTitle();
      const firstOption = await openPlaylistPicker();

      if (!targetPlaylist.trim()) {
        firstOption.focus();
        showToast("Alege playlistul — selectorul este deja deschis.");
        watchManualPlaylistSelection(songTitle);
        return { ok: true, mode: "picker" };
      }

      const option = automation.findPlaylistOption(document, targetPlaylist);
      if (!option) {
        showToast(
          `Playlistul „${targetPlaylist}” nu a fost găsit. Alege-l manual.`,
          "error",
        );
        firstOption.focus();
        watchManualPlaylistSelection(songTitle);
        return { ok: false, reason: "playlist-not-found" };
      }

      if (automation.isPlaylistSelected(option)) {
        const { skipped } = await completeAddAndSkip({
          option,
          playlistName: targetPlaylist,
          songTitle,
          alreadyAdded: true,
        });
        return { ok: true, mode: "already-added", skipped };
      }

      option.click();
      const { skipped } = await completeAddAndSkip({
        option,
        playlistName: targetPlaylist,
        songTitle,
      });
      return { ok: true, mode: "automatic", skipped };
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
