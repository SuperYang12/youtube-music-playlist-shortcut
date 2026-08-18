(function exposeShortcutHelpers(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  root.YtmShortcut = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createApi() {
  const DEFAULT_SHORTCUT = Object.freeze({
    code: "Numpad9",
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
  });
  const MODIFIER_CODES = new Set([
    "AltLeft",
    "AltRight",
    "ControlLeft",
    "ControlRight",
    "MetaLeft",
    "MetaRight",
    "ShiftLeft",
    "ShiftRight",
  ]);

  function normalizeShortcut(value) {
    if (!value || typeof value.code !== "string" || !value.code.trim()) {
      return { ...DEFAULT_SHORTCUT };
    }

    return {
      code: value.code,
      ctrlKey: value.ctrlKey === true,
      altKey: value.altKey === true,
      shiftKey: value.shiftKey === true,
      metaKey: value.metaKey === true,
    };
  }

  function fromKeyboardEvent(event) {
    if (!event?.code || MODIFIER_CODES.has(event.code)) {
      return null;
    }

    return normalizeShortcut(event);
  }

  function matchesEvent(event, shortcutValue) {
    const shortcut = normalizeShortcut(shortcutValue);
    return (
      event.code === shortcut.code &&
      event.ctrlKey === shortcut.ctrlKey &&
      event.altKey === shortcut.altKey &&
      event.shiftKey === shortcut.shiftKey &&
      event.metaKey === shortcut.metaKey
    );
  }

  function formatKeyCode(code) {
    if (code.startsWith("Numpad")) {
      return `Num ${code.slice(6)}`;
    }
    if (code.startsWith("Digit")) {
      return code.slice(5);
    }
    if (code.startsWith("Key")) {
      return code.slice(3);
    }

    const labels = {
      ArrowDown: "↓",
      ArrowLeft: "←",
      ArrowRight: "→",
      ArrowUp: "↑",
      Backquote: "`",
      Backslash: "\\",
      BracketLeft: "[",
      BracketRight: "]",
      Comma: ",",
      Equal: "=",
      Minus: "-",
      Period: ".",
      Quote: "'",
      Semicolon: ";",
      Slash: "/",
      Space: "Space",
    };
    return labels[code] || code;
  }

  function formatShortcut(shortcutValue) {
    const shortcut = normalizeShortcut(shortcutValue);
    const parts = [];
    if (shortcut.ctrlKey) parts.push("Ctrl");
    if (shortcut.altKey) parts.push("Alt");
    if (shortcut.shiftKey) parts.push("Shift");
    if (shortcut.metaKey) parts.push("Meta");
    parts.push(formatKeyCode(shortcut.code));
    return parts.join(" + ");
  }

  function isEditableTarget(target) {
    return Boolean(
      target?.closest?.(
        "input, textarea, select, [contenteditable='true'], [role='textbox']",
      ),
    );
  }

  return {
    DEFAULT_SHORTCUT,
    formatShortcut,
    fromKeyboardEvent,
    isEditableTarget,
    matchesEvent,
    normalizeShortcut,
  };
});
