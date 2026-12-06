# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright"]
# ///
"""Capture matching phone and desktop views of a static Material app in both themes."""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright


def capture(browser, args, device, viewport, theme):
    # With a toggle, exercise the real action from a fresh light-mode session.
    context = browser.new_context(viewport=viewport, color_scheme="light" if args.toggle else theme)
    try:
        page = context.new_page()
        page.goto(args.file.resolve().as_uri())
        if args.toggle and theme == "dark":
            page.locator(args.toggle).click()
        page.evaluate("document.fonts.ready")
        actual = page.locator("html").get_attribute("data-theme")
        if actual in ("light", "dark") and actual != theme:
            raise ValueError(f"Expected {theme}, but the page selected {actual}. Check --toggle.")
        stem = f"{device}-{theme}"
        page.mouse.move(0, 0)
        page.screenshot(path=args.out / f"{stem}.png", animations="disabled")
        if args.open:
            page.locator(args.open).click()
            page.locator(args.overlay).wait_for(state="visible")
            page.mouse.move(0, 0)
            page.screenshot(path=args.out / f"{stem}-open.png", animations="disabled")
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, required=True, help="Site entry HTML")
    parser.add_argument("--out", type=Path, required=True, help="Directory for this draft's PNGs")
    parser.add_argument("--toggle", help="Selector for the theme button, starting in light mode")
    parser.add_argument("--open", help="Selector that opens the overlay")
    parser.add_argument("--overlay", help="Selector for the visible open overlay")
    parser.add_argument("--executable-path", help="Optional installed Chromium executable")
    args = parser.parse_args()
    if bool(args.open) != bool(args.overlay):
        parser.error("Supply --open and --overlay together.")
    args.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable_path)
        try:
            for device, width, height in (("phone", 390, 844), ("desktop", 1440, 900)):
                for theme in ("light", "dark"):
                    capture(browser, args, device, {"width": width, "height": height}, theme)
        finally:
            browser.close()
    print(args.out.resolve())


if __name__ == "__main__":
    main()
