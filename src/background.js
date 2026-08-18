const YOUTUBE_MUSIC_PATTERN = "https://music.youtube.com/*";

async function getYouTubeMusicTab() {
  const [activeTab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (activeTab?.url?.startsWith("https://music.youtube.com/")) {
    return activeTab;
  }

  const [musicTab] = await chrome.tabs.query({ url: YOUTUBE_MUSIC_PATTERN });
  return musicTab;
}

async function triggerPlaylistShortcut() {
  const tab = await getYouTubeMusicTab();

  if (!tab?.id) {
    await chrome.tabs.create({ url: "https://music.youtube.com/" });
    return { ok: false, reason: "opened-youtube-music" };
  }

  if (!tab.active) {
    await chrome.tabs.update(tab.id, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
  }

  try {
    return await chrome.tabs.sendMessage(tab.id, {
      type: "ADD_CURRENT_SONG_TO_PLAYLIST",
    });
  } catch {
    return {
      ok: false,
      reason: "page-not-ready",
      message: "Reîncarcă fila YouTube Music și încearcă din nou.",
    };
  }
}

chrome.commands.onCommand.addListener((command) => {
  if (command === "add-current-song") {
    void triggerPlaylistShortcut();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "TRIGGER_PLAYLIST_SHORTCUT") {
    return false;
  }

  triggerPlaylistShortcut().then(sendResponse);
  return true;
});

