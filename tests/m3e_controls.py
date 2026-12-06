"""Rendered contracts shared by the settings flow audit and the installed-recipe suite."""

import base64
import re
from collections.abc import Callable

from playwright.sync_api import Locator, Page, expect

SIZES = {"xs": (16, 44), "s": (24, 44), "m": (40, 52), "l": (56, 68), "xl": (96, 108)}

# Per-page CSS selectors and display strings can be remapped with --settings-flow MAP.json.
SETTINGS_FLOW = {
    "tile": "#tile", "status": "#status", "sheet": ".m3e-sheet", "grip": ".m3e-sheet-grip",
    "toggle": 'input[role="switch"]', "track": ".m3e-switch-track", "thumb": ".m3e-switch-thumb",
    "slider": ".m3e-slider", "range": "input[type=range]", "output": "output",
    "rail": ".m3e-slider-rail", "active": ".m3e-slider-active", "inactive": ".m3e-slider-inactive",
    "handle": ".m3e-slider-handle", "stop": ".m3e-slider-stop", "off_text": "Off",
    "on_text": "On · {value}%", "value_text": "{value}%",
    "idle_fill": "surface-container-low", "active_fill": "primary-container", "active_ink": "on-primary-container",
}


def size(element: Locator, width: float, height: float) -> None:
    box = element.bounding_box()
    assert box and abs(box["width"] - width) < 0.51 and abs(box["height"] - height) < 0.51, (
        f"{element} expected {width}×{height}, measured {box}"
    )


def role(element: Locator, prop: str, token: str) -> None:
    """Resolve the expected color in the element's own theme scope."""
    colors = element.evaluate("""(el, [prop, token]) => {
        const raw = getComputedStyle(el).getPropertyValue('--md-sys-color-' + token).trim();
        const probe = document.createElement('span');
        probe.style.setProperty('color', 'var(--md-sys-color-' + token + ')', 'important');
        el.append(probe);
        const expected = getComputedStyle(probe).color;
        probe.remove();
        return [raw, getComputedStyle(el)[prop], expected];
    }""", [prop, token])
    assert colors[0], f"Missing role {token} on {element}"
    if colors[1] != colors[2]:
        css_property = re.sub(r"[A-Z]", lambda m: "-" + m[0].lower(), prop)
        expect(element, f"{element} {prop} expected {token}").to_have_css(css_property, colors[2], timeout=800)


def check_slider(slider: Locator, flow: dict[str, str]) -> None:
    variant = slider.get_attribute("data-size") or "xs"
    track_height, handle_height = SIZES[variant]
    handle = slider.locator(flow["handle"])
    active = slider.locator(flow["active"])
    inactive = slider.locator(flow["inactive"])
    stop = slider.locator(flow["stop"])
    size(handle, 4, handle_height)
    size(stop, 4, 4)
    for elem, token in [(active, "primary"), (handle, "primary"), (inactive, "secondary-container"),
                        (stop, "on-secondary-container")]:
        role(elem, "backgroundColor", token)
        assert elem.evaluate("el => el.checkVisibility({opacityProperty:true, visibilityProperty:true})"), f"Hidden {elem}"
    a, h, i, dot = [el.bounding_box() for el in (active, handle, inactive, stop)]
    assert a and h and i and dot, "Slider geometry is missing"
    assert a["height"] == i["height"] == track_height, f"{variant} track height: {a}, {i}"
    # All sampled values leave room for both track pieces and the end indicator.
    assert abs(h["x"] - (a["x"] + a["width"]) - 6) < 0.51, "Active track gap must be 6px"
    assert abs(i["x"] - (h["x"] + 4) - 6) < 0.51, "Inactive track gap must be 6px"
    assert dot["x"] >= i["x"] and abs(i["x"] + i["width"] - (dot["x"] + 2) - 6) < 0.51, "End stop center must be 6px from the edge"
    assert abs(dot["y"] + 2 - (i["y"] + i["height"] / 2)) < 0.51, "End stop is off center"
    rail = slider.locator(flow["rail"]).bounding_box()
    fraction = slider.locator(flow["range"]).evaluate("el => (el.valueAsNumber - Number(el.min)) / (Number(el.max) - Number(el.min))")
    assert rail and abs(h["x"] + 2 - rail["x"] - rail["width"] * fraction) < 0.51, "Slider position disagrees with input"


    # Geometry alone passes if a continuous gradient paints underneath both gaps.
    # Sample the composed viewport; this also catches a transparent or occluded stop.
    png = base64.b64encode(slider.page.screenshot(scale="css")).decode("ascii")
    readings = slider.evaluate("""async (el, [png, selectors]) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + png;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width; canvas.height = image.height;
        const ctx = canvas.getContext('2d', {willReadFrequently:true});
        ctx.drawImage(image, 0, 0);
        const handle = el.querySelector(selectors.handle).getBoundingClientRect();
        const stop = el.querySelector(selectors.stop).getBoundingClientRect();
        const y = Math.floor(handle.top + handle.height / 2);
        const pixel = (x, y) => Array.from(ctx.getImageData(Math.floor(x), y, 1, 1).data).slice(0, 3);
        const color = css => {
            ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1);
            return pixel(0, 0);
        };
        const surface = getComputedStyle(el.closest('dialog')).backgroundColor;
        return [
            [pixel(handle.left - 3, y), color(surface)],
            [pixel(handle.right + 3, y), color(surface)],
            [pixel(stop.left + 2, Math.floor(stop.top + 2)), color(getComputedStyle(el.querySelector(selectors.stop)).backgroundColor)]
        ];
    }""", [png, flow])
    for part, (pixel, expected) in zip(("active gap", "inactive gap", "end stop"), readings):
        assert max(abs(a - b) for a, b in zip(pixel, expected)) <= 2, f"Painted {part}: {pixel}, expected {expected}"


def exercise_settings(page: Page, *, all_sizes: bool = False,
                      flow: dict[str, str] = SETTINGS_FLOW,
                      observe: Callable[[str], None] | None = None) -> str:
    """Operate the documented settings recipe. A missing control is a failed check."""
    page.emulate_media(reduced_motion="reduce")
    tile = page.locator(flow["tile"])
    label = tile.locator(flow["status"])
    sheet = page.locator(flow["sheet"])
    grip = sheet.locator(flow["grip"])
    toggle = sheet.locator(flow["toggle"])
    track = sheet.locator(flow["track"])
    thumb = sheet.locator(flow["thumb"])
    slider = sheet.locator(flow["slider"])
    level = slider.locator(flow["range"])
    expect(label).to_have_text(flow["off_text"])
    role(tile, "backgroundColor", flow["idle_fill"])
    role(label, "color", "on-surface")
    if flow["idle_fill"] == "surface-container-low":
        assert tile.evaluate("el => getComputedStyle(el).boxShadow") != "none", "Missing elevated-card shadow"
    tile.click()
    expect(sheet).to_be_visible()
    assert sheet.evaluate("el => el.matches(':modal')"), "Expected a modal sheet"
    role(sheet, "backgroundColor", "surface-container-low")
    expect(sheet).to_have_css("border-radius", "28px 28px 0px 0px")
    size(grip, 48, 48)
    details = grip.evaluate("""el => {
        const grip = getComputedStyle(el, '::before');
        const backdrop = getComputedStyle(el.closest('dialog'), '::backdrop');
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = backdrop.backgroundColor;
        ctx.fillRect(0, 0, 1, 1);
        return [grip.width, grip.height, ...ctx.getImageData(0, 0, 1, 1).data];
    }""")
    assert details[:5] == ["32px", "4px", 0, 0, 0] and abs(details[5] / 255 - .32) < .005, f"Grip or scrim: {details}"
    expect(toggle).not_to_be_checked()
    expect(level).to_be_disabled()
    size(track, 52, 32)
    size(thumb, 16, 16)
    role(track, "backgroundColor", "surface-container-highest")
    role(track, "borderTopColor", "outline")
    role(thumb, "backgroundColor", "outline")
    track_box = track.bounding_box()
    off_box = thumb.bounding_box()
    assert abs(off_box["x"] + 8 - track_box["x"] - 16) < .51, "Off thumb misplaced"
    if all_sizes:
        thumb.evaluate("el => el.textContent = '−'")
        expect(thumb).to_have_css("width", "24px")
        thumb.evaluate("el => el.replaceChildren()")
    toggle.hover()
    page.mouse.down()
    try:
        expect(thumb).to_have_css("width", "28px")
        size(thumb, 28, 28)
    finally:
        page.mouse.up()
    expect(toggle).to_be_checked()
    expect(level).to_be_enabled()
    expect(thumb).to_have_css("width", "24px")
    size(thumb, 24, 24)
    on_box = thumb.bounding_box()
    assert abs(on_box["x"] + 12 - track_box["x"] - 36) < .51, "Selected thumb misplaced"
    page.mouse.move(0, 0)
    role(track, "backgroundColor", "primary")
    role(thumb, "backgroundColor", "on-primary")
    if all_sizes:
        for variant in SIZES:
            slider.evaluate("(el, size) => el.dataset.size = size", variant)
            check_slider(slider, flow)
        slider.evaluate("el => el.dataset.size = 'xs'")
    for edge, direction, expected_value in [("Home", "ArrowRight", "6"), ("End", "ArrowLeft", "94")]:
        level.press(edge)
        for _ in range(6):
            level.press(direction)
        expect(level).to_have_value(expected_value)
        expect(sheet.locator(flow["output"])).to_have_text(flow["value_text"].format(value=expected_value))
        check_slider(slider, flow)
    if observe:
        observe("sheet")
    grip.click()
    expect(sheet).to_be_hidden()
    expect(tile).to_be_focused()
    expect(label).to_have_text(flow["on_text"].format(value=94))
    role(tile, "backgroundColor", flow["active_fill"])
    role(label, "color", flow["active_ink"])
    if all_sizes:
        old_color = tile.evaluate("el => getComputedStyle(el).backgroundColor")
        theme = page.evaluate("matchMedia('(prefers-color-scheme:dark)').matches ? 'light' : 'dark'")
        page.emulate_media(color_scheme=theme)
        expect(tile).not_to_have_css("background-color", old_color)
        role(tile, "backgroundColor", flow["active_fill"])
        role(label, "color", flow["active_ink"])
        expect(label).to_have_text(flow["on_text"].format(value=94))
    if observe:
        observe("active")
    tile.click()
    expect(toggle).to_be_checked()
    expect(level).to_have_value("94")
    toggle.uncheck()
    expect(level).to_be_disabled()
    page.keyboard.press("Escape")
    expect(sheet).to_be_hidden()
    expect(label).to_have_text(flow["off_text"])
    tile.click()
    expect(toggle).not_to_be_checked()
    expect(level).to_have_value("94")
    page.keyboard.press("Escape")
    return "off -> on, 6% -> 94%, dismiss/reopen, off with 94% retained"
