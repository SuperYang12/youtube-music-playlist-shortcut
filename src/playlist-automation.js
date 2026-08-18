(function exposePlaylistAutomation(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  root.YtmPlaylistAutomation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createApi() {
  const SAVE_TO_PLAYLIST_LABELS = [
    "Save to playlist",
    "Add to playlist",
    "Salvează în playlist",
    "Salveaza in playlist",
    "Adaugă în playlist",
    "Adauga in playlist",
  ];

  const NEW_PLAYLIST_LABELS = [
    "New playlist",
    "Playlist nou",
    "Creează un playlist",
    "Creeaza un playlist",
  ];

  function normalizeText(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase();
  }

  function isVisible(element) {
    if (!element || typeof element.getBoundingClientRect !== "function") {
      return false;
    }

    const style = globalThis.getComputedStyle?.(element);
    const bounds = element.getBoundingClientRect();
    return (
      style?.display !== "none" &&
      style?.visibility !== "hidden" &&
      bounds.width > 0 &&
      bounds.height > 0
    );
  }

  function findVisible(rootNode, selectors) {
    for (const selector of selectors) {
      const match = [...rootNode.querySelectorAll(selector)].find(isVisible);
      if (match) {
        return match;
      }
    }

    return null;
  }

  function findVisibleByText(rootNode, selectors, labels, exact = false) {
    const normalizedLabels = labels.map(normalizeText);

    for (const selector of selectors) {
      const match = [...rootNode.querySelectorAll(selector)].find((element) => {
        if (!isVisible(element)) {
          return false;
        }

        const text = normalizeText(element.textContent);
        return normalizedLabels.some((label) =>
          exact ? text === label : text.includes(label),
        );
      });

      if (match) {
        return match;
      }
    }

    return null;
  }

  function findPlaylistOption(rootNode, playlistName) {
    const wanted = normalizeText(playlistName);
    const blockedLabels = NEW_PLAYLIST_LABELS.map(normalizeText);
    const options = [
      ...rootNode.querySelectorAll("ytmusic-playlist-add-to-option-renderer"),
    ].filter(isVisible);

    return (
      options.find((option) => {
        const title =
          option.querySelector(".playlist-name, #title, yt-formatted-string")
            ?.textContent ?? option.textContent;
        const normalizedTitle = normalizeText(title);

        return (
          normalizedTitle === wanted &&
          !blockedLabels.includes(normalizedTitle)
        );
      }) ?? null
    );
  }

  function isPlaylistSelected(option) {
    const checkbox = option?.querySelector(
      "[aria-checked], tp-yt-paper-checkbox, input[type='checkbox']",
    );

    return (
      checkbox?.getAttribute("aria-checked") === "true" ||
      checkbox?.hasAttribute("checked") ||
      checkbox?.checked === true
    );
  }

  function waitFor(findMatch, timeoutMs = 4000) {
    const immediateMatch = findMatch();
    if (immediateMatch) {
      return Promise.resolve(immediateMatch);
    }

    return new Promise((resolve, reject) => {
      const observer = new MutationObserver(() => {
        const match = findMatch();
        if (match) {
          clearTimeout(timeout);
          observer.disconnect();
          resolve(match);
        }
      });
      const timeout = setTimeout(() => {
        observer.disconnect();
        reject(new Error("Elementul YouTube Music nu a apărut la timp."));
      }, timeoutMs);

      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    });
  }

  return {
    SAVE_TO_PLAYLIST_LABELS,
    findPlaylistOption,
    findVisible,
    findVisibleByText,
    isPlaylistSelected,
    isVisible,
    normalizeText,
    waitFor,
  };
});

