# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright"]
# ///
"""Sample rendered component states during real clicks at phone width."""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright


def trace_click(page, trigger, target):
    """Keep sampling the selector even if the application replaces its node."""
    button = page.locator(trigger).first
    button.scroll_into_view_if_needed()
    button.hover()
    page.evaluate("""selector => {
      const read = () => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const s = getComputedStyle(el), r = el.getBoundingClientRect();
        if (!r.width || !r.height || s.visibility !== 'visible' || r.bottom <= 0 ||
            r.top >= innerHeight || Number(s.opacity) === 0) return null;
        return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height),
          s.opacity, s.borderRadius, s.backgroundColor, s.color];
      };
      const trace = {before:read(), frames:[], clicked:false, done:false};
      document.addEventListener('click', () => { trace.clicked = true; }, {capture:true, once:true});
      window.__m3eMotionTrace = trace;
      const frame = () => {
        if (trace.clicked) trace.frames.push(read());
        if (!trace.done) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }""", target)
    button.click()
    page.wait_for_timeout(850)
    return page.evaluate("""() => {
      const t = window.__m3eMotionTrace;
      t.done = true;
      return [t.before, t.frames];
    }""")


def audit(browser, args):
    actions = []
    if args.choice:
        actions.append(("selection", args.choice, args.choice_target or args.choice))
    if args.sheet:
        actions.extend([("open", args.open, args.sheet), ("close", args.close, args.sheet)])
    failures = []
    normal_end = {}
    for mode in ("no-preference", "reduce"):
        context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion=mode)
        try:
            page = context.new_page()
            page.goto(args.file.resolve().as_uri())
            page.evaluate("document.fonts.ready")
            for name, trigger, target in actions:
                before, frames = trace_click(page, trigger, target)
                if not frames:
                    raise RuntimeError(f"No frames recorded after clicking {trigger}")
                distinct = {tuple(f) for f in frames if f is not None}
                after = frames[-1]
                state_changed = before != after
                if name == "open":
                    state_changed = before is None and after is not None
                elif name == "close":
                    state_changed = before is not None and after is None
                if mode == "no-preference":
                    normal_end[name] = after
                    passed = state_changed and len(distinct) >= 3 and frames[-3:] == [after] * 3
                else:
                    # Fades and color changes may stay; travel and resizing may not.
                    distinct = {f[:4] for f in distinct}
                    passed = state_changed and len(distinct) <= 2 and normal_end[name] == after
                print(f"{mode:13} {name:10} {len(distinct):2} distinct {'positions' if mode == 'reduce' else 'frames'}   {'PASS' if passed else 'FAIL'}")
                if not passed:
                    failures.append((mode, name))
        finally:
            context.close()
    return not failures


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, required=True)
    parser.add_argument("--choice", help="Clickable selector for an initially unselected choice")
    parser.add_argument("--choice-target", help="Its visible label or indicator if the input is transparent")
    parser.add_argument("--sheet", help="Overlay selector to track")
    parser.add_argument("--open", help="Trigger that opens the overlay")
    parser.add_argument("--close", help="Visible control that dismisses it")
    parser.add_argument("--executable-path", help="Optional installed Chromium executable")
    args = parser.parse_args()
    sheet_args = (args.sheet, args.open, args.close)
    if any(sheet_args) != all(sheet_args) or not (args.choice or args.sheet):
        parser.error("Supply --choice or the complete --sheet/--open/--close group, or both.")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable_path)
        try:
            return 0 if audit(browser, args) else 1
        finally:
            browser.close()


if __name__ == "__main__":
    raise SystemExit(main())
