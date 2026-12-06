#!/usr/bin/env python3
# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "playwright",
# ]
# ///
"""Headless Chromium Playwright verification suite for Material 3 Expressive v2 tokens & theme generator."""

from __future__ import annotations

import json
import math
import os
import re
import runpy
import shutil
import subprocess
import sys
import tempfile
from contextlib import contextmanager
from pathlib import Path
from types import SimpleNamespace
from typing import Any, Iterator

from playwright.sync_api import Browser, BrowserContext, Locator, Page, expect, sync_playwright

from m3e_controls import exercise_settings, role, size

REPO_ROOT = Path(__file__).resolve().parent.parent
SKILL_DIR = REPO_ROOT / "skills" / "material-3-expressive"
TOKENS_CSS = SKILL_DIR / "assets" / "m3e-tokens.css"
GENERATOR_SCRIPT = SKILL_DIR / "scripts" / "generate-theme.mjs"

SEED_CASES: list[tuple[str, str]] = [
    ("#3B5BA9", "expressive"),
    ("#165B3D", "expressive"),
    ("#006B61", "tonal-spot"),
    ("#B43E1A", "fidelity"),
]

CONTRAST_PAIRS: list[tuple[str, str]] = [
    ("--md-sys-color-primary", "--md-sys-color-on-primary"),
    ("--md-sys-color-primary-container", "--md-sys-color-on-primary-container"),
    ("--md-sys-color-secondary", "--md-sys-color-on-secondary"),
    ("--md-sys-color-secondary-container", "--md-sys-color-on-secondary-container"),
    ("--md-sys-color-tertiary", "--md-sys-color-on-tertiary"),
    ("--md-sys-color-tertiary-container", "--md-sys-color-on-tertiary-container"),
    ("--md-sys-color-surface", "--md-sys-color-on-surface"),
    ("--md-sys-color-error", "--md-sys-color-on-error"),
    ("--md-sys-color-error-container", "--md-sys-color-on-error-container"),
    ("--md-custom-color-success", "--md-custom-color-on-success"),
    ("--md-custom-color-success-container", "--md-custom-color-on-success-container"),
    ("--md-custom-color-warning", "--md-custom-color-on-warning"),
    ("--md-custom-color-warning-container", "--md-custom-color-on-warning-container"),
]

ELEVATION_ROLES: list[str] = [
    "--md-sys-color-surface",
    "--md-sys-color-surface-container-low",
    "--md-sys-color-surface-container",
    "--md-sys-color-surface-container-high",
    "--md-sys-color-surface-container-highest",
]

MOTION_DURATION_TOKENS: list[tuple[str, str]] = [
    ("--md-sys-motion-duration-spatial-fast", "350ms"),
    ("--md-sys-motion-duration-spatial-default", "500ms"),
    ("--md-sys-motion-duration-spatial-slow", "650ms"),
    ("--md-sys-motion-duration-effects-fast", "150ms"),
    ("--md-sys-motion-duration-effects-default", "200ms"),
    ("--md-sys-motion-duration-effects-slow", "300ms"),
    ("--md-sys-motion-duration-standard-spatial-fast", "350ms"),
]


class PageSession:
    """Tracks console errors, uncaught pageerrors, and failed requests for one page."""

    def __init__(self, page: Page, label: str) -> None:
        self.page = page
        self.label = label
        self.errors: list[str] = []
        page.on("pageerror", self._on_pageerror)
        page.on("console", self._on_console)
        page.on("requestfailed", self._on_requestfailed)

    def _on_pageerror(self, err: Any) -> None:
        self.errors.append(f"[{self.label}] pageerror: {err}")

    def _on_console(self, msg: Any) -> None:
        if msg.type == "error":
            self.errors.append(f"[{self.label}] console.error: {msg.text}")

    def _on_requestfailed(self, req: Any) -> None:
        self.errors.append(f"[{self.label}] requestfailed: {req.url} ({req.failure})")

    def assert_clean(self) -> None:
        if self.errors:
            raise AssertionError("Runtime errors detected:\n  " + "\n  ".join(self.errors))


@contextmanager
def open_html_file(
    browser: Browser,
    html_path: Path,
    label: str,
    width: int = 1280,
    height: int = 900,
    color_scheme: str = "light",
    reduced_motion: str = "no-preference",
) -> Iterator[tuple[BrowserContext, PageSession]]:
    context = browser.new_context(
        viewport={"width": width, "height": height},
        color_scheme=color_scheme,
        reduced_motion=reduced_motion,
    )
    page = context.new_page()
    session = PageSession(page, f"{label}/{color_scheme}/{reduced_motion}")
    try:
        page.goto(html_path.resolve().as_uri(), wait_until="load")
        session.assert_clean()
        yield context, session
        session.assert_clean()
    finally:
        context.close()


def parse_css_color(color_str: str) -> tuple[float, float, float, float]:
    """Parse computed CSS color string into (r, g, b, a) with RGB in [0, 255], alpha in [0, 1]."""
    s = color_str.strip().lower()
    if s == "transparent":
        return (0.0, 0.0, 0.0, 0.0)

    rgb_match = re.match(r"^rgba?\((.+)\)$", s)
    if rgb_match:
        inner = rgb_match.group(1).strip()
        if "/" in inner:
            rgb_part, alpha_part = inner.split("/", 1)
            parts = rgb_part.replace(",", " ").split()
            a_str = alpha_part.strip()
            alpha = float(a_str[:-1]) / 100.0 if a_str.endswith("%") else float(a_str)
        else:
            parts = [p.strip() for p in inner.replace(",", " ").split()]
            alpha = float(parts[3]) if len(parts) == 4 else 1.0
        return (
            float(parts[0]),
            float(parts[1]),
            float(parts[2]),
            max(0.0, min(1.0, alpha)),
        )

    srgb_match = re.match(r"^color\(srgb\s+(.+)\)$", s)
    if srgb_match:
        inner = srgb_match.group(1).strip()
        if "/" in inner:
            rgb_part, alpha_part = inner.split("/", 1)
            parts = rgb_part.split()
            a_str = alpha_part.strip()
            alpha = float(a_str[:-1]) / 100.0 if a_str.endswith("%") else float(a_str)
        else:
            parts = inner.split()
            alpha = 1.0
        return (
            float(parts[0]) * 255.0,
            float(parts[1]) * 255.0,
            float(parts[2]) * 255.0,
            max(0.0, min(1.0, alpha)),
        )

    raise ValueError(f"Unsupported computed CSS color format: {color_str!r}")


def alpha_composite(
    fg: tuple[float, float, float, float], bg: tuple[float, float, float, float]
) -> tuple[float, float, float, float]:
    """Porter-Duff source-over composite fg over bg."""
    fa = fg[3]
    ba = bg[3]
    out_a = fa + ba * (1.0 - fa)
    if out_a <= 0.0:
        return (0.0, 0.0, 0.0, 0.0)
    return (
        (fg[0] * fa + bg[0] * ba * (1.0 - fa)) / out_a,
        (fg[1] * fa + bg[1] * ba * (1.0 - fa)) / out_a,
        (fg[2] * fa + bg[2] * ba * (1.0 - fa)) / out_a,
        out_a,
    )


def relative_luminance(rgb: tuple[float, float, float]) -> float:
    """Compute exact WCAG 2.2 relative luminance from sRGB 0..255 tuple."""

    def linearize(channel_8bit: float) -> float:
        c = max(0.0, min(1.0, channel_8bit / 255.0))
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    r = linearize(rgb[0])
    g = linearize(rgb[1])
    b = linearize(rgb[2])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(
    fg_rgb: tuple[float, float, float], bg_rgb: tuple[float, float, float]
) -> float:
    """Compute WCAG 2.2 contrast ratio between two opaque sRGB tuples."""
    l1 = relative_luminance(fg_rgb)
    l2 = relative_luminance(bg_rgb)
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)


def lab_chroma(rgb: tuple[float, float, float]) -> float:
    """Compute CIE L*a*b* chroma C*ab from sRGB 0..255 tuple."""

    def linearize(c8: float) -> float:
        c = max(0.0, min(1.0, c8 / 255.0))
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    r = linearize(rgb[0])
    g = linearize(rgb[1])
    b = linearize(rgb[2])
    x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047
    y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.0
    z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883

    def f(t: float) -> float:
        return t ** (1.0 / 3.0) if t > 0.008856 else (7.787 * t + 16.0 / 116.0)

    fx, fy, fz = f(x), f(y), f(z)
    a = 500.0 * (fx - fy)
    b_star = 200.0 * (fy - fz)
    return math.hypot(a, b_star)


def hsv_saturation(rgb: tuple[float, float, float]) -> float:
    r, g, b = (c / 255.0 for c in rgb)
    mx = max(r, g, b)
    mn = min(r, g, b)
    return 0.0 if mx == 0.0 else (mx - mn) / mx


def rgb_to_hex(rgb: tuple[float, float, float]) -> str:
    r = max(0, min(255, round(rgb[0])))
    g = max(0, min(255, round(rgb[1])))
    b = max(0, min(255, round(rgb[2])))
    return f"#{r:02x}{g:02x}{b:02x}"


def resolve_effective_colors(
    locator: Locator,
) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    """Resolve computed foreground and effective opaque background via ancestor compositing."""
    info = locator.evaluate(
        """(el) => {
          const cs = getComputedStyle(el);
          const bgChain = [];
          let cur = el;
          while (cur) {
            bgChain.push(getComputedStyle(cur).backgroundColor);
            cur = cur.parentElement;
          }
          return { fg: cs.color, bgChain };
        }"""
    )
    eff_bg: tuple[float, float, float, float] = (255.0, 255.0, 255.0, 1.0)
    for bg_str in reversed(info["bgChain"]):
        layer = parse_css_color(bg_str)
        if layer[3] >= 0.9999:
            eff_bg = (layer[0], layer[1], layer[2], 1.0)
        elif layer[3] > 0.0:
            eff_bg = alpha_composite(layer, eff_bg)

    fg_raw = parse_css_color(info["fg"])
    eff_fg = alpha_composite(fg_raw, eff_bg) if fg_raw[3] < 0.9999 else fg_raw
    return (eff_fg[:3], eff_bg[:3])


def run_generator(args: list[str]) -> str:
    proc = subprocess.run(
        ["node", str(GENERATOR_SCRIPT), *args],
        capture_output=True,
        text=True,
        check=True,
    )
    return proc.stdout


def build_seed_harness_html(tmp_dir: Path, name: str, theme_css_path: Path | None) -> Path:
    theme_link = (
        f'<link rel="stylesheet" href="{theme_css_path.resolve().as_uri()}">'
        if theme_css_path is not None
        else ""
    )
    pair_blocks = "\n".join(
        f'  <div class="pair" data-bg="{bg}" data-fg="{fg}" '
        f'style="background-color: var({bg}); color: var({fg}); padding: 12px 16px;">'
        f"{bg} / {fg}</div>"
        for bg, fg in CONTRAST_PAIRS
    )
    elev_blocks = "\n".join(
        f'  <div class="elev" data-role="{role}" '
        f'style="background-color: var({role}); color: var(--md-sys-color-on-surface); padding: 12px 16px;">'
        f"{role}</div>"
        for role in ELEVATION_ROLES
    )
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{name}</title>
  <link rel="stylesheet" href="{TOKENS_CSS.resolve().as_uri()}">
  {theme_link}
  <style>
    body {{
      margin: 0;
      padding: 24px;
      background-color: var(--md-sys-color-surface);
      color: var(--md-sys-color-on-surface);
      font-family: var(--md-ref-typeface-plain);
    }}
    #primary-cta {{
      display: inline-flex;
      align-items: center;
      height: 40px;
      padding: 0 16px;
      border-radius: var(--md-sys-shape-corner-full);
      background-color: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
      border: none;
    }}
  </style>
</head>
<body>
  <button id="primary-cta" type="button">Continue</button>
  <section id="contrast-pairs">
{pair_blocks}
  </section>
  <section id="elevation-tiers">
{elev_blocks}
  </section>
</body>
</html>
"""
    out_path = tmp_dir / f"{name}.html"
    out_path.write_text(html, encoding="utf-8")
    return out_path


def verify_light_dark_states(browser: Browser, tmp_dir: Path) -> str:
    html_path = build_seed_harness_html(tmp_dir, "tokens-states", None)

    # 1. OS light
    with open_html_file(browser, html_path, "tokens", color_scheme="light") as (_ctx, session):
        page = session.page
        _, surface_light = resolve_effective_colors(page.locator("body"))
        _, cta_light = resolve_effective_colors(page.locator("#primary-cta"))
        assert rgb_to_hex(surface_light) == "#faf8ff", f"Expected #faf8ff, got {rgb_to_hex(surface_light)}"
        assert rgb_to_hex(cta_light) == "#3c5caa", f"Expected #3c5caa, got {rgb_to_hex(cta_light)}"

        # 4. data-theme="dark" overriding light OS
        page.evaluate("() => document.documentElement.setAttribute('data-theme', 'dark')")
        page.wait_for_timeout(40)
        _, surface_forced_dark = resolve_effective_colors(page.locator("body"))
        _, cta_forced_dark = resolve_effective_colors(page.locator("#primary-cta"))
        assert rgb_to_hex(surface_forced_dark) == "#090e1b", (
            f"data-theme='dark' override failed: {rgb_to_hex(surface_forced_dark)}"
        )
        assert rgb_to_hex(cta_forced_dark) == "#afc2fe", (
            f"data-theme='dark' CTA override failed: {rgb_to_hex(cta_forced_dark)}"
        )

    # 2. OS dark
    with open_html_file(browser, html_path, "tokens", color_scheme="dark") as (_ctx, session):
        page = session.page
        _, surface_dark = resolve_effective_colors(page.locator("body"))
        _, cta_dark = resolve_effective_colors(page.locator("#primary-cta"))
        assert rgb_to_hex(surface_dark) == "#090e1b", f"Expected #090e1b, got {rgb_to_hex(surface_dark)}"
        assert rgb_to_hex(cta_dark) == "#afc2fe", f"Expected #afc2fe, got {rgb_to_hex(cta_dark)}"

        # 3. data-theme="light" overriding dark OS
        page.evaluate("() => document.documentElement.setAttribute('data-theme', 'light')")
        page.wait_for_timeout(40)
        _, surface_forced_light = resolve_effective_colors(page.locator("body"))
        _, cta_forced_light = resolve_effective_colors(page.locator("#primary-cta"))
        assert rgb_to_hex(surface_forced_light) == "#faf8ff", (
            f"data-theme='light' override failed: {rgb_to_hex(surface_forced_light)}"
        )
        assert rgb_to_hex(cta_forced_light) == "#3c5caa", (
            f"data-theme='light' CTA override failed: {rgb_to_hex(cta_forced_light)}"
        )

    return "4/4 states verified (#faf8ff <-> #090e1b, #3c5caa <-> #afc2fe)"


def verify_dark_tonal_elevation(browser: Browser, tmp_dir: Path) -> str:
    summaries: list[str] = []
    for idx, (seed, scheme) in enumerate(SEED_CASES):
        css_text = run_generator(["--seed", seed, "--scheme", scheme])
        css_path = tmp_dir / f"elev-{idx}.css"
        css_path.write_text(css_text, encoding="utf-8")
        html_path = build_seed_harness_html(tmp_dir, f"elev-{idx}", css_path)

        with open_html_file(browser, html_path, f"elev-{seed}", color_scheme="dark") as (_ctx, session):
            page = session.page
            lums: list[tuple[str, float, str]] = []
            for role in ELEVATION_ROLES:
                loc = page.locator(f'.elev[data-role="{role}"]')
                _, bg_rgb = resolve_effective_colors(loc)
                lums.append((role.removeprefix("--md-sys-color-"), relative_luminance(bg_rgb), rgb_to_hex(bg_rgb)))

            for i in range(len(lums) - 1):
                cur_name, cur_l, cur_hex = lums[i]
                nxt_name, nxt_l, nxt_hex = lums[i + 1]
                assert cur_l < nxt_l, (
                    f"{seed}/{scheme} dark elevation not strictly increasing: "
                    f"{cur_name}={cur_hex}(L={cur_l:.5f}) >= {nxt_name}={nxt_hex}(L={nxt_l:.5f})"
                )
            summaries.append(f"{seed}/{scheme}({lums[0][2]}<{lums[-1][2]})")

    return "; ".join(summaries)


def verify_wcag_contrast_all_seeds(browser: Browser, tmp_dir: Path) -> str:
    total_checks = 0
    min_ratio = 999.0
    min_desc = ""

    for idx, (seed, scheme) in enumerate(SEED_CASES):
        css_text = run_generator(["--seed", seed, "--scheme", scheme])
        css_path = tmp_dir / f"contrast-{idx}.css"
        css_path.write_text(css_text, encoding="utf-8")
        html_path = build_seed_harness_html(tmp_dir, f"contrast-{idx}", css_path)

        for mode in ("light", "dark"):
            with open_html_file(browser, html_path, f"contrast-{seed}", color_scheme=mode) as (_ctx, session):
                page = session.page
                for bg_var, fg_var in CONTRAST_PAIRS:
                    loc = page.locator(f'.pair[data-bg="{bg_var}"]')
                    fg_rgb, bg_rgb = resolve_effective_colors(loc)
                    ratio = contrast_ratio(fg_rgb, bg_rgb)
                    total_checks += 1
                    if ratio < min_ratio:
                        min_ratio = ratio
                        min_desc = f"{seed}/{scheme}/{mode} {bg_var}"
                    assert ratio >= 4.5, (
                        f"Contrast < 4.5:1 for {seed}/{scheme}/{mode} {fg_var} on {bg_var}: "
                        f"{ratio:.2f}:1 (fg={rgb_to_hex(fg_rgb)}, bg={rgb_to_hex(bg_rgb)})"
                    )

    return f"{total_checks} rendered pairs >= 4.5:1 (min={min_ratio:.2f}:1 at {min_desc})"


def verify_non_neon_custom_success(browser: Browser, tmp_dir: Path) -> str:
    checked: list[str] = []
    for idx, seed in enumerate(["#165B3D", "#3B5BA9", "#006B61"]):
        css_text = run_generator(["--seed", seed, "--scheme", "expressive"])
        css_path = tmp_dir / f"custom-{idx}.css"
        css_path.write_text(css_text, encoding="utf-8")
        html_path = build_seed_harness_html(tmp_dir, f"custom-{idx}", css_path)

        for mode in ("light", "dark"):
            with open_html_file(browser, html_path, f"custom-{seed}", color_scheme=mode) as (_ctx, session):
                page = session.page
                loc = page.locator('.pair[data-bg="--md-custom-color-success-container"]')
                _, bg_rgb = resolve_effective_colors(loc)
                bg_hex = rgb_to_hex(bg_rgb)
                chroma = lab_chroma(bg_rgb)
                g_minus_r = bg_rgb[1] - bg_rgb[0]
                assert chroma <= 32.0, (
                    f"{seed} {mode} success-container {bg_hex} CIE Lab chroma {chroma:.2f} > 32.0"
                )
                assert g_minus_r <= 70.0, (
                    f"{seed} {mode} success-container {bg_hex} G-R={g_minus_r:.1f} > 70 (neon green)"
                )
                if mode == "light":
                    sat = hsv_saturation(bg_rgb)
                    assert sat <= 0.30, (
                        f"{seed} light success-container {bg_hex} HSV saturation {sat:.3f} > 0.30"
                    )
                    checked.append(f"{seed}={bg_hex}(C={chroma:.1f})")

    return f"light & dark non-neon verified: {', '.join(checked)}"


def verify_tailwind_and_host_isolation(browser: Browser, tmp_dir: Path) -> str:
    # Part A: Tailwind v4 @theme CSS parsing sanity
    tw_css = run_generator(["--seed", "#165B3D", "--format", "tailwind"])
    tw_path = tmp_dir / "theme-tailwind.css"
    tw_path.write_text(tw_css, encoding="utf-8")

    # Verify @theme block maps all 53 --color-* vars cleanly when evaluated as CSS custom properties
    tw_as_root_css = re.sub(r"@theme\s*\{", ":root {", tw_css)
    tw_eval_path = tmp_dir / "theme-tailwind-eval.css"
    tw_eval_path.write_text(tw_as_root_css, encoding="utf-8")

    tw_html = tmp_dir / "tailwind-sanity.html"
    tw_html.write_text(
        f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tailwind v4 @theme sanity</title>
  <link rel="stylesheet" href="{TOKENS_CSS.resolve().as_uri()}">
  <link rel="stylesheet" href="{tw_path.resolve().as_uri()}">
</head>
<body style="background-color: var(--md-sys-color-surface); color: var(--md-sys-color-on-surface);">
  <div id="tw-primary" style="background-color: var(--md-sys-color-primary); color: var(--md-sys-color-on-primary);">Primary</div>
</body>
</html>
""",
        encoding="utf-8",
    )

    with open_html_file(browser, tw_html, "tailwind-raw", color_scheme="light") as (_ctx, session):
        page = session.page
        _, p_rgb = resolve_effective_colors(page.locator("#tw-primary"))
        assert rgb_to_hex(p_rgb) != "#3c5caa", (
            "Tailwind CSS output failed to override default #3B5BA9 primary with #165B3D primary"
        )
        tw_check = page.evaluate(
            """(text) => {
              const style = document.createElement('style');
              style.textContent = text;
              document.head.appendChild(style);
              const cs = getComputedStyle(document.documentElement);
              return {
                colorPrimary: cs.getPropertyValue('--color-primary').trim(),
                colorSuccessContainer: cs.getPropertyValue('--color-success-container').trim(),
                colorSurfaceHighest: cs.getPropertyValue('--color-surface-container-highest').trim()
              };
            }""",
            tw_as_root_css,
        )
        assert tw_check["colorPrimary"].startswith("light-dark("), (
            f"@theme --color-primary failed to resolve: {tw_check}"
        )
        assert tw_check["colorSuccessContainer"].startswith("light-dark("), (
            f"@theme --color-success-container failed to resolve: {tw_check}"
        )
        assert tw_check["colorSurfaceHighest"].startswith("light-dark("), (
            f"@theme --color-surface-container-highest failed to resolve: {tw_check}"
        )

    # Part B: --root .m3e host isolation
    scoped_css = run_generator(["--seed", "#165B3D", "--root", ".m3e"])
    scoped_path = tmp_dir / "theme-scoped.css"
    scoped_path.write_text(scoped_css, encoding="utf-8")

    host_html = tmp_dir / "host-isolation.html"
    host_html.write_text(
        f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Host isolation</title>
  <style id="host-styles">
    body {{
      margin: 24px;
      font-family: Georgia, serif;
      background-color: #faf5eb;
      color: #202020;
    }}
    .host-btn {{
      font-family: Georgia, serif;
      font-size: 16px;
      padding: 11px 19px;
      border: 2px solid #786e5a;
      border-radius: 3px;
      background-color: #fff8dc;
      color: #1a1a1a;
    }}
  </style>
  <link id="m3e-scoped-css" rel="stylesheet" href="{scoped_path.resolve().as_uri()}">
  <style id="m3e-widget-styles">
    .m3e {{
      font-family: "Google Sans Flex", "Roboto Flex", system-ui, sans-serif;
      background-color: var(--md-sys-color-surface);
      color: var(--md-sys-color-on-surface);
      padding: 16px;
      border-radius: 20px;
    }}
    .m3e-action {{
      height: 40px;
      padding: 0 16px;
      border: none;
      border-radius: 9999px;
      background-color: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
    }}
  </style>
</head>
<body>
  <button class="host-btn" type="button">Host action</button>
  <section class="m3e">
    <button class="m3e-action" type="button">M3E action</button>
  </section>
</body>
</html>
""",
        encoding="utf-8",
    )

    with open_html_file(browser, host_html, "host-isolation", color_scheme="light") as (_ctx, session):
        page = session.page
        host_props_js = """() => {
          const btn = document.querySelector('.host-btn');
          const cs = getComputedStyle(btn);
          return {
            fontFamily: cs.fontFamily,
            paddingTop: cs.paddingTop,
            paddingRight: cs.paddingRight,
            paddingBottom: cs.paddingBottom,
            paddingLeft: cs.paddingLeft,
            borderTopWidth: cs.borderTopWidth,
            borderTopColor: cs.borderTopColor,
            borderRadius: cs.borderRadius,
            backgroundColor: cs.backgroundColor,
            color: cs.color
          };
        }"""

        host_with_m3e = page.evaluate(host_props_js)
        page.evaluate("() => { document.getElementById('m3e-scoped-css').disabled = true; }")
        page.wait_for_timeout(30)
        host_without_m3e = page.evaluate(host_props_js)
        assert host_with_m3e == host_without_m3e, (
            f".host-btn style mutated when .m3e theme CSS loaded: {host_with_m3e} != {host_without_m3e}"
        )

        page.evaluate("() => { document.getElementById('m3e-scoped-css').disabled = false; }")
        page.wait_for_timeout(30)

        _, m3e_light_surface = resolve_effective_colors(page.locator(".m3e"))
        _, m3e_light_btn = resolve_effective_colors(page.locator(".m3e-action"))
        assert relative_luminance(m3e_light_surface) > 0.7, (
            f"Expected light .m3e surface, got {rgb_to_hex(m3e_light_surface)}"
        )

        # Toggle .m3e[data-theme="dark"] independently from light host
        page.evaluate("() => document.querySelector('.m3e').setAttribute('data-theme', 'dark')")
        page.wait_for_timeout(40)

        _, m3e_dark_surface = resolve_effective_colors(page.locator(".m3e"))
        _, m3e_dark_btn = resolve_effective_colors(page.locator(".m3e-action"))
        assert relative_luminance(m3e_dark_surface) < 0.05, (
            f".m3e[data-theme='dark'] failed to switch to dark surface: {rgb_to_hex(m3e_dark_surface)}"
        )
        assert m3e_dark_btn != m3e_light_btn, ".m3e-action primary did not update in dark mode"

        host_after_dark_m3e = page.evaluate(host_props_js)
        assert host_after_dark_m3e == host_with_m3e, (
            f".host-btn changed after toggling .m3e[data-theme='dark']: {host_after_dark_m3e}"
        )

    return "Tailwind @theme parsed cleanly; .host-btn isolated across .m3e load & [data-theme='dark']"


def verify_reduced_motion(browser: Browser, tmp_dir: Path) -> str:
    html_path = build_seed_harness_html(tmp_dir, "motion-check", None)

    with open_html_file(
        browser, html_path, "motion", color_scheme="light", reduced_motion="no-preference"
    ) as (_ctx, session):
        page = session.page
        normal_vals = page.evaluate(
            """(names) => {
              const cs = getComputedStyle(document.documentElement);
              return Object.fromEntries(names.map(n => [n, cs.getPropertyValue(n).trim()]));
            }""",
            [name for name, _ in MOTION_DURATION_TOKENS],
        )
        for name, expected in MOTION_DURATION_TOKENS:
            assert normal_vals[name] == expected, (
                f"Normal motion {name} expected {expected!r}, got {normal_vals[name]!r}"
            )

    with open_html_file(
        browser, html_path, "motion", color_scheme="light", reduced_motion="reduce"
    ) as (_ctx, session):
        page = session.page
        reduced_vals = page.evaluate(
            """(names) => {
              const cs = getComputedStyle(document.documentElement);
              return Object.fromEntries(names.map(n => [n, cs.getPropertyValue(n).trim()]));
            }""",
            [name for name, _ in MOTION_DURATION_TOKENS],
        )
        for name, _ in MOTION_DURATION_TOKENS:
            assert reduced_vals[name] == "0.01ms", (
                f"Reduced motion {name} expected '0.01ms', got {reduced_vals[name]!r}"
            )

    return f"All {len(MOTION_DURATION_TOKENS)} --md-sys-motion-duration-* tokens collapse to 0.01ms"


def check_tile_and_sheet(page: Page) -> None:
    tile = page.locator("#tile")
    tile.hover()
    layer_matches = """opacity => {
        const tile = document.querySelector('#tile');
        const layer = getComputedStyle(tile, '::before');
        return layer.content === '""' && layer.backgroundColor === getComputedStyle(tile).color &&
            layer.inset === '0px' && Number(layer.opacity) === opacity;
    }"""
    page.wait_for_function(layer_matches, arg=.08)
    page.mouse.down()
    try:
        page.wait_for_function(layer_matches, arg=.10)
    finally:
        page.mouse.up()

    sheet = page.locator("#settings")
    # Seek through the actual translate transition so a slow frame cannot hide overshoot.
    gap = sheet.evaluate("""sheet => {
        const slide = sheet.getAnimations().find(a => a.transitionProperty === 'translate');
        if (!slide) throw new Error('Missing sheet entry transition');
        slide.pause();
        const duration = slide.effect.getTiming().duration;
        let gap = 0;
        for (let frame = 0; frame <= 50; frame++) {
            slide.currentTime = duration * frame / 50;
            gap = Math.max(gap, innerHeight - sheet.getBoundingClientRect().bottom);
        }
        slide.finish();
        return gap;
    }""")
    assert gap <= .5, f"Sheet entry exposed {gap}px at the bottom edge"

    # Override only the spatial tokens to verify all three properties follow the theme.
    thumb = sheet.locator(".m3e-switch-thumb")
    thumb.evaluate("""el => {
        el.style.setProperty('--md-sys-motion-duration-spatial-fast', '420ms');
        el.style.setProperty('--md-sys-motion-spatial-fast', 'ease-in-out');
    }""")
    expect(thumb).to_have_css("transition-property", "left, width, height")
    expect(thumb).to_have_css("transition-duration", "0.42s, 0.42s, 0.42s")
    expect(thumb).to_have_css("transition-timing-function", "ease-in-out, ease-in-out, ease-in-out")
    thumb.evaluate("el => el.removeAttribute('style')")

    box = sheet.bounding_box()
    x = box["x"] + box["width"] / 2
    padding_y = box["y"] + box["height"] - 5
    scrim_y = box["y"] - 20
    assert sheet.evaluate("(el, [x, y]) => document.elementFromPoint(x, y) === el", [x, padding_y])
    page.mouse.click(x, padding_y)
    expect(sheet).to_have_js_property("open", True)
    for start, end in ((padding_y, scrim_y), (scrim_y, padding_y)):
        page.mouse.move(x, start)
        page.mouse.down()
        page.mouse.move(x, end)
        page.mouse.up()
        expect(sheet).to_have_js_property("open", True)
    page.mouse.click(x, scrim_y)
    expect(sheet).to_be_hidden()
    expect(tile).to_be_focused()
    tile.click()
    switch = sheet.get_by_role("switch")
    checkmark = thumb.locator('[data-icon="check"]')
    original = switch.is_checked()
    switch.set_checked(False)
    expect(checkmark).to_be_hidden()
    expect(thumb).to_have_css("width", "16px")
    switch.set_checked(True)
    expect(checkmark).to_be_visible()
    handle = sheet.locator(".m3e-slider-handle")
    sheet.get_by_role("slider").hover()
    page.mouse.down()
    try:
        assert handle.bounding_box()["width"] == 2
    finally:
        page.mouse.up()
    assert handle.bounding_box()["width"] == 4
    switch.set_checked(original)
    sheet.get_by_role("button", name="Close settings").click()
    expect(sheet).to_be_hidden()


def verify_settings(browser: Browser, install: Path) -> str:
    for theme in ("light", "dark"):
        with open_html_file(browser, install / "assets/recipes/settings.html", "settings",
                            width=390, height=844, color_scheme=theme) as (_, session):
            check_tile_and_sheet(session.page)
            exercise_settings(session.page, all_sizes=True)
    return "both themes: tile state layers, switch motion, sheet entry and scrim gestures, five slider sizes and retained value"


def verify_commands(browser: Browser, install: Path) -> str:
    for theme in ("light", "dark"):
        with open_html_file(browser, install / "assets/recipes/commands.html", "commands",
                            width=390, height=844, color_scheme=theme) as (_, session):
            page = session.page
            add = page.locator("#add")
            clear = page.locator("#clear")
            chip = page.locator(".m3e-chip")
            bar = page.locator(".m3e-app-bar")
            cards = page.locator("#items button")
            group = page.locator(".m3e-connected-group")
            choice = group.locator("label")
            role(bar, "backgroundColor", "surface")
            size(page.locator(".m3e-icon-button"), 40, 40)
            expect(chip).to_have_css("height", "32px")
            expect(chip).to_have_css("border-radius", "8px")
            expect(add).to_have_css("height", "40px")
            expect(page.locator(".m3e-standard-group")).to_have_css("gap", "12px")
            expect(group).to_have_css("gap", "2px")
            assert abs(group.bounding_box()["width"] - 358) < .51, "Group should span the mobile content row"
            role(choice.first, "backgroundColor", "secondary")
            original = add.bounding_box()["width"]
            add.focus()
            page.keyboard.down("Space")
            try:
                page.wait_for_function("(width) => document.querySelector('#add').getBoundingClientRect().width > width + 3", arg=original)
                assert clear.bounding_box()["width"] < original
            finally:
                page.keyboard.up("Space")
            expect(cards).to_have_count(3)
            choice.last.click()
            expect(cards.first).to_have_text("Item 3 · Save")
            role(choice.last, "backgroundColor", "secondary")
            role(choice.last, "color", "on-secondary")
            role(choice.first, "backgroundColor", "secondary-container")
            role(cards.first, "backgroundColor", "surface")
            expect(cards.first).to_have_css("border-top-width", "1px")
            role(cards.first, "borderTopColor", "outline-variant")
            role(cards.nth(1), "backgroundColor", "surface-container-highest")
            expect(cards.nth(1)).to_have_css("border-radius", "12px")
            expect(cards.nth(1)).to_have_css("padding", "16px")
            chip.click()
            expect(cards).to_have_count(1)
            role(cards.first, "backgroundColor", "primary-container")
            role(cards.first, "color", "on-primary-container")
            role(chip, "backgroundColor", "secondary-container")
            page.locator("#appearance").click()
            role(cards.first, "backgroundColor", "primary-container")
            role(cards.first, "color", "on-primary-container")
            role(choice.last, "backgroundColor", "secondary")
            chip.click()
            clear.click()
            dialog = page.locator(".m3e-dialog")
            role(dialog, "backgroundColor", "surface-container-high")
            dialog.get_by_text("Cancel", exact=True).click()
            expect(cards).to_have_count(3)
            clear.click()
            dialog.get_by_role("button", name="Clear items").click()
            expect(cards).to_have_count(0)
            add.click()
            clear.click()
            page.keyboard.press("Escape")
            expect(cards).to_have_count(1)
            for _ in range(14):
                add.click()
            page.evaluate("window.scrollTo(0, 100)")
            expect(bar).to_have_attribute("data-scrolled", "true")
            role(bar, "backgroundColor", "surface-container")
    return "command/keyboard press, selection, chip, card variants, theme switch, confirmation and scrolled bar"


def verify_control_regressions(browser: Browser, install: Path) -> str:
    faults = [
        (".m3e-slider-stop { opacity: 0 }", "Hidden"),
        (".m3e-slider-rail { background: var(--md-sys-color-primary) }", "Painted active gap"),
        ("html[data-theme=dark] main .m3e-card[data-active=true] { background: var(--md-sys-color-surface) }",
         "expected primary-container"),
    ]
    for css, diagnostic in faults:
        with open_html_file(browser, install / "assets/recipes/settings.html", "broken-controls",
                            width=390, height=844, color_scheme="dark") as (_, session):
            page = session.page
            page.evaluate("document.documentElement.dataset.theme = 'dark'")
            page.add_style_tag(content=css)
            try:
                exercise_settings(page)
            except AssertionError as exc:
                assert diagnostic in str(exc), f"Wrong failure: {exc}"
            else:
                raise AssertionError("Fault went undetected: " + css)
    return "hidden endpoint, filled handle gap and overridden dark tile all rejected"


def verify_starter_motion(browser: Browser, install: Path, tmp_dir: Path) -> str:
    audit = runpy.run_path(str(install / "scripts/check-motion.py"))["audit"]
    for starter in ("settings", "commands"):
        dest = tmp_dir / starter
        subprocess.run(["node", str(install / "scripts/init-web.mjs"), "--profile", "app",
                        "--starter", starter, "--out-dir", str(dest)], check=True, capture_output=True)
        file = dest / "index.html"
        with open_html_file(browser, file, starter) as (_, session):
            sheets = session.page.evaluate("Array.from(document.styleSheets, s => s.href.split('/').pop())")
            assert sheets == ["m3e-tokens.css", "theme.css", "m3e-components.css", "styles.css"], sheets
        if starter == "settings":
            args = SimpleNamespace(file=file, choice=None, choice_target=None, sheet="#settings",
                                   open="#tile", close=".m3e-sheet-grip")
        else:
            args = SimpleNamespace(file=file, choice=".m3e-choice:last-child", choice_target=None,
                                   sheet=None, open=None, close=None)
        assert audit(browser, args), f"Motion failed in generated {starter} page"
    with (dest / "styles.css").open("a", encoding="utf-8") as f:
        f.write("\n.m3e-choice, .m3e-choice::before { transition: none !important; }\n")
    assert not audit(browser, args), "Instant selection passed the motion check"
    return "both editable starters ran; selection and sheet entry/exit animated; snap regression rejected"


def verify_material_web(browser: Browser, install: Path, tmp_dir: Path) -> str:
    dest = tmp_dir / "official components"
    subprocess.run(["node", str(install / "scripts/init-web.mjs"), "--profile", "app",
                    "--starter", "material-web", "--out-dir", str(dest)], check=True, capture_output=True)
    with browser.new_context(offline=True) as ctx:
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto((dest / "index.html").as_uri())
        page.get_by_role("textbox").fill("Saturday")
        page.get_by_role("checkbox").check()
        page.get_by_role("button", name="Save preferences").click()
        assert page.locator("#result").inner_text() == "Saturday · Weekly reminder on"
        page.get_by_role("button", name="Reset").click()
        assert page.get_by_role("textbox").input_value() == "Weekend"
        assert not page.get_by_role("checkbox").is_checked()
        assert not errors, errors
    return "offline official text field, checkbox, submit and reset passed from file URL"


def verify_panel_and_selection(browser: Browser, install: Path, tmp_dir: Path) -> str:
    with browser.new_context(offline=True, viewport={"width": 360, "height": 800}) as ctx:
        ctx.add_init_script("Object.defineProperty(window, 'localStorage', {get(){throw new DOMException('Unavailable', 'SecurityError')}})")
        for starter in ("panel", "selection"):
            dest = tmp_dir / starter
            subprocess.run(["node", str(install / "scripts/init-web.mjs"), "--profile", "app",
                            "--starter", starter, "--out-dir", str(dest)], check=True, capture_output=True)
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto((dest / "index.html").as_uri())
            for face in ("Roboto Flex", "Google Sans Flex", "M3E Symbols Rounded"):
                assert page.evaluate("async f => (await document.fonts.load('16px ' + JSON.stringify(f))).length > 0", face), face
            page.locator("#appearance").click()
            assert page.locator("#appearance [data-icon=light_mode]").count() == 1
            if starter == "panel":
                group = page.locator(".m3e-connected-group")
                group.evaluate("""el => {
                    el.insertAdjacentHTML('afterbegin', '<input type="hidden"><label class="m3e-choice" hidden>Unused</label>');
                    el.insertAdjacentHTML('beforeend', '<label style="position:absolute;clip-path:inset(50%)">Channel</label>');
                }""")
                page.get_by_label("Left", exact=True).check()
                segments = group.locator(".m3e-choice:visible")
                for segment, radius in zip(segments.all(), ("20px 8px 8px 20px", "20px", "8px 20px 20px 8px"), strict=True):
                    expect(segment).to_have_css("border-radius", radius)
                page.locator("#level").fill("75")
                page.get_by_label("Right", exact=True).check()
                assert page.locator("#reading").inner_text() == "60%"
                page.get_by_label("Left", exact=True).check()
                assert page.locator("#reading").inner_text() == "75%"
            else:
                page.get_by_label("Harbor", exact=True).check()
                page.get_by_role("button", name="Reserve a print").click()
                assert page.locator("#edition").inner_text() == "Harbor"
                page.get_by_role("button", name="Confirm").click()
                page.wait_for_function("document.querySelector('#selection').value.includes('Harbor')")
            assert not errors, errors
            page.close()
    return "panel and editorial flows, offline fonts and theme action passed with storage denied"


def verify_dashboard(browser: Browser, install: Path, tmp_dir: Path) -> str:
    dest = tmp_dir / "dashboard"
    subprocess.run(["node", str(install / "scripts/init-web.mjs"), "--profile", "app",
                    "--starter", "dashboard", "--scheme", "expressive", "--spec", "2021",
                    "--out-dir", str(dest)], check=True, capture_output=True)
    with browser.new_context(offline=True, viewport={"width": 390, "height": 844}) as ctx:
        page = ctx.new_page()
        page.goto((dest / "index.html").as_uri())
        page.get_by_role("button", name="Silence").click()
        expect(page.locator("#peak")).to_have_text("Muted")
        line_input = page.get_by_role("button", name="Line input")
        line_input.click()
        expect(page.get_by_label("Gain", exact=True)).to_be_disabled()
        page.get_by_role("switch").check()
        page.get_by_label("Gain", exact=True).fill("0")
        page.keyboard.press("Escape")
        expect(line_input).to_contain_text("0 dB")
        expect(page.locator("#peak-source")).to_contain_text("Line input")
        page.get_by_role("button", name="Rehearsal").click()
        expect(line_input).to_contain_text("8 dB")
        line_input.click()
        page.get_by_label("Gain", exact=True).fill("-3")
        page.keyboard.press("Escape")
        page.get_by_role("button", name="Mute mic").click()
        expect(page.get_by_role("button", name="Microphone")).to_contain_text("Muted")
        expect(page.get_by_role("button", name="Music")).to_contain_text("10 dB")
        line_input.click()
        expect(page.get_by_label("Gain", exact=True)).to_have_value("-3")
        page.keyboard.press("Escape")
        page.locator("#appearance").click()
        layout = page.locator(".mixer-pane")
        tracks = "el => getComputedStyle(el).gridTemplateColumns.split(' ').length"
        assert layout.evaluate(tracks) == 1
        page.set_viewport_size({"width": 1440, "height": 900})
        assert layout.evaluate(tracks) == 2
    return "installed collection, shared editor, zero gain, mute, presets and responsive pane passed"


def verify_inline_actions(browser: Browser, install: Path) -> str:
    with open_html_file(browser, install / "assets/recipes/inline-actions.html", "updates") as (_, session):
        page = session.page
        page.get_by_role("button", name="Mark as read").click()
        assert page.locator("#message").get_attribute("data-read") == "true"
        page.reload()
        page.get_by_role("button", name="Reply").click()
        page.get_by_role("textbox").fill("Reviewed")
        page.get_by_role("button", name="Send").click()
        assert page.locator("#sent").inner_text() == "You: Reviewed"
        assert page.locator("#message").get_attribute("data-read") == "true"
        assert not page.locator("#read").is_visible()
        page.get_by_role("button", name="Reply").click()
        page.get_by_role("textbox").fill("Sent it")
        page.get_by_role("button", name="Send").click()
        assert page.locator("#sent p").all_text_contents() == ["You: Reviewed", "You: Sent it"]
        # A builder may put a font ligature inside an icon already drawn by the kit.
        icon = page.locator("#appearance .m3e-symbol")
        icon.evaluate("el => { el.dataset.icon = 'wifi'; el.textContent = 'wifi' }")
        expect(icon).to_have_text("")
        assert icon.evaluate("el => getComputedStyle(el,'::before').content") == '"wifi"'
        page.evaluate("""() => {
            const input = Object.assign(document.createElement('input'), {type:'range', min:'10', max:'90', value:'30'});
            input.dataset.size = 'm';
            document.querySelector('main').append(input);
        }""")
        slider = page.locator(".m3e-auto-slider[data-size=m]")
        expect(slider.locator(".m3e-slider-active")).to_have_css("height", "40px")
        expect(slider.locator(".m3e-slider-handle")).to_have_css("width", "4px")
        expect(slider.locator(".m3e-slider-handle")).to_have_css("height", "52px")
        assert slider.evaluate("el => el.style.getPropertyValue('--m3e-position')") == "25%"
        slider.locator("input").fill("70")
        assert slider.evaluate("el => el.style.getPropertyValue('--m3e-position')") == "75%"
    return "inline reply, read state and automatic native range enhancement passed"


def verify_page_checker(tmp_dir: Path) -> str:
    # The page stays light outside its dark mobile shell. The nested label is
    # deliberately unreadable in that shell, while the tile itself has good ink.
    page_path = tmp_dir / "nested.html"
    page_path.write_text('''<!doctype html><meta name="viewport" content="width=device-width">
        <style>
          body {background:white} main {background:#eee}
          .item-tile {background:white;color:black;padding:24px}
          @media (prefers-color-scheme:dark) and (max-width:420px) {
            main {background:#111} .item-tile {background:#222;color:white}
            .status {color:#232323}
          }
        </style>
        <main><button class="item-tile is-active">Preview <span class="status">On</span></button>
        <button style="height:40px">Save</button></main>''', encoding="utf-8")
    report_path = tmp_dir / "nested-report.json"
    run = subprocess.run([sys.executable, "-X", "utf8", str(REPO_ROOT / "tests/check-m3e-page.py"),
                          "--file", str(page_path), "--out-dir", str(tmp_dir / "reports"),
                          "--embed-selector", "main", "--settle-ms", "0", "--json-out", str(report_path),
                          "--fail-on-error"], capture_output=True, encoding="utf-8")
    assert run.returncode == 1 and report_path.exists(), f"Expected strict tile failure: {run.stdout} {run.stderr}"
    report = json.loads(report_path.read_text(encoding="utf-8"))
    assert not any(report[key] for key in ("console_errors", "page_errors", "failed_requests"))
    mobile = report["button_audit"]["mobile_360"]
    assert [c["text"] for c in mobile["controls"]] == ["Save"], "Actionable tile counted as common button"
    label = next(row for row in report["mobile_tiles"]["dark"] if row["text"] == "On")
    assert label["active"] and label["foreground"] == "#232323" and label["background"] == "#222222", label
    assert "Audit FAILED (--fail-on-error triggered)." in run.stderr
    return "strict checker rejected nested dark tile label and classified only the standalone command as a button"


def launch_chromium(playwright_ctx: Any) -> Browser:
    """Launch Playwright Chromium, falling back to any newer installed ms-playwright build."""
    try:
        return playwright_ctx.chromium.launch(headless=True)
    except Exception as first_err:
        if "Executable doesn't exist" not in str(first_err):
            raise
        cache_roots = []
        if os.environ.get("PLAYWRIGHT_BROWSERS_PATH"):
            cache_roots.append(Path(os.environ["PLAYWRIGHT_BROWSERS_PATH"]))
        if os.environ.get("LOCALAPPDATA"):
            cache_roots.append(Path(os.environ["LOCALAPPDATA"]) / "ms-playwright")
        cache_roots.append(Path.home() / ".cache" / "ms-playwright")
        candidates: list[tuple[int, Path]] = []
        for root in cache_roots:
            if not root.exists():
                continue
            for pattern in (
                "chromium_headless_shell-*/chrome-headless-shell-win*/chrome-headless-shell.exe",
                "chromium_headless_shell-*/chrome-headless-shell-linux/chrome-headless-shell",
                "chromium-*/chrome-win*/chrome.exe",
                "chromium-*/chrome-linux/chrome",
            ):
                for exe in root.glob(pattern):
                    if exe.is_file():
                        rev_match = re.search(r"-(\d+)", exe.parent.parent.name)
                        rev = int(rev_match.group(1)) if rev_match else 0
                        candidates.append((rev, exe))
        for _rev, exe in sorted(candidates, key=lambda item: item[0], reverse=True):
            try:
                return playwright_ctx.chromium.launch(headless=True, executable_path=str(exe))
            except Exception:
                continue
        raise first_err


def main() -> int:
    with tempfile.TemporaryDirectory(prefix="m3e-browser-check-") as tmp:
        tmp_dir = Path(tmp)
        install = tmp_dir / ".agents" / "skills" / SKILL_DIR.name
        shutil.copytree(SKILL_DIR, install)
        checks = [
            ("1. light-dark() 4 theme states", lambda b: verify_light_dark_states(b, tmp_dir)),
            ("2. Dark-mode tonal elevation", lambda b: verify_dark_tonal_elevation(b, tmp_dir)),
            ("3. WCAG AA contrast (4 seeds)", lambda b: verify_wcag_contrast_all_seeds(b, tmp_dir)),
            ("4. Non-neon success-container", lambda b: verify_non_neon_custom_success(b, tmp_dir)),
            (
                "5. Tailwind @theme & .m3e isolation",
                lambda b: verify_tailwind_and_host_isolation(b, tmp_dir),
            ),
            ("6. prefers-reduced-motion: reduce", lambda b: verify_reduced_motion(b, tmp_dir)),
            ("7. Installed settings recipe", lambda b: verify_settings(b, install)),
            ("8. Installed command recipe", lambda b: verify_commands(b, install)),
            ("9. Control regression detection", lambda b: verify_control_regressions(b, install)),
            ("10. Mobile shell page checker", lambda _: verify_page_checker(tmp_dir)),
            ("11. Starter motion and reduced motion", lambda b: verify_starter_motion(b, install, tmp_dir)),
            ("12. Offline Material Web runtime", lambda b: verify_material_web(b, install, tmp_dir)),
            ("13. Panel and editorial starters", lambda b: verify_panel_and_selection(b, install, tmp_dir)),
            ("14. Inline actions and range upgrade", lambda b: verify_inline_actions(b, install)),
            ("15. Installed collection dashboard", lambda b: verify_dashboard(b, install, tmp_dir)),
        ]

        results: list[tuple[str, str, str]] = []
        with sync_playwright() as p:
            browser = launch_chromium(p)
            try:
                for name, fn in checks:
                    try:
                        detail = fn(browser)
                        results.append((name, "PASS", detail))
                    except Exception as exc:
                        results.append((name, "FAIL", str(exc)))
            finally:
                browser.close()

    print("")
    name_w = max(34, *(len(r[0]) for r in results))
    print(f"{'Check'.ljust(name_w)} | Status | Details")
    print(f"{'-' * name_w}-+--------+{'-' * 48}")
    for name, status, detail in results:
        print(f"{name.ljust(name_w)} | {status.ljust(6)} | {detail}")
    print("")

    failed = [r for r in results if r[1] == "FAIL"]
    if failed:
        print(f"Browser check FAILED ({len(failed)}/{len(results)} failed).", file=sys.stderr)
        return 1
    print(f"Browser check PASSED ({len(results)}/{len(results)} passed).")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
