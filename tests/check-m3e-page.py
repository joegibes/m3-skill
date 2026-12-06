#!/usr/bin/env python3
# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "playwright",
# ]
# ///
"""Reusable Playwright live-page visual, font, button, surface & screenshot audit tool for M3E web pages."""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import mimetypes
import os
import re
import socketserver
import sys
import threading
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

from playwright.sync_api import Browser, Page, sync_playwright

from m3e_controls import SETTINGS_FLOW, exercise_settings

M3E_GOOGLE_FONTS = (
    "Google Sans Flex",
    "Roboto Flex",
    "Material Symbols Rounded",
)
M3E_BUTTON_HEIGHTS = (32, 40, 56, 96, 136)
BUTTON_HEIGHT_TOLERANCE_PX = 2.0
STRETCHED_BUTTON_WIDTH_PX = 240.0
STRETCHED_LABEL_MAX_CHARS = 20

COMMON_ICON_LIGATURES = {
    "add",
    "arrow_back",
    "arrow_forward",
    "calendar_today",
    "check",
    "check_circle",
    "chevron_left",
    "chevron_right",
    "close",
    "dark_mode",
    "delete",
    "download",
    "edit",
    "error",
    "expand_less",
    "expand_more",
    "favorite",
    "filter_list",
    "home",
    "info",
    "keyboard_arrow_down",
    "light_mode",
    "menu",
    "more_horiz",
    "more_vert",
    "notifications",
    "pause",
    "play_arrow",
    "refresh",
    "schedule",
    "search",
    "send",
    "settings",
    "share",
    "tune",
    "warning",
}


class QuietHTTPHandler(http.server.SimpleHTTPRequestHandler):
    """Static file handler that registers modern web MIME types and suppresses request logs."""

    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".mjs": "application/javascript; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".svg": "image/svg+xml",
        ".woff2": "font/woff2",
        ".wav": "audio/wav",
        ".json": "application/json; charset=utf-8",
    }

    def log_message(self, format: str, *args: Any) -> None:
        return

    def guess_type(self, path: str) -> str:
        guessed, _ = mimetypes.guess_type(path)
        if guessed:
            return guessed
        return super().guess_type(path)


class ReusableThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


@contextmanager
def serve_local_directory(serve_root: Path, entry_file: Path) -> Iterator[str]:
    resolved_root = serve_root.resolve()
    resolved_file = entry_file.resolve()
    try:
        rel_path = resolved_file.relative_to(resolved_root)
    except ValueError as exc:
        raise ValueError(
            f"--file ({resolved_file}) must reside inside --serve-root ({resolved_root})"
        ) from exc

    handler_factory = functools.partial(QuietHTTPHandler, directory=str(resolved_root))
    server = ReusableThreadingHTTPServer(("127.0.0.1", 0), handler_factory)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        url_path = "/".join(rel_path.parts)
        yield f"http://127.0.0.1:{port}/{url_path}"
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2.0)


def parse_css_color(color_str: str) -> tuple[float, float, float, float]:
    s = color_str.strip().lower()
    if s in ("transparent", ""):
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

    return (0.0, 0.0, 0.0, 0.0)


def alpha_composite(
    fg: tuple[float, float, float, float], bg: tuple[float, float, float, float]
) -> tuple[float, float, float, float]:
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


def composite_chain(bg_chain: list[str], canvas_rgb: tuple[float, float, float]) -> tuple[float, float, float]:
    eff: tuple[float, float, float, float] = (canvas_rgb[0], canvas_rgb[1], canvas_rgb[2], 1.0)
    for bg_str in reversed(bg_chain):
        layer = parse_css_color(bg_str)
        if layer[3] >= 0.9999:
            eff = (layer[0], layer[1], layer[2], 1.0)
        elif layer[3] > 0.0:
            eff = alpha_composite(layer, eff)
    return eff[:3]


def relative_luminance(rgb: tuple[float, float, float]) -> float:
    def linearize(channel_8bit: float) -> float:
        c = max(0.0, min(1.0, channel_8bit / 255.0))
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (
        0.2126 * linearize(rgb[0])
        + 0.7152 * linearize(rgb[1])
        + 0.0722 * linearize(rgb[2])
    )


def rgb_to_hex(rgb: tuple[float, float, float]) -> str:
    r = max(0, min(255, round(rgb[0])))
    g = max(0, min(255, round(rgb[1])))
    b = max(0, min(255, round(rgb[2])))
    return f"#{r:02x}{g:02x}{b:02x}"


class EventRecorder:
    """Collects runtime console errors, pageerrors, request failures, and HTTP >= 400 responses."""

    def __init__(self) -> None:
        self.console_errors: list[dict[str, Any]] = []
        self.page_errors: list[dict[str, Any]] = []
        self.failed_requests: list[dict[str, Any]] = []

    def attach(self, page: Page, label: str) -> None:
        page.on("pageerror", lambda err: self.page_errors.append({"context": label, "error": str(err)}))
        page.on(
            "console",
            lambda msg: self.console_errors.append({"context": label, "text": msg.text})
            if msg.type == "error"
            else None,
        )
        page.on(
            "requestfailed",
            lambda req: self.failed_requests.append(
                {
                    "context": label,
                    "url": req.url,
                    "failure": str(req.failure),
                    "status": None,
                }
            ),
        )
        page.on(
            "response",
            lambda resp: self.failed_requests.append(
                {
                    "context": label,
                    "url": resp.url,
                    "status": resp.status,
                    "failure": resp.status_text or f"HTTP {resp.status}",
                }
            )
            if resp.status >= 400
            else None,
        )


def open_and_settle(
    browser: Browser,
    url: str,
    width: int,
    height: int,
    color_scheme: str,
    recorder: EventRecorder,
    label: str,
    settle_ms: int,
) -> tuple[Any, Page]:
    context = browser.new_context(
        viewport={"width": width, "height": height},
        color_scheme=color_scheme,
    )
    page = context.new_page()
    recorder.attach(page, label)
    page.goto(url, wait_until="load")
    try:
        page.wait_for_load_state("networkidle", timeout=5000)
    except Exception:
        pass
    page.evaluate("() => (document.fonts ? document.fonts.ready : Promise.resolve())")
    page.wait_for_timeout(settle_ms)
    return context, page


def measure_target_surface_lum(
    page: Page,
    color_scheme: str,
    embed_selector: str | None,
) -> dict[str, Any]:
    canvas_rgb = (18.0, 18.0, 18.0) if color_scheme == "dark" else (255.0, 255.0, 255.0)
    data = page.evaluate(
        """(embedSel) => {
          function chainFor(el) {
            const chain = [];
            let cur = el;
            while (cur) {
              chain.push(getComputedStyle(cur).backgroundColor);
              cur = cur.parentElement;
            }
            return chain;
          }
          const bodyChain = chainFor(document.body);
          let embedChain = null;
          if (embedSel) {
            const target = document.querySelector(embedSel);
            if (target) embedChain = chainFor(target);
          }
          return { bodyChain, embedChain };
        }""",
        embed_selector,
    )
    body_rgb = composite_chain(data["bodyChain"], canvas_rgb)
    body_lum = relative_luminance(body_rgb)
    result: dict[str, Any] = {
        "body_hex": rgb_to_hex(body_rgb),
        "body_lum": round(body_lum, 6),
    }
    if data["embedChain"] is not None:
        embed_rgb = composite_chain(data["embedChain"], canvas_rgb)
        result["embed_hex"] = rgb_to_hex(embed_rgb)
        result["embed_lum"] = round(relative_luminance(embed_rgb), 6)
    return result


def try_activate_dark_mode(
    page: Page,
    embed_selector: str | None,
    settle_ms: int,
) -> tuple[str, bool]:
    """Attempt toggle button then [data-theme='dark'] if OS prefers-color-scheme: dark left page light."""
    toggle_clicked = page.evaluate(
        """() => {
          const candidates = Array.from(document.querySelectorAll('button, [role="button"]'));
          const includeRe = /\\b(dark|theme|night|color[-_\\s]?scheme|appearance)\\b|dark_mode|light_mode|brightness/i;
          const excludeRe = /submit|send|book|reserve|delete|cancel|play|pause|export|reset/i;
          for (const el of candidates) {
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') continue;
            const rect = el.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) continue;
            const sig = [
              el.getAttribute('aria-label') || '',
              el.getAttribute('title') || '',
              el.id || '',
              el.className || '',
              el.textContent || ''
            ].join(' ');
            if (includeRe.test(sig) && !excludeRe.test(sig)) {
              el.click();
              return sig.trim().slice(0, 80);
            }
          }
          return null;
        }"""
    )
    if toggle_clicked:
        page.wait_for_timeout(settle_ms)
        lum_info = measure_target_surface_lum(page, "dark", embed_selector)
        target_lum = lum_info.get("embed_lum", lum_info["body_lum"])
        if target_lum < 0.25:
            return f"toggle-button ({toggle_clicked})", True

    # Try explicit data-theme / data-m3e-theme attribute on root and embed container
    page.evaluate(
        """(embedSel) => {
          document.documentElement.setAttribute('data-theme', 'dark');
          if (document.body) document.body.setAttribute('data-theme', 'dark');
          if (embedSel) {
            const el = document.querySelector(embedSel);
            if (el) el.setAttribute('data-theme', 'dark');
          }
        }""",
        embed_selector,
    )
    page.wait_for_timeout(150)
    lum_info = measure_target_surface_lum(page, "dark", embed_selector)
    target_lum = lum_info.get("embed_lum", lum_info["body_lum"])
    if target_lum < 0.25:
        return "data-theme-attr", True

    return "not-supported", False


def audit_overflow(page: Page, viewport_label: str, embed_selector: str | None) -> dict[str, Any]:
    raw = page.evaluate(
        """(embedSel) => {
          const doc = document.documentElement;
          const out = {
            scrollWidth: doc.scrollWidth,
            innerWidth: window.innerWidth,
            overflow: doc.scrollWidth > window.innerWidth
          };
          if (embedSel) {
            const el = document.querySelector(embedSel);
            if (el) {
              const r = el.getBoundingClientRect();
              out.embed = {
                found: true,
                scrollWidth: el.scrollWidth,
                clientWidth: el.clientWidth,
                widthPx: Math.round(r.width * 10) / 10,
                overflow: el.scrollWidth > el.clientWidth
              };
            } else {
              out.embed = { found: false, overflow: false };
            }
          }
          return out;
        }""",
        embed_selector,
    )
    raw["viewport"] = viewport_label
    return raw


def audit_fonts(page: Page) -> dict[str, Any]:
    raw = page.evaluate(
        """(ligatureList) => {
          const ligSet = new Set(ligatureList);
          const allFaces = Array.from(document.fonts || []).map(f => ({
            family: f.family.replace(/^['"]|['"]$/g, ''),
            status: f.status,
            weight: f.weight
          }));
          const loadedFamilies = Array.from(
            new Set(allFaces.filter(f => f.status === 'loaded').map(f => f.family))
          );

          function primaryFontOf(selector) {
            const el = document.querySelector(selector);
            if (!el) return null;
            const ff = getComputedStyle(el).fontFamily;
            const first = ff.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
            return { selector, full: ff, primary: first };
          }

          const bodyFont = primaryFontOf('body');
          const headingFont = primaryFontOf('h1') || primaryFontOf('h2');

          const serifWarnings = [];
          for (const item of [bodyFont, headingFont]) {
            if (!item) continue;
            const p = item.primary.toLowerCase();
            if (p === 'georgia' || p === 'times new roman' || p === 'times') {
              serifWarnings.push(`${item.selector} uses serif primary font '${item.primary}'`);
            }
          }

          const iconLoaded = loadedFamilies.some(f => /material symbols|material icons/i.test(f));
          const iconElements = [];
          const leakedLigatures = [];
          const snakeRe = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)+$/;

          for (const el of document.querySelectorAll('span, i, svg + span, [class*="symbol"], [class*="icon"]')) {
            if (el.children.length > 0) continue;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') continue;
            const rect = el.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) continue;
            const txt = (el.textContent || '').trim();
            if (!txt || txt.length > 40 || /\\s/.test(txt)) continue;
            const cls = typeof el.className === 'string' ? el.className : '';
            const isIconStyled = /material\\s+(?:symbols|icons)/i.test(cs.fontFamily)
              || /material-symbols|material-icons/i.test(cls);
            const looksLikeLigature = snakeRe.test(txt) || ligSet.has(txt);
            if (isIconStyled) {
              iconElements.push(txt);
              if (!iconLoaded && looksLikeLigature) {
                leakedLigatures.push({ text: txt, reason: 'Material Symbols font not loaded' });
              }
            } else if ((/icon|symbol/i.test(cls) || el.tagName === 'I') && looksLikeLigature) {
              leakedLigatures.push({ text: txt, reason: `Icon element font-family is '${cs.fontFamily}'` });
            }
          }

          return {
            loaded_families: loadedFamilies,
            declared_count: allFaces.length,
            body_font: bodyFont,
            heading_font: headingFont,
            serif_warnings: serifWarnings,
            icon_elements_count: iconElements.length,
            icon_ligature_leaks: leakedLigatures
          };
        }""",
        sorted(COMMON_ICON_LIGATURES),
    )

    loaded_lower = {f.lower(): f for f in raw["loaded_families"]}
    m3e_status = {
        name: (name.lower() in loaded_lower) for name in M3E_GOOGLE_FONTS
    }
    if "m3e symbols rounded" in loaded_lower:
        m3e_status["Material Symbols Rounded"] = True
    raw["m3e_fonts"] = m3e_status
    raw["any_m3e_font_loaded"] = any(m3e_status.values())
    return raw


def audit_buttons(page: Page, viewport_width: int) -> dict[str, Any]:
    items = page.evaluate(
        """() => {
          const seen = new Set();
          const candidates = [];
          const rawNodes = document.querySelectorAll('button, [role="button"], a');
          for (const el of rawNodes) {
            if (seen.has(el)) continue;
            seen.add(el);
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
            if (el.getAttribute('aria-hidden') === 'true') continue;
            const rect = el.getBoundingClientRect();
            if (rect.width < 4 || rect.height < 4) continue;

            if (el.tagName === 'A') {
              const cls = typeof el.className === 'string' ? el.className : '';
              const looksLikeBtn = /\\b(btn|button|cta|chip|action)\\b/i.test(cls);
              const isBoxy = ['inline-flex', 'flex', 'inline-block', 'block'].includes(cs.display);
              const hasBg = cs.backgroundColor !== 'transparent'
                && !/^rgba\\([^,]+,[^,]+,[^,]+,\\s*0(\\.0+)?\\s*\\)$/.test(cs.backgroundColor)
                && !/\\/\\s*0(\\.0+)?\\s*\\)$/.test(cs.backgroundColor);
              const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
              const borderW = parseFloat(cs.borderTopWidth) || 0;
              if (!looksLikeBtn && !(isBoxy && (hasBg || (borderW >= 1 && padX >= 16)))) {
                continue;
              }
            }

            const classes = String(el.className || '').split(/[ _-]/);
            if (classes.some(c => ['tile', 'card', 'chip', 'grip', 'switch'].includes(c)) ||
                el.matches('[role="switch"], [data-component="card"], [data-component="tile"]')) continue;

            // Exclude icon font glyphs when computing human-visible label length
            let visibleLabel = '';
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) {
              const parent = node.parentElement;
              if (!parent) continue;
              const pcs = getComputedStyle(parent);
              if (/material\\s+(?:symbols|icons)/i.test(pcs.fontFamily)) continue;
              if (/material-symbols|material-icons/i.test(String(parent.className || ''))) continue;
              visibleLabel += node.nodeValue || '';
            }
            visibleLabel = visibleLabel.replace(/\\s+/g, ' ').trim();

            candidates.push({
              tag: el.tagName.toLowerCase(),
              id: el.id || null,
              role: el.getAttribute('role') || el.tagName.toLowerCase(),
              text: (visibleLabel || el.getAttribute('aria-label') || '').slice(0, 60),
              charLen: visibleLabel.length,
              connected: !!el.closest('.m3e-connected-group,[role="radiogroup"]'),
              notification_action: !!el.closest('.m3e-notification-actions'),
              width: Math.round(rect.width * 10) / 10,
              height: Math.round(rect.height * 10) / 10,
              borderRadius: cs.borderRadius
            });
          }
          return candidates;
        }"""
    )

    height_warnings: list[dict[str, Any]] = []
    stretched_warnings: list[dict[str, Any]] = []

    for item in items:
        h = item["height"]
        w = item["width"]
        nearest = 48 if item["notification_action"] else min(M3E_BUTTON_HEIGHTS, key=lambda target: abs(h - target))
        delta = round(abs(h - nearest), 1)
        item["nearest_m3e_height"] = nearest
        item["height_ok"] = h >= 48 if item["notification_action"] else delta <= BUTTON_HEIGHT_TOLERANCE_PX
        if not item["height_ok"]:
            height_warnings.append(
                {
                    "text": item["text"] or "(icon-only)",
                    "tag": item["tag"],
                    "height": h,
                    "nearest_m3e": nearest,
                    "delta_px": delta,
                }
            )

        is_full_bleed_mobile = viewport_width <= 420 and w >= viewport_width * 0.80
        if (
            0 < item["charLen"] < STRETCHED_LABEL_MAX_CHARS
            and w > STRETCHED_BUTTON_WIDTH_PX
            and not item["connected"]
            and not is_full_bleed_mobile
        ):
            stretched_warnings.append(
                {
                    "text": item["text"],
                    "char_len": item["charLen"],
                    "width": w,
                    "height": h,
                    "viewport_width": viewport_width,
                }
            )

    return {
        "total_controls": len(items),
        "controls": items,
        "height_mismatches": height_warnings,
        "stretched_short_labels": stretched_warnings,
    }


def audit_tiles(page: Page, scope: str | None, mode: str) -> list[dict[str, Any]]:
    """Measure text where it is painted, including cards inside a nested phone shell."""
    samples = page.evaluate("""selector => {
      const root = selector ? document.querySelector(selector) : document;
      if (!root) return [];
      const cards = root.querySelectorAll('[class*="tile"],[class*="card"],[data-component="tile"],[data-component="card"]');
      const rows = [];
      for (const card of cards) {
        if (!card.matches('button,a,[role=button],[role=radio],[aria-selected],[data-active],[tabindex]') &&
            !card.hasAttribute('onclick')) continue;
        const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        let textNode;
        while ((textNode = walker.nextNode())) {
          const text = textNode.textContent.trim();
          const el = textNode.parentElement;
          if (!text || !el.checkVisibility({opacityProperty:true, visibilityProperty:true})) continue;
          const chain = [];
          for (let parent = el; parent; parent = parent.parentElement) {
            chain.push(getComputedStyle(parent).backgroundColor);
          }
          const style = getComputedStyle(el);
          const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.67 && Number(style.fontWeight) >= 700);
          const active = card.matches('[data-active=true],[aria-selected=true],[aria-pressed=true],[aria-checked=true],[data-state=on]') ||
            String(card.className).split(/[ _-]/).some(token => ['on','active','selected'].includes(token));
          rows.push({card:card.id || card.className, text:text.slice(0,80), ink:style.color, chain, active,
            minimum:large ? 3 : 4.5});
        }
      }
      return rows;
    }""", scope)
    for row in samples:
        canvas = (18., 18., 18.) if mode == "dark" else (255., 255., 255.)
        bg = composite_chain(row.pop("chain"), canvas)
        fg = alpha_composite(parse_css_color(row.pop("ink")), (*bg, 1.0))[:3]
        low, high = sorted((relative_luminance(fg), relative_luminance(bg)))
        row.update(foreground=rgb_to_hex(fg), background=rgb_to_hex(bg), contrast=round((high + .05) / (low + .05), 2))
    return samples


def audit_dark_surfaces(page: Page, embed_selector: str | None) -> dict[str, Any]:
    raw = page.evaluate(
        """(embedSel) => {
          function bgChain(el) {
            const chain = [];
            let cur = el;
            while (cur) {
              chain.push(getComputedStyle(cur).backgroundColor);
              cur = cur.parentElement;
            }
            return chain;
          }
          const bodyChain = bgChain(document.body);
          const rootEl = embedSel ? (document.querySelector(embedSel) || document.body) : document.body;
          const rootChain = bgChain(rootEl);

          const selectors = [
            'section', 'article', 'aside', 'nav', 'header', 'footer', 'dialog',
            '[class*="card"]', '[class*="panel"]', '[class*="surface"]',
            '[class*="container"]', '[class*="sheet"]', '[class*="toolbar"]',
            '[class*="widget"]', '[class*="pane"]', '[class*="tile"]'
          ];
          const seen = new Set();
          const containers = [];
          const scope = embedSel ? rootEl : document;
          for (const sel of selectors) {
            for (const el of scope.querySelectorAll(sel)) {
              if (seen.has(el) || el === document.body || el === document.documentElement || el === rootEl) continue;
              seen.add(el);
              const cs = getComputedStyle(el);
              if (cs.display === 'none' || cs.visibility === 'hidden') continue;
              const bg = cs.backgroundColor;
              if (
                !bg
                || bg === 'transparent'
                || /^rgba\\([^,]+,[^,]+,[^,]+,\\s*0(\\.0+)?\\s*\\)$/.test(bg)
                || /\\/\\s*0(\\.0+)?\\s*\\)$/.test(bg)
              ) {
                continue;
              }
              const rect = el.getBoundingClientRect();
              if (rect.width < 80 || rect.height < 40) continue;
              if (rect.width >= window.innerWidth - 2 && rect.height >= document.documentElement.scrollHeight - 2) {
                continue;
              }
              let parentBgChain = null;
              if (el.parentElement && el.parentElement !== document.body && el.parentElement !== rootEl) {
                parentBgChain = bgChain(el.parentElement);
              }
              containers.push({
                tag: el.tagName.toLowerCase(),
                id: el.id || null,
                cls: typeof el.className === 'string' ? el.className.trim().slice(0, 50) : '',
                width: Math.round(rect.width),
                height: Math.round(rect.height),
                chain: bgChain(el),
                parentChain: parentBgChain
              });
            }
          }
          return { bodyChain, rootChain, containers };
        }""",
        embed_selector,
    )

    canvas = (18.0, 18.0, 18.0)
    body_rgb = composite_chain(raw["bodyChain"], canvas)
    body_lum = relative_luminance(body_rgb)
    root_rgb = composite_chain(raw["rootChain"], canvas)
    root_lum = relative_luminance(root_rgb)

    darker_than_canvas: list[dict[str, Any]] = []
    pure_black_wells: list[dict[str, Any]] = []
    checked_cards: list[dict[str, Any]] = []

    for c in raw["containers"]:
        c_rgb = composite_chain(c["chain"], canvas)
        c_lum = relative_luminance(c_rgb)
        c_hex = rgb_to_hex(c_rgb)
        label = f"<{c['tag']}>" + (f"#{c['id']}" if c["id"] else "") + (f".{c['cls'].split()[0]}" if c["cls"] else "")
        checked_cards.append({"label": label, "hex": c_hex, "lum": round(c_lum, 6)})

        if c_lum <= 0.0005 and root_lum > 0.001:
            pure_black_wells.append({"label": label, "hex": c_hex, "lum": round(c_lum, 6)})
        elif c_lum < root_lum - 0.001:
            darker_than_canvas.append(
                {
                    "label": label,
                    "hex": c_hex,
                    "lum": round(c_lum, 6),
                    "canvas_hex": rgb_to_hex(root_rgb),
                    "canvas_lum": round(root_lum, 6),
                }
            )
        elif c["parentChain"] is not None:
            p_rgb = composite_chain(c["parentChain"], canvas)
            p_lum = relative_luminance(p_rgb)
            if p_lum > root_lum + 0.002 and c_lum < p_lum - 0.001 and c_lum <= root_lum + 0.0005:
                darker_than_canvas.append(
                    {
                        "label": label,
                        "hex": c_hex,
                        "lum": round(c_lum, 6),
                        "canvas_hex": rgb_to_hex(p_rgb),
                        "canvas_lum": round(p_lum, 6),
                        "note": "darker well inside elevated container",
                    }
                )

    return {
        "body_hex": rgb_to_hex(body_rgb),
        "body_lum": round(body_lum, 6),
        "root_hex": rgb_to_hex(root_rgb),
        "root_lum": round(root_lum, 6),
        "checked_containers": len(checked_cards),
        "darker_than_canvas": darker_than_canvas,
        "pure_black_wells": pure_black_wells,
    }


def launch_chromium(playwright_ctx: Any) -> Browser:
    """Launch Playwright Chromium, falling back to any installed ms-playwright build."""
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


def run_audit(args: argparse.Namespace) -> dict[str, Any]:
    out_dir = args.out_dir.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    prefix = args.prefix
    recorder = EventRecorder()

    def execute_against_url(target_url: str) -> dict[str, Any]:
        screenshots: dict[str, str] = {}
        tiles = {}
        flows = {}

        def check_mobile(page: Page, theme: str) -> None:
            tiles[theme] = audit_tiles(page, args.embed_selector, theme)
            if args.settings_flow:
                try:
                    def observe(state: str) -> None:
                        target = out_dir / f"{prefix}-360-{theme}-{state}.png"
                        page.screenshot(path=str(target))
                        screenshots[f"mobile_{theme}_{state}"] = str(target)
                        if state == "active":
                            tiles[theme + "_active"] = audit_tiles(page, args.embed_selector, theme)

                    flows[theme] = {"result": exercise_settings(page, flow=args.settings_flow, observe=observe)}
                except Exception as exc:
                    flows[theme] = {"error": str(exc)}
        with sync_playwright() as p:
            browser = launch_chromium(p)
            try:
                # 1. Desktop 1280x900 Light
                ctx, page = open_and_settle(
                    browser, target_url, 1280, 900, "light", recorder, "1280-light", args.settle_ms
                )
                try:
                    light_shot = out_dir / f"{prefix}-1280-light.png"
                    full_shot = out_dir / f"{prefix}-1280-full.png"
                    page.screenshot(path=str(light_shot), full_page=False)
                    page.screenshot(path=str(full_shot), full_page=True)
                    screenshots["desktop_light"] = str(light_shot)
                    screenshots["desktop_full"] = str(full_shot)

                    overflow_1280 = audit_overflow(page, "1280x900", args.embed_selector)
                    fonts_info = audit_fonts(page)
                    buttons_1280 = audit_buttons(page, 1280)
                    light_lum = measure_target_surface_lum(page, "light", args.embed_selector)
                finally:
                    ctx.close()

                # 2. Desktop 1280x900 Dark
                ctx, page = open_and_settle(
                    browser, target_url, 1280, 900, "dark", recorder, "1280-dark", args.settle_ms
                )
                try:
                    os_dark_lum = measure_target_surface_lum(page, "dark", args.embed_selector)
                    light_target_lum = light_lum.get("embed_lum", light_lum["body_lum"])
                    os_dark_target_lum = os_dark_lum.get("embed_lum", os_dark_lum["body_lum"])

                    if light_target_lum <= 0.25 and os_dark_target_lum <= 0.25:
                        prefers_dark_worked: bool | str = "inherently_dark"
                        dark_method = "inherently-dark"
                    elif os_dark_target_lum < 0.25:
                        prefers_dark_worked = True
                        dark_method = "prefers-color-scheme"
                    else:
                        prefers_dark_worked = False
                        dark_method, _ = try_activate_dark_mode(page, args.embed_selector, args.settle_ms)

                    dark_shot = out_dir / f"{prefix}-1280-dark.png"
                    page.screenshot(path=str(dark_shot), full_page=False)
                    screenshots["desktop_dark"] = str(dark_shot)

                    dark_lum = measure_target_surface_lum(page, "dark", args.embed_selector)
                    dark_surfaces = audit_dark_surfaces(page, args.embed_selector)
                finally:
                    ctx.close()

                # 3. Mobile 360x800 Light
                ctx, page = open_and_settle(
                    browser, target_url, 360, 800, "light", recorder, "360-light", args.settle_ms
                )
                try:
                    mob_light_shot = out_dir / f"{prefix}-360-light.png"
                    page.screenshot(path=str(mob_light_shot), full_page=False)
                    screenshots["mobile_light"] = str(mob_light_shot)
                    overflow_360 = audit_overflow(page, "360x800", args.embed_selector)
                    buttons_360 = audit_buttons(page, 360)
                    check_mobile(page, "light")
                finally:
                    ctx.close()

                # 4. Mobile 360x800 Dark
                ctx, page = open_and_settle(
                    browser, target_url, 360, 800, "dark", recorder, "360-dark", args.settle_ms
                )
                try:
                    os_mobile_lum = measure_target_surface_lum(page, "dark", args.embed_selector)
                    if os_mobile_lum.get("embed_lum", os_mobile_lum["body_lum"]) >= 0.25:
                        try_activate_dark_mode(page, args.embed_selector, args.settle_ms)
                    mob_dark_shot = out_dir / f"{prefix}-360-dark.png"
                    page.screenshot(path=str(mob_dark_shot), full_page=False)
                    screenshots["mobile_dark"] = str(mob_dark_shot)
                    check_mobile(page, "dark")
                finally:
                    ctx.close()
            finally:
                browser.close()

        return {
            "target": target_url,
            "screenshots": screenshots,
            "console_errors": recorder.console_errors,
            "page_errors": recorder.page_errors,
            "failed_requests": recorder.failed_requests,
            "overflow": {
                "desktop_1280": overflow_1280,
                "mobile_360": overflow_360,
            },
            "fonts": fonts_info,
            "button_audit": {
                "desktop_1280": buttons_1280,
                "mobile_360": buttons_360,
            },
            "mobile_tiles": tiles,
            "settings_flow": flows,
            "surface_lum": {
                "light": light_lum,
                "dark": dark_lum,
                "prefers_color_scheme_dark_worked": prefers_dark_worked,
                "dark_mode_method": dark_method,
                "dark_elevation_audit": dark_surfaces,
            },
        }

    if args.file is not None:
        entry_file = args.file.resolve()
        if not entry_file.is_file():
            raise FileNotFoundError(f"HTML file not found: {entry_file}")
        serve_root = args.serve_root.resolve() if args.serve_root is not None else entry_file.parent
        with serve_local_directory(serve_root, entry_file) as local_url:
            report = execute_against_url(local_url)
            report["served_file"] = str(entry_file)
            report["serve_root"] = str(serve_root)
            return report

    return execute_against_url(args.url)


def print_report(report: dict[str, Any]) -> None:
    print("")
    print("=== M3E Live Page Audit ===")
    print(f"Target: {report.get('served_file') or report['target']}")
    print("Screenshots:")
    for key, path_str in report["screenshots"].items():
        print(f"  - {key}: {path_str}")

    ce = report["console_errors"]
    pe = report["page_errors"]
    fr = report["failed_requests"]
    print(f"Errors: console={len(ce)}, pageerrors={len(pe)}, failed_requests={len(fr)}")
    for item in ce[:5]:
        print(f"  [console.error] ({item['context']}) {item['text']}")
    for item in pe[:5]:
        print(f"  [pageerror] ({item['context']}) {item['error']}")
    for item in fr[:5]:
        print(f"  [request] ({item['context']}) {item.get('status') or ''} {item['url']} -> {item['failure']}")

    ov1280 = report["overflow"]["desktop_1280"]
    ov360 = report["overflow"]["mobile_360"]
    print(
        f"Overflow: 1280px={ov1280['overflow']} ({ov1280['scrollWidth']}/{ov1280['innerWidth']}), "
        f"360px={ov360['overflow']} ({ov360['scrollWidth']}/{ov360['innerWidth']})"
    )
    if "embed" in ov1280:
        e1280 = ov1280["embed"]
        e360 = ov360.get("embed", {})
        print(
            f"Embed container: found={e1280.get('found')}, "
            f"1280px_overflow={e1280.get('overflow')} ({e1280.get('widthPx')}px), "
            f"360px_overflow={e360.get('overflow')}"
        )

    fonts = report["fonts"]
    m3e_summary = ", ".join(
        f"{name}={'LOADED' if ok else 'missing'}" for name, ok in fonts["m3e_fonts"].items()
    )
    print(f"M3E Fonts: {m3e_summary}")
    print(f"All Loaded Fonts: {', '.join(fonts['loaded_families']) or '(none)'}")
    for w in fonts["serif_warnings"]:
        print(f"  [font warning] {w}")
    for leak in fonts["icon_ligature_leaks"][:5]:
        print(f"  [ligature warning] '{leak['text']}' ({leak['reason']})")

    b1280 = report["button_audit"]["desktop_1280"]
    b360 = report["button_audit"]["mobile_360"]
    print(
        f"Buttons (1280px): {b1280['total_controls']} checked, "
        f"{len(b1280['height_mismatches'])} component height mismatches, "
        f"{len(b1280['stretched_short_labels'])} stretched short labels"
    )
    for m in b1280["height_mismatches"][:5]:
        print(
            f"  [height] <{m['tag']}> '{m['text']}' = {m['height']}px (nearest M3E: {m['nearest_m3e']}px)"
        )
    for s in b1280["stretched_short_labels"][:5]:
        print(
            f"  [stretched] '{s['text']}' ({s['char_len']} chars) width={s['width']}px > 240px"
        )
    for s in b360["stretched_short_labels"][:5]:
        print(
            f"  [stretched@360] '{s['text']}' ({s['char_len']} chars) width={s['width']}px > 240px"
        )

    sl = report["surface_lum"]
    de = sl["dark_elevation_audit"]
    print(
        f"Surface Luminance: light={sl['light']['body_hex']} (L={sl['light']['body_lum']:.4f}), "
        f"dark={sl['dark']['body_hex']} (L={sl['dark']['body_lum']:.4f}), "
        f"prefers-color-scheme={sl['prefers_color_scheme_dark_worked']} (method={sl['dark_mode_method']})"
    )
    print(
        f"Dark Elevation Cards ({de['checked_containers']} checked): "
        f"{len(de['darker_than_canvas'])} darker-than-canvas, "
        f"{len(de['pure_black_wells'])} pure-#000 wells"
    )
    for bad in de["darker_than_canvas"][:5]:
        print(
            f"  [dark-elevation] {bad['label']} {bad['hex']} (L={bad['lum']:.5f}) < "
            f"{bad['canvas_hex']} (L={bad['canvas_lum']:.5f})"
        )
    for blk in de["pure_black_wells"][:5]:
        print(f"  [pure-black-well] {blk['label']} {blk['hex']} (L={blk['lum']:.5f})")
    print("")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Playwright audit and screenshot capture tool for Material 3 Expressive web pages."
    )
    src = parser.add_mutually_exclusive_group(required=True)
    src.add_argument("--file", type=Path, help="Local HTML entry file to serve and audit")
    src.add_argument("--url", type=str, help="HTTP(S) URL to audit")

    parser.add_argument(
        "--serve-root",
        type=Path,
        default=None,
        help="Optional root directory served when --file is given (default: parent directory of --file)",
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        required=True,
        help="Output directory for PNG screenshots",
    )
    parser.add_argument(
        "--prefix",
        type=str,
        default="page",
        help="Filename prefix for PNG screenshots (default: page)",
    )
    parser.add_argument(
        "--embed-selector",
        type=str,
        default=None,
        help="Optional CSS selector for embedded widget checks",
    )
    parser.add_argument(
        "--json-out",
        type=Path,
        default=None,
        help="Optional path to write full JSON audit report",
    )
    parser.add_argument(
        "--settle-ms",
        type=int,
        default=400,
        help="Milliseconds to settle after load and font readiness (default: 400)",
    )
    parser.add_argument(
        "--fail-on-error",
        action="store_true",
        help="Fail on runtime/network errors, horizontal overflow, missing requested embed, or low contrast on active tile text",
    )
    parser.add_argument(
        "--fail-on-font-miss",
        action="store_true",
        help="Exit 1 if none of Google Sans Flex, Roboto Flex, or Material Symbols Rounded loaded",
    )

    parser.add_argument("--settings-flow", nargs="?", const="", metavar="MAP.json",
                        help="Exercise the settings flow in both mobile themes, optionally remapping selectors and labels via JSON")
    args = parser.parse_args()
    if args.settings_flow is not None:
        overrides = {}
        if args.settings_flow:
            try:
                overrides = json.loads(Path(args.settings_flow).read_text(encoding="utf-8"))
            except (OSError, ValueError) as exc:
                parser.error(str(exc))
            if not isinstance(overrides, dict) or any(key not in SETTINGS_FLOW or not isinstance(value, str)
                                                       for key, value in overrides.items()):
                parser.error("Invalid settings flow map. Supported keys: " + ", ".join(SETTINGS_FLOW))
        args.settings_flow = SETTINGS_FLOW | overrides
    report = run_audit(args)
    print_report(report)

    if args.json_out is not None:
        json_path = args.json_out.resolve()
        json_path.parent.mkdir(parents=True, exist_ok=True)
        json_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    exit_code = 0
    for theme, samples in report["mobile_tiles"].items():
        print(f"Mobile tile labels ({theme}): {len(samples)}")
        for row in samples:
            print(f"  {row['card']} {row['text']}: {row['foreground']} on {row['background']} ({row['contrast']}:1)")
    for theme, result in report["settings_flow"].items():
        if "error" in result:
            print(f"Settings flow FAILED ({theme}): {result['error']}", file=sys.stderr)
            exit_code = 1
        else:
            print(f"Settings flow PASSED ({theme}): {result['result']}")
    if args.fail_on_error:
        ov1280 = report["overflow"]["desktop_1280"]
        ov360 = report["overflow"]["mobile_360"]
        has_overflow = (
            ov1280["overflow"]
            or ov360["overflow"]
            or ov1280.get("embed", {}).get("overflow", False)
            or ov360.get("embed", {}).get("overflow", False)
        )
        if (
            report["console_errors"]
            or report["page_errors"]
            or report["failed_requests"]
            or has_overflow
            or any(v.get("embed", {}).get("found") is False for v in (ov1280, ov360))
            or any(row["active"] and row["contrast"] < row["minimum"] for rows in report["mobile_tiles"].values() for row in rows)
        ):
            print("Audit FAILED (--fail-on-error triggered).", file=sys.stderr)
            exit_code = 1

    if args.fail_on_font_miss and not report["fonts"]["any_m3e_font_loaded"]:
        print("Audit FAILED (--fail-on-font-miss: zero M3E Google Fonts loaded).", file=sys.stderr)
        exit_code = 1

    return exit_code


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
