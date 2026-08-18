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
  const PLAYER_MENU_SELECTORS = [
    "ytmusic-player-bar tp-yt-paper-icon-button#menu",
    "ytmusic-player-bar yt-icon-button#menu",
    "ytmusic-player-bar #menu",
    "ytmusic-player-bar #menu-button",
    "ytmusic-player-bar [aria-haspopup='menu']",
    "ytmusic-player-bar [aria-label*='More']",
    "ytmusic-player-bar [aria-label*='more']",
    "ytmusic-player-bar [aria-label*='Mai multe']",
    "ytmusic-player-bar [aria-label*='mai multe']",
    "#player-bar [aria-haspopup='menu']",
    "[slot='player-bar'] [aria-haspopup='menu']",
  ];
  const NEXT_TRACK_SELECTORS = [
    "ytmusic-player-bar #next-button",
    "ytmusic-player-bar .next-button",
    "ytmusic-player-bar [aria-label*='Next']",
    "ytmusic-player-bar [aria-label*='next']",
    "ytmusic-player-bar [aria-label*='Următor']",
    "ytmusic-player-bar [aria-label*='următor']",
    "#player-bar #next-button",
    "#player-bar .next-button",
    "[slot='player-bar'] #next-button",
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

  function getPlaylistOptionName(option) {
    return (
      option
        ?.querySelector(".playlist-name, #title, yt-formatted-string")
        ?.textContent?.trim() ||
      option?.textContent?.trim() ||
      "playlist"
    );
  }

  function isNewPlaylistOption(option) {
    const optionName = normalizeText(getPlaylistOptionName(option));
    return NEW_PLAYLIST_LABELS.map(normalizeText).some((label) =>
      optionName.includes(label),
    );
  }

  function findPlayerMenuButton(rootNode, viewportHeight) {
    const directMatch = findVisible(rootNode, PLAYER_MENU_SELECTORS);
    if (directMatch) {
      return directMatch;
    }

    const pageHeight =
      viewportHeight ||
      globalThis.innerHeight ||
      globalThis.document?.documentElement?.clientHeight ||
      1000;
    const playerTop = pageHeight - Math.max(220, pageHeight * 0.25);
    const candidates = [
      ...rootNode.querySelectorAll(
        "button, [role='button'], tp-yt-paper-icon-button, yt-icon-button",
      ),
    ].filter((element) => {
      if (!isVisible(element)) {
        return false;
      }

      const bounds = element.getBoundingClientRect();
      return bounds.bottom >= playerTop;
    });

    const scoredCandidates = candidates
      .map((element) => {
        const metadata = normalizeText(
          [
            element.id,
            element.className,
            element.getAttribute?.("aria-label"),
            element.getAttribute?.("title"),
            element.getAttribute?.("data-tooltip-text"),
          ].join(" "),
        );
        const iconMarkup = normalizeText(element.innerHTML);
        const circleCount = element.querySelectorAll?.("svg circle")?.length || 0;
        let score = 0;

        if (
          [
            "more actions",
            "mai multe actiuni",
            "more options",
            "mai multe optiuni",
            "action menu",
            "meniu actiuni",
          ].some((label) => metadata.includes(label))
        ) {
          score += 100;
        }
        if (element.getAttribute?.("aria-haspopup") === "menu") {
          score += 70;
        }
        if (/\b(menu|meniu|overflow)\b/.test(metadata)) {
          score += 45;
        }
        if (/more[_-]?(vert|vertical)|overflow|moremenu/.test(iconMarkup)) {
          score += 45;
        }
        if (circleCount >= 3) {
          score += 40;
        }

        return { element, score };
      })
      .filter(({ score }) => score >= 40)
      .sort((left, right) => right.score - left.score);

    return scoredCandidates[0]?.element ?? null;
  }

  function findNextTrackButton(rootNode, viewportHeight) {
    const directMatch = findVisible(rootNode, NEXT_TRACK_SELECTORS);
    if (directMatch) {
      return directMatch;
    }

    const pageHeight =
      viewportHeight ||
      globalThis.innerHeight ||
      globalThis.document?.documentElement?.clientHeight ||
      1000;
    const playerTop = pageHeight - Math.max(220, pageHeight * 0.25);
    const candidates = [
      ...rootNode.querySelectorAll(
        "button, [role='button'], tp-yt-paper-icon-button, yt-icon-button",
      ),
    ].filter((element) => {
      if (!isVisible(element)) {
        return false;
      }

      return element.getBoundingClientRect().bottom >= playerTop;
    });

    const scoredCandidates = candidates
      .map((element) => {
        const metadata = normalizeText(
          [
            element.id,
            element.className,
            element.getAttribute?.("aria-label"),
            element.getAttribute?.("title"),
            element.getAttribute?.("data-tooltip-text"),
          ].join(" "),
        );
        const iconMarkup = normalizeText(element.innerHTML);
        let score = 0;

        if (
          [
            "next song",
            "next track",
            "urmatoarea melodie",
            "melodia urmatoare",
            "piesa urmatoare",
          ].some((label) => metadata.includes(label))
        ) {
          score += 100;
        }
        if (/\bnext([_-]?button)?\b/.test(metadata)) {
          score += 80;
        }
        if (/skip[_-]?next|next[_-]?track/.test(iconMarkup)) {
          score += 60;
        }

        return { element, score };
      })
      .filter(({ score }) => score >= 60)
      .sort((left, right) => right.score - left.score);

    return scoredCandidates[0]?.element ?? null;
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
    findNextTrackButton,
    findPlayerMenuButton,
    findPlaylistOption,
    findVisible,
    findVisibleByText,
    getPlaylistOptionName,
    isNewPlaylistOption,
    isPlaylistSelected,
    isVisible,
    normalizeText,
    waitFor,
  };
});
