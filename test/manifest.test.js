const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const manifest = JSON.parse(
  readFileSync(join(__dirname, "..", "manifest.json"), "utf8"),
);

test("manifest targets Chromium Manifest V3", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, "1.1.0");
  assert.equal(manifest.background.service_worker, "src/background.js");
});

test("shortcut and content scripts are wired", () => {
  assert.equal(
    manifest.commands["add-current-song"].suggested_key.default,
    "Alt+Shift+P",
  );
  assert.deepEqual(manifest.content_scripts[0].matches, [
    "https://music.youtube.com/*",
  ]);
  assert.deepEqual(manifest.content_scripts[0].js, [
    "src/shortcut.js",
    "src/playlist-automation.js",
    "src/content.js",
  ]);
});
