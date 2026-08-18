const assert = require("node:assert/strict");
const test = require("node:test");
const automation = require("../src/playlist-automation.js");

function visibleElement(textContent = "") {
  return {
    id: "",
    className: "",
    innerHTML: "",
    textContent,
    getBoundingClientRect: () => ({
      top: 850,
      bottom: 874,
      width: 100,
      height: 24,
    }),
    getAttribute: () => null,
    hasAttribute: () => false,
    querySelector: () => null,
  };
}

test("normalizeText ignores casing, whitespace and Romanian diacritics", () => {
  assert.equal(automation.normalizeText("  SALVEAZĂ\n în   Playlist  "), "salveaza in playlist");
});

test("findVisibleByText recognizes Romanian save action", () => {
  const root = {
    querySelectorAll: () => [visibleElement("Salvează în playlist")],
  };

  const result = automation.findVisibleByText(
    root,
    ["menu-item"],
    automation.SAVE_TO_PLAYLIST_LABELS,
  );

  assert.equal(result.textContent, "Salvează în playlist");
});

test("findPlaylistOption requires an exact normalized playlist name", () => {
  const closeMatch = visibleElement("Chill Mix Extended");
  closeMatch.querySelector = () => ({ textContent: "Chill Mix Extended" });
  const exactMatch = visibleElement("CHILL MIX");
  exactMatch.querySelector = () => ({ textContent: "  Chill Mix " });
  const root = {
    querySelectorAll: () => [closeMatch, exactMatch],
  };

  assert.equal(automation.findPlaylistOption(root, "chill mix"), exactMatch);
});

test("isPlaylistSelected reads the native aria state", () => {
  const option = visibleElement();
  option.querySelector = () => ({
    checked: false,
    getAttribute: (name) => (name === "aria-checked" ? "true" : null),
    hasAttribute: () => false,
  });

  assert.equal(automation.isPlaylistSelected(option), true);
});

test("findPlayerMenuButton recognizes the current generic button markup", () => {
  const unrelatedButton = visibleElement();
  const menuButton = visibleElement();
  menuButton.getAttribute = (name) => {
    const attributes = {
      "aria-label": "Mai multe acțiuni",
      "aria-haspopup": "menu",
    };
    return attributes[name] ?? null;
  };
  const root = {
    querySelectorAll: (selector) =>
      selector.includes(",") ? [unrelatedButton, menuButton] : [],
  };

  assert.equal(automation.findPlayerMenuButton(root, 900), menuButton);
});

test("findNextTrackButton recognizes the player next control", () => {
  const unrelatedButton = visibleElement();
  const nextButton = visibleElement();
  nextButton.id = "next-button";
  nextButton.getAttribute = (name) =>
    name === "aria-label" ? "Melodia următoare" : null;
  const root = {
    querySelectorAll: (selector) =>
      selector.includes(",") ? [unrelatedButton, nextButton] : [],
  };

  assert.equal(automation.findNextTrackButton(root, 900), nextButton);
});

test("identifies the new-playlist action so it does not trigger a skip", () => {
  const option = visibleElement("Playlist nou");
  option.querySelector = () => ({ textContent: "Playlist nou" });

  assert.equal(automation.isNewPlaylistOption(option), true);
});
