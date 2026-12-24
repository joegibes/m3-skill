# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright"]
# ///
"""Capture matching phone and desktop views of a static Material app in both themes."""
import argparse
import base64
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


DEVICES = (("phone", 390, 844), ("desktop", 1440, 900))
THEMES = ("light", "dark")


def print_screen_text(label, element):
    text = " | ".join(line.strip() for line in element.inner_text().splitlines() if line.strip())
    print(f"{label}: {text[:1200]}{'…' if len(text) > 1200 else ''}")


def contact_sheet(browser, device, states, output, before):
    """Keep each theme and overlay next to its counterpart at the same scale."""
    figures = []
    for state in states:
        for theme in THEMES:
            filename = f"{device}-{theme}{state}.png"
            views = [("Before", before), ("After", output)] if before else [("Draft", output)]
            for label, directory in views:
                data = base64.b64encode((directory / filename).read_bytes()).decode("ascii")
                caption = f"{label} · {device} · {theme} · {'open' if state else 'closed'}"
                figures.append(f'<figure><figcaption>{caption}</figcaption><img src="data:image/png;base64,{data}"></figure>')
    width = 390 if device == "phone" else 660
    page = browser.new_page(viewport={"width": 2 * width + 36, "height": 640})
    try:
        page.set_content(f"""<!doctype html><meta charset="utf-8"><style>
            body{{margin:12px;background:#eee;color:#171717;font:16px system-ui}}
            main{{display:grid;grid-template-columns:repeat(2,{width}px);gap:12px}}
            figure{{margin:0}}figcaption{{padding:0 0 4px}}img{{width:100%;display:block}}
            </style><main>{''.join(figures)}</main>""", wait_until="load")
        page.screenshot(path=output / f"{device}-review.png", full_page=True)
    finally:
        page.close()


def capture(browser, args, device, viewport, theme):
    # With a toggle, exercise the real action from a fresh light-mode session.
    context = browser.new_context(viewport=viewport, color_scheme="light" if args.toggle else theme)
    try:
        page = context.new_page()
        page.goto(args.file.resolve().as_uri())
        if args.toggle and theme == "dark":
            page.locator(args.toggle).first.click()
        page.evaluate("document.fonts.ready")
        actual = page.locator("html").get_attribute("data-theme")
        if actual in ("light", "dark") and actual != theme:
            raise ValueError(f"Expected {theme}, but the page selected {actual}. Check --toggle.")
        stem = f"{device}-{theme}"
        page.mouse.move(0, 0)
        page.screenshot(path=args.out / f"{stem}.png", animations="disabled")
        if device == "phone" and theme == "light":
            print_screen_text("Phone screen text", page.locator("body"))
        if args.open:
            page.locator(args.open).first.click()
            page.locator(args.overlay).first.wait_for(state="visible")
            page.mouse.move(0, 0)
            page.screenshot(path=args.out / f"{stem}-open.png", animations="disabled")
            if device == "phone" and theme == "light":
                print_screen_text("Open overlay text", page.locator(args.overlay).first)
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, required=True, help="Site entry HTML")
    parser.add_argument("--out", type=Path, required=True, help="Directory for this draft's PNGs")
    parser.add_argument("--before", type=Path, help="First draft directory to compare against this refinement")
    parser.add_argument("--toggle", help="Selector for the theme button, starting in light mode")
    parser.add_argument("--open", help="Selector that opens the overlay")
    parser.add_argument("--overlay", help="Selector for the visible open overlay")
    parser.add_argument("--executable-path", help="Optional installed Chromium executable")
    args = parser.parse_args()
    if bool(args.open) != bool(args.overlay):
        parser.error("Supply --open and --overlay together.")
    states = ("", "-open") if args.open else ("",)
    if args.before:
        if args.before.resolve() == args.out.resolve():
            parser.error("Use a separate output directory to preserve the first draft.")
        missing = [f"{device}-{theme}{state}.png" for device, _, _ in DEVICES
                   for theme in THEMES for state in states
                   if not (args.before / f"{device}-{theme}{state}.png").is_file()]
        if missing:
            parser.error(f"Incomplete first draft in {args.before}. Missing: {', '.join(missing)}")
    args.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable_path)
        try:
            for device, width, height in DEVICES:
                for theme in THEMES:
                    capture(browser, args, device, {"width": width, "height": height}, theme)
            for device, _, _ in DEVICES:
                contact_sheet(browser, device, states, args.out, args.before)
        finally:
            browser.close()
    for device, _, _ in DEVICES:
        print(f"Open {args.out.resolve() / (device + '-review.png')}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")
    main()
