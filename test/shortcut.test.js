const assert = require("node:assert/strict");
const test = require("node:test");
const shortcut = require("../src/shortcut.js");

test("uses Numpad 9 by default", () => {
  assert.deepEqual(shortcut.DEFAULT_SHORTCUT, {
    code: "Numpad9",
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
  });
  assert.equal(shortcut.formatShortcut(shortcut.DEFAULT_SHORTCUT), "Num 9");
});

test("captures a key together with its modifiers", () => {
  assert.deepEqual(
    shortcut.fromKeyboardEvent({
      code: "KeyM",
      ctrlKey: true,
      altKey: false,
      shiftKey: true,
      metaKey: false,
    }),
    {
      code: "KeyM",
      ctrlKey: true,
      altKey: false,
      shiftKey: true,
      metaKey: false,
    },
  );
});

test("does not capture a modifier by itself", () => {
  assert.equal(shortcut.fromKeyboardEvent({ code: "ShiftLeft" }), null);
});

test("matches the physical key and exact modifier state", () => {
  const configured = {
    code: "Numpad9",
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
  };

  assert.equal(shortcut.matchesEvent({ ...configured }, configured), true);
  assert.equal(
    shortcut.matchesEvent({ ...configured, shiftKey: true }, configured),
    false,
  );
});

test("recognizes editable page controls", () => {
  assert.equal(
    shortcut.isEditableTarget({ closest: (selector) => selector.includes("input") }),
    true,
  );
  assert.equal(shortcut.isEditableTarget({ closest: () => null }), false);
});
