/* Load with defer in a standalone static page. Existing controls retain their native input and listeners. */
(() => {
  const bare = 'input[type="range"]:not([data-native])';
  function enhance(input) {
    if (input.closest(".m3e-slider") || input.hasAttribute("orient") ||
        getComputedStyle(input).writingMode !== "horizontal-tb") return;
    const wrapper = document.createElement("span");
    wrapper.className = "m3e-slider m3e-auto-slider";
    wrapper.dataset.size = input.dataset.size || "s";
    const rail = document.createElement("span");
    rail.className = "m3e-slider-rail";
    rail.ariaHidden = "true";
    rail.innerHTML = '<span class="m3e-slider-active"></span><span class="m3e-slider-inactive"><span class="m3e-slider-stop"></span></span><span class="m3e-slider-handle"></span>';
    input.before(wrapper);
    wrapper.append(input, rail);
    function sync() {
      const min = input.min === "" ? 0 : Number(input.min);
      const max = input.max === "" ? 100 : Number(input.max);
      const fraction = max > min ? (input.valueAsNumber - min) / (max - min) : 0;
      wrapper.style.setProperty("--m3e-position", Math.max(0, Math.min(100, fraction * 100)) + "%");
    }
    input.addEventListener("input", sync);
    input.addEventListener("change", sync);
    input.form?.addEventListener("reset", () => requestAnimationFrame(sync));
    new MutationObserver(sync).observe(input, {attributes:true, attributeFilter:["value","min","max"]});
    sync();
  }
  function clearDuplicateLigature(text) {
    const icon = text.parentElement;
    if (icon?.matches(".m3e-symbol[data-icon]") && text.nodeValue.trim() === icon.dataset.icon) text.remove();
  }
  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) { clearDuplicateLigature(node); return; }
    if (!(node instanceof Element)) return;
    if (node.matches(bare)) enhance(node);
    else node.querySelectorAll(bare).forEach(enhance);
    const selector = ".m3e-symbol[data-icon]";
    const icons = node.matches(selector) ? [node] : node.querySelectorAll(selector);
    for (const icon of icons) {
      for (const child of Array.from(icon.childNodes)) {
        if (child.nodeType === Node.TEXT_NODE) clearDuplicateLigature(child);
      }
    }
  }
  visit(document.documentElement);
  new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(visit);
  }).observe(document.body, {childList:true, subtree:true});
})();

// Opt-in for native dialogs whose backdrop dismisses a sheet or a decision.
(() => {
  let pressedDialog = null;
  let pressedPointer = null;
  function backdropAt(event) {
    const dialog = event.target;
    if (!(dialog instanceof HTMLDialogElement) || !dialog.matches("[open][data-scrim-dismiss]")) return null;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const outside = event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
    return outside ? dialog : null;
  }
  document.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    pressedDialog = backdropAt(event);
    pressedPointer = event.pointerId;
  }, true);
  document.addEventListener("pointercancel", event => {
    if (event.pointerId === pressedPointer) pressedDialog = null;
  }, true);
  document.addEventListener("close", event => {
    if (event.target === pressedDialog) pressedDialog = null;
  }, true);
  document.addEventListener("click", event => {
    const dialog = pressedDialog;
    pressedDialog = null;
    if (!dialog || !event.detail || event.defaultPrevented) return;
    if (event.pointerId !== undefined && event.pointerId !== pressedPointer) return;
    if (backdropAt(event) === dialog) dialog.close();
  });
})();

(() => {
  const appearance = document.querySelector("#appearance");
  if (!appearance) return;
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  function usesDarkTheme() {
    return (document.documentElement.dataset.theme ?? (systemTheme.matches ? "dark" : "light")) === "dark";
  }
  function updateAppearance() {
    appearance.ariaLabel = usesDarkTheme() ? "Switch to light theme" : "Switch to dark theme";
    appearance.firstElementChild.dataset.icon = usesDarkTheme() ? "light_mode" : "dark_mode";
  }
  appearance.addEventListener("click", () => {
    document.documentElement.dataset.theme = usesDarkTheme() ? "light" : "dark";
    updateAppearance();
  });
  systemTheme.addEventListener("change", updateAppearance);
  updateAppearance();
})();
