# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright"]
# ///
"""Compare three Material Color Utilities schemes on a local app at 390 x 844."""
import argparse
import base64
from html import escape
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

from playwright.sync_api import Error, sync_playwright

SCHEMES = ("expressive", "vibrant", "tonal-spot")
MODES = ("light", "dark")
GENERATOR = Path(__file__).with_name("generate-theme.mjs")


def generate(seed, scheme):
    result = subprocess.run(
        ["node", str(GENERATOR), "--seed", seed, "--scheme", scheme],
        capture_output=True, check=False,
    )
    if result.returncode:
        raise ValueError(result.stderr.decode(errors="replace").strip())
    return result.stdout


def role_colors(css, mode):
    pairs = re.findall(r"--md-sys-color-([\w-]+):\s*light-dark\((#[\da-fA-F]+),\s*(#[\da-fA-F]+)\)", css.decode())
    return {role: light if mode == "light" else dark for role, light, dark in pairs}


def capture(browser, source, css, scheme, mode, output, expected):
    # Each capture starts with fresh storage and the same application state.
    context = browser.new_context(viewport={"width": 390, "height": 844},
                                  color_scheme=mode, reduced_motion="reduce")
    try:
        context.route(re.compile(r"^https?://"), lambda route: route.abort())
        page = context.new_page()
        page.goto(source.as_uri(), wait_until="load")
        encoded = base64.b64encode(css).decode("ascii")
        page.evaluate("""async encoded => {
          const links = [...document.querySelectorAll('link[rel~=stylesheet]')].filter(link =>
            new URL(link.href).pathname.split('/').pop() === 'theme.css' && !link.disabled);
          if (links.length !== 1) throw Error('Expected one active stylesheet link named theme.css; found ' + links.length);
          const link = links[0];
          await new Promise((resolve, reject) => {
            link.onload = resolve;
            link.onerror = () => reject(Error('Could not replace theme.css; check the page style CSP'));
            link.href = 'data:text/css;base64,' + encoded;
          });
        }""", encoded)
        # Probe the candidate on the document root through a real painted property.
        probe = """expected => {
          const el = document.createElement('span');
          el.style.setProperty('color','var(--md-sys-color-primary)','important');
          document.documentElement.append(el);
          const actual = getComputedStyle(el).color;
          el.style.setProperty('color',expected,'important');
          const ok = actual === getComputedStyle(el).color;
          el.remove();
          return ok;
        }"""
        if not page.evaluate(probe, expected):
            toggle = page.locator("#appearance")
            if toggle.count() == 1 and toggle.is_visible():
                toggle.click()
                page.mouse.move(0, 0)
        if not page.evaluate(probe, expected):
            raise ValueError(f"{scheme}/{mode}: root primary did not resolve to {expected}. "
                             "Check explicit appearance overrides and the theme link's media attribute.")
        page.evaluate("document.fonts.ready")
        page.screenshot(path=str(output), animations="disabled")
    finally:
        context.close()


def comparison(browser, directory, source, seed, palettes):
    rows = []
    for mode in MODES:
        for scheme in SCHEMES:
            colors = palettes[scheme, mode]
            swatches = "".join(
                f'<span style="background:{colors[role]};color:{colors[ink]}">{label}</span>'
                for label, role, ink in (
                    ("Primary", "primary-container", "on-primary-container"),
                    ("Secondary", "secondary-container", "on-secondary-container"),
                    ("Tertiary", "tertiary-container", "on-tertiary-container"),
                    ("Surface", "surface-container", "on-surface"),
                )
            )
            rows.append(f'<figure><figcaption>{scheme} · {mode} '
                        f'<a href="{scheme}.css">CSS</a></figcaption><div class="roles">{swatches}</div>'
                        f'<img src="{scheme}-{mode}.png" width="390" height="844" '
                        f'alt="{scheme} in {mode} mode"></figure>')
    html = f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>Theme comparison</title>
<style>*{{box-sizing:border-box}}body{{margin:16px;background:#eee;color:#191919;font:16px system-ui}}
h1{{font-size:20px}}main{{display:grid;grid-template-columns:repeat(3,390px);gap:16px}}
figure{{margin:0}}figcaption{{padding:4px 0 8px}}a{{float:right}}img{{display:block}}
.roles{{display:flex;margin-bottom:8px}}.roles span{{flex:1;padding:6px;text-align:center;font-size:12px}}</style>
<h1>{escape(source.name)} · {escape(seed)} · 390 × 844</h1><main>{''.join(rows)}</main></html>"""
    index = directory / "index.html"
    index.write_text(html, encoding="utf-8")
    page = browser.new_page(viewport={"width": 1234, "height": 844})
    try:
        page.goto(index.as_uri())
        page.screenshot(path=str(directory / "comparison.png"), full_page=True)
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", required=True, type=Path, help="Local app HTML with a linked theme.css")
    parser.add_argument("--seed", required=True, help="Six-digit hex color")
    parser.add_argument("--out", required=True, type=Path, help="Review directory")
    parser.add_argument("--executable-path", help="Optional installed Chromium executable")
    args = parser.parse_args()
    source, destination = args.file.resolve(), args.out.resolve()
    if not source.is_file():
        parser.error(f"Missing app page: {source}")
    if not re.fullmatch(r"#[0-9A-Fa-f]{6}", args.seed):
        parser.error("--seed must be a six-digit hex color, for example '#315DA8'")
    try:
        with tempfile.TemporaryDirectory() as tmp:
            staging = Path(tmp)
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(executable_path=args.executable_path)
                try:
                    palettes = {}
                    for scheme in SCHEMES:
                        css = generate(args.seed, scheme)
                        (staging / f"{scheme}.css").write_bytes(css)
                        for mode in MODES:
                            palette = role_colors(css, mode)
                            palettes[scheme, mode] = palette
                            capture(browser, source, css, scheme, mode, staging / f"{scheme}-{mode}.png", palette["primary"])
                    comparison(browser, staging, source, args.seed, palettes)
                finally:
                    browser.close()
            conflicts = [p.name for p in staging.iterdir() if (destination / p.name).exists()]
            if conflicts:
                raise ValueError(f"Choose a fresh review directory. Output already exists: {', '.join(conflicts)}")
            destination.mkdir(exist_ok=True, parents=True)
            for item in staging.iterdir():
                shutil.copyfile(item, destination / item.name)
    except (OSError, ValueError, Error) as exc:
        parser.exit(1, f"Theme comparison failed: {exc}\n")
    print(f"Open {(destination / 'index.html').as_uri()}")
    print("Choose a scheme and use its CSS file as the app's theme.css.")


if __name__ == "__main__":
    main()
