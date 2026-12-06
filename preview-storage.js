// Sandboxed previews can keep demo preferences for the lifetime of the frame.
(() => {
  try {
    if (window.localStorage) return;
  } catch (error) {
    if (error.name !== 'SecurityError') throw error;
  }
  const values = new Map();
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem(key) { return values.get(String(key)) ?? null; },
      setItem(key, value) { values.set(String(key), String(value)); }
    }
  });
})();
