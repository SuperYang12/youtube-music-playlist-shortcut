const assert = require("node:assert/strict");
const test = require("node:test");
const automation = require("../src/playlist-automation.js");

function visibleElement(textContent = "") {
  return {
    textContent,
    getBoundingClientRect: () => ({ width: 100, height: 24 }),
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

